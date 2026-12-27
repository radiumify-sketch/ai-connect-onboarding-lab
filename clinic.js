'use strict';

const form = document.querySelector('#clinic-form');
const result = document.querySelector('#clinic-result');
const output = document.querySelector('#clinic-output');
const copy = document.querySelector('#clinic-copy');
const status = document.querySelector('#clinic-status');

const fields = [
  ['page', 'Page shown'],
  ['action', 'First action'],
  ['time', 'Time to first action'],
  ['recovery', 'Recovery task'],
  ['transport', 'Transport'],
];

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const data = new FormData(form);
  if (fields.some(([name]) => !data.get(name))) {
    status.textContent = 'Choose an option for every field.';
    return;
  }

  const lines = fields.map(([name, label]) => `${label}: ${data.get(name)}`);
  output.value = ['## AI Connect WordPress first-run pilot', 'Scope: #1632 (related: #825)', ...lines].join('\n');
  result.hidden = false;
  output.focus();
  status.textContent = 'Feedback card ready to review.';
});

function clearCard(message) {
  output.value = '';
  result.hidden = true;
  status.textContent = message;
}

form.addEventListener('change', () => {
  if (!result.hidden) clearCard('Selections changed. Build the feedback card again.');
});
form.addEventListener('reset', () => clearCard('Feedback card cleared.'));

if (navigator.clipboard?.writeText) {
  copy.hidden = false;
  copy.addEventListener('click', async () => {
    const card = output.value;
    if (!card) return;

    let message = 'Feedback card copied.';
    try {
      await navigator.clipboard.writeText(card);
    } catch {
      message = 'Clipboard access was blocked. Select and copy the feedback card text manually.';
    }
    if (output.value === card) status.textContent = message;
  });
}
form.hidden = false;
