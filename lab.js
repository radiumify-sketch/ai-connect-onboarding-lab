'use strict';

const sdkUrl = 'https://cdn.jsdelivr.net/npm/@tensorpass/aiconnect-elements@0.1.27/dist/aiconnect-elements.js';
const preview = document.querySelector('#preview-body');
const status = document.querySelector('#preview-status');
const loadButton = document.querySelector('#load-component');
const placeholder = document.querySelector('#preview-placeholder');
const chat = document.querySelector('#live-chat');

function setStatus(state, message) {
  status.dataset.state = state;
  status.textContent = message;
}

function revealComponent() {
  const moveFocus = placeholder.contains(document.activeElement);
  chat.hidden = false;
  placeholder.hidden = true;
  setStatus('ready', 'SDK registered the chat component. No chat response verified.');
  if (moveFocus) preview.focus({ preventScroll: true });
}

if (typeof customElements === 'undefined') {
  setStatus('error', 'This browser does not support custom elements. Use a current browser to load the SDK.');
} else {
  loadButton.hidden = false;
  loadButton.addEventListener('click', () => {
    if (loadButton.getAttribute('aria-disabled') === 'true') return;
    if (customElements.get('aiconnect-chat')) {
      revealComponent();
      return;
    }

    loadButton.setAttribute('aria-disabled', 'true');
    loadButton.textContent = 'Loading AI Connect…';
    setStatus('loading', 'Requesting the official SDK from jsDelivr…');

    const script = document.createElement('script');
    script.src = sdkUrl;
    // The browser may still finish a slow request. Keep it in flight.
    const slowTimer = window.setTimeout(() => {
      setStatus('slow', 'The SDK is still loading. Keep this page open or reload to start again.');
    }, 12000);

    function finish(message) {
      window.clearTimeout(slowTimer);
      script.onload = null;
      script.onerror = null;
      loadButton.removeAttribute('aria-disabled');

      if (customElements.get('aiconnect-chat')) {
        revealComponent();
        return;
      }

      script.remove();
      loadButton.textContent = 'Retry SDK load';
      setStatus('error', message);
    }

    script.onload = () => finish('The script loaded without registering the chat component. Retry the SDK load.');
    script.onerror = () => finish('The browser could not load the SDK from jsDelivr. Check your network or content blocker, then retry.');
    document.head.append(script);
  });
}

function openLinkedRoute(hash) {
  const summary = document.getElementById(hash.slice(1));
  if (summary?.matches('.route-guide details > summary')) {
    summary.parentElement.open = true;
    return summary;
  }
}

for (const link of document.querySelectorAll('.route-card')) {
  link.addEventListener('click', (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    openLinkedRoute(link.hash)?.focus({ preventScroll: true });
  });
}
window.addEventListener('hashchange', () => openLinkedRoute(window.location.hash));
openLinkedRoute(window.location.hash);

if (navigator.clipboard?.writeText) {
  for (const button of document.querySelectorAll('[data-copy]')) {
    const snippet = document.getElementById(button.dataset.copy);
    const feedback = button.closest('.code-sample').querySelector('.copy-status');
    button.hidden = false;
    button.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(snippet.textContent);
        feedback.textContent = 'Copied to clipboard.';
      } catch {
        feedback.textContent = 'Clipboard access was blocked. Select the code to copy it manually.';
      }
    });
  }
}
