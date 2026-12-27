import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';

const script = readFileSync(new URL('./lab.js', import.meta.url), 'utf8');
const html = readFileSync(new URL('./index.html', import.meta.url), 'utf8');
const pinnedUrl = 'https://cdn.jsdelivr.net/npm/@tensorpass/aiconnect-elements@0.1.27/dist/aiconnect-elements.js';

function startLab({ hash = '', clipboard, withRegistry = true, focusLoadButton = true } = {}) {
  const status = { dataset: { state: 'idle' } };
  const handlers = new Map();
  const attributes = new Map();
  const clipboardStatus = {};
  const pendingScripts = [];
  let registration;
  let timer;
  let focusMoved = false;
  const button = {
    hidden: true,
    addEventListener: (event, callback) => handlers.set(event, callback),
    getAttribute: (name) => attributes.get(name),
    setAttribute: (name, value) => attributes.set(name, value),
    removeAttribute: (name) => attributes.delete(name),
  };
  const preview = { focus: () => {
    assert.equal(chat.hidden, false);
    assert.equal(placeholder.hidden, true);
    focusMoved = true;
  } };
  const placeholder = { contains: (element) => element === button };
  const chat = { hidden: true };
  const route = { open: false };
  let focusOnRoute = false;
  const summary = {
    matches: (selector) => selector === '.route-guide details > summary',
    parentElement: route,
    focus: () => { focusOnRoute = true; },
  };
  const routeLink = { hash: '#wordpress-route', addEventListener: (_, click) => handlers.set('route', click) };
  const copyButton = {
    dataset: { copy: 'html-snippet' },
    closest: () => ({ querySelector: () => clipboardStatus }),
    addEventListener: (_, click) => handlers.set('copy', click),
  };
  const elements = new Map([
    ['preview-body', preview], ['preview-status', status], ['load-component', button],
    ['preview-placeholder', placeholder], ['live-chat', chat], ['wordpress-route', summary],
    ['html-snippet', { textContent: 'HTML snippet' }],
  ]);
  const window = {
    location: { hash },
    addEventListener: (event, callback) => handlers.set(event, callback),
    setTimeout: (callback, delay) => { timer = { callback, delay }; return timer; },
    clearTimeout: () => { timer = undefined; },
  };
  const document = {
    activeElement: focusLoadButton ? button : {},
    getElementById: (id) => elements.get(id),
    querySelector: (selector) => elements.get(selector.slice(1)),
    querySelectorAll: (selector) => selector === '.route-card' ? [routeLink] : [copyButton],
    createElement: () => ({ remove() { this.removed = true; } }),
    head: { append: (element) => pendingScripts.push(element) },
  };

  runInNewContext(script, {
    customElements: withRegistry ? { get: () => registration } : undefined,
    document,
    navigator: { clipboard },
    window,
  });

  return {
    status, button, placeholder, chat, pendingScripts, route, window, copyButton, clipboardStatus,
    click: (event = 'click', options = {}) => handlers.get(event)(options),
    register: () => { registration = class {}; },
    timeout: () => timer,
    focusedPreview: () => focusMoved,
    focusedRoute: () => focusOnRoute,
  };
}

test('page contains the native inline element, exact-version snippet and no active key or MCP', () => {
  const customElement = html.match(/<aiconnect-chat\s[^>]*>/)?.[0];
  assert.match(customElement, /variant="inline"/);
  assert.match(customElement, /\bhidden\b/);
  assert.doesNotMatch(customElement, /\b(?:site-key|mcp)=/);
  assert.ok(html.includes(pinnedUrl));
  const snippet = html.match(/<code id="html-snippet">([\s\S]+?)<\/code>/)?.[1];
  assert.match(snippet, /variant="popup"/);
  assert.doesNotMatch(snippet, /data-site-key|tpk_/);
});

