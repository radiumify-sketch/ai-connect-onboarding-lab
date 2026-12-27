import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';

const script = readFileSync(new URL('./clinic.js', import.meta.url), 'utf8');
const html = readFileSync(new URL('./first-run-clinic.html', import.meta.url), 'utf8');
const answers = {
  page: 'Candidate WordPress route',
  action: 'Found the developer handoff',
  time: 'Within 60 seconds',
  recovery: 'Found the guide without a hint',
  transport: 'No interruption observed',
};

function openClinic(clipboard, overrides = {}) {
  const events = {};
  const form = { hidden: true, addEventListener: (event, handler) => { events[event] = handler; } };
  const output = { value: '', focus() { this.focused = true; } };
  const result = { hidden: true };
  const status = {};
  const copy = { hidden: true, addEventListener: (_, handler) => { events.copy = handler; } };
  const controls = {
    '#clinic-form': form, '#clinic-result': result, '#clinic-output': output,
    '#clinic-status': status, '#clinic-copy': copy,
  };
  class FormData {
    get(name) { return Object.hasOwn(overrides, name) ? overrides[name] : answers[name]; }
  }
  runInNewContext(script, {
    document: { querySelector: (selector) => controls[selector] },
    navigator: { clipboard },
    FormData,
  });
  return { events, form, output, result, status, copy };
}

test('feedback card has labeled required selects and no form submission destination', () => {
  const form = html.match(/<form id="clinic-form"[\s\S]*?<\/form>/)?.[0];
  assert.match(form, /\bhidden\b/);
  assert.doesNotMatch(form, /\baction=|<input\b|<textarea\b/);
  assert.equal([...form.matchAll(/<select id="([^"]+)" name="([^"]+)" required>/g)].length, 5);
  assert.equal([...form.matchAll(/<label for="clinic-[^"]+">/g)].length, 5);
  assert.doesNotMatch(script, /\b(?:fetch|localStorage|sessionStorage|XMLHttpRequest)\b/);
});

test('submit prevents navigation and produces a focused, exact local record', () => {
  const clinic = openClinic();
  assert.equal(clinic.form.hidden, false);
  let prevented = false;
  clinic.events.submit({ preventDefault: () => { prevented = true; } });
  assert.equal(prevented, true);
  assert.equal(clinic.result.hidden, false);
  assert.equal(clinic.output.focused, true);
  assert.equal(clinic.output.value, [
    '## AI Connect WordPress first-run pilot', 'Scope: #1632 (related: #825)',
    `Page shown: ${answers.page}`, `First action: ${answers.action}`,
    `Time to first action: ${answers.time}`, `Recovery task: ${answers.recovery}`,
    `Transport: ${answers.transport}`,
  ].join('\n'));
  assert.equal(clinic.status.textContent, 'Feedback card ready to review.');
});

test('incomplete choices cannot produce a card', () => {
  const clinic = openClinic(undefined, { time: '' });
  clinic.events.submit({ preventDefault() {} });
  assert.equal(clinic.result.hidden, true);
  assert.equal(clinic.output.value, '');
  assert.match(clinic.status.textContent, /every field/);
});

test('choice changes invalidate a generated card and reset clears output', () => {
  const clinic = openClinic();
  clinic.events.submit({ preventDefault() {} });
  clinic.events.change();
  assert.equal(clinic.result.hidden, true);
  assert.equal(clinic.output.value, '');
  assert.match(clinic.status.textContent, /Build the feedback card again/);
  clinic.events.submit({ preventDefault() {} });
  clinic.events.reset();
  assert.equal(clinic.result.hidden, true);
  assert.equal(clinic.output.value, '');
  assert.match(clinic.status.textContent, /cleared/);
});

test('copy writes the exact card and a denied clipboard leaves it selectable', async () => {
  let copied;
  const allowed = openClinic({ writeText: async (text) => { copied = text; } });
  allowed.events.submit({ preventDefault() {} });
  assert.equal(allowed.copy.hidden, false);
  await allowed.events.copy();
  assert.equal(copied, allowed.output.value);

  const denied = openClinic({ writeText: async () => { throw new Error('denied'); } });
  denied.events.submit({ preventDefault() {} });
  await denied.events.copy();
  assert.equal(denied.result.hidden, false);
  assert.match(denied.status.textContent, /copy the feedback card text manually/);
  assert.equal(openClinic().copy.hidden, true);
});

test('a delayed clipboard result keeps the status of a card cleared while copying', async () => {
  let finishCopy;
  const clinic = openClinic({ writeText: () => new Promise((resolve) => { finishCopy = resolve; }) });
  clinic.events.submit({ preventDefault() {} });
  const copying = clinic.events.copy();
  clinic.events.reset();
  finishCopy();
  await copying;
  assert.equal(clinic.result.hidden, true);
  assert.match(clinic.status.textContent, /cleared/);
});


test('the pilot answers used in the scenario are available in the rendered form', () => {
  for (const [name, answer] of Object.entries(answers)) {
    const select = html.match(new RegExp(`<select[^>]+name="${name}"[^>]*>([\\s\\S]*?)</select>`))?.[1];
    assert.ok(select?.includes(`<option>${answer}</option>`), name);
  }
});