test('loader stays idle until asked and issues one exact-version script request per attempt', () => {
  const lab = startLab();
  assert.equal(lab.button.hidden, false);
  assert.equal(lab.pendingScripts.length, 0);
  lab.click();
  lab.click();
  assert.equal(lab.status.dataset.state, 'loading');
  assert.equal(lab.pendingScripts.length, 1);
  assert.equal(lab.pendingScripts[0].src, pinnedUrl);
});

test('script error leaves the chat hidden and permits retry', () => {
  const lab = startLab();
  lab.click();
  const first = lab.pendingScripts[0];
  first.onerror();
  assert.equal(first.removed, true);
  assert.equal(lab.chat.hidden, true);
  assert.equal(lab.status.dataset.state, 'error');
  assert.match(lab.status.textContent, /could not load/);
  assert.equal(lab.button.textContent, 'Retry SDK load');
  lab.click();
  assert.equal(lab.pendingScripts.length, 2);
});

test('a slow SDK request stays in flight and can complete without a duplicate', () => {
  const lab = startLab();
  lab.click();
  assert.equal(lab.timeout().delay, 12000);
  lab.timeout().callback();
  assert.equal(lab.status.dataset.state, 'slow');
  lab.click();
  assert.equal(lab.pendingScripts.length, 1);
  lab.register();
  lab.pendingScripts[0].onload();
  assert.equal(lab.status.dataset.state, 'ready');
  assert.equal(lab.timeout(), undefined);
});

test('loaded script without registration reports a retryable error', () => {
  const lab = startLab();
  lab.click();
  lab.pendingScripts[0].onload();
  assert.match(lab.status.textContent, /without registering/);
  assert.equal(lab.chat.hidden, true);
  assert.equal(lab.button.textContent, 'Retry SDK load');
});

test('unsupported browsers keep the SDK button hidden with an explanation', () => {
  const lab = startLab({ withRegistry: false });
  assert.equal(lab.button.hidden, true);
  assert.match(lab.status.textContent, /does not support custom elements/);
});

test('registry success reveals the element, moves focus and makes no answer claim', () => {
  const lab = startLab();
  lab.click();
  lab.register();
  lab.pendingScripts[0].onload();
  assert.equal(lab.placeholder.hidden, true);
  assert.equal(lab.chat.hidden, false);
  assert.equal(lab.focusedPreview(), true);
  assert.equal(lab.status.dataset.state, 'ready');
  assert.match(lab.status.textContent, /No chat response verified/);
});

test('registration does not steal focus after the visitor has moved on', () => {
  const lab = startLab({ focusLoadButton: false });
  lab.click();
  lab.register();
  lab.pendingScripts[0].onload();
  assert.equal(lab.chat.hidden, false);
  assert.equal(lab.focusedPreview(), false);
});

test('route navigation opens and focuses its summary with a plain click', () => {
  const lab = startLab();
  lab.click('route', { ctrlKey: true });
  assert.equal(lab.route.open, false);
  assert.equal(lab.focusedRoute(), false);
  lab.click('route');
  assert.equal(lab.route.open, true);
  assert.equal(lab.focusedRoute(), true);
});

test('direct links and hash changes open route disclosures without stealing focus', () => {
  const lab = startLab();
  assert.equal(lab.route.open, false);
  lab.window.location.hash = '#wordpress-route';
  lab.click('hashchange');
  assert.equal(lab.route.open, true);
  assert.equal(lab.focusedRoute(), false);
  assert.equal(startLab({ hash: '#wordpress-route' }).route.open, true);
});

test('copy control writes the snippet and explains a denied clipboard operation', async () => {
  let copied;
  const allowed = startLab({ clipboard: { writeText: async (text) => { copied = text; } } });
  await allowed.click('copy');
  assert.equal(copied, 'HTML snippet');
  assert.equal(allowed.clipboardStatus.textContent, 'Copied to clipboard.');

  const denied = startLab({ clipboard: { writeText: async () => { throw new Error('denied'); } } });
  await denied.click('copy');
  assert.match(denied.clipboardStatus.textContent, /copy it manually/);
});
