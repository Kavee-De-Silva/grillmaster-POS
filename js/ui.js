// Small helpers shared by all screens.
const $ = selector => document.querySelector(selector);

// Stops text typed by users from being treated as HTML.
function escapeHtml(text) {
  const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  return String(text).replace(/[&<>"']/g, char => map[char]);
}

function money(amount) {
  return `${CURRENCY} ${amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function calculateTotals(items, discountPercent) {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const discount = Math.round(subtotal * discountPercent) / 100;
  return { subtotal, discount, total: subtotal - discount };
}

let toastTimer;
function toast(message) {
  const box = $('#toast');
  box.textContent = message;
  box.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => box.classList.remove('show'), 2200);
}

let onModalSave = null;
// Opens the popup. Leave out onSave for a read-only popup.
function openModal(title, bodyHtml, onSave) {
  $('#modal-title').textContent = title;
  $('#modal-body').innerHTML = bodyHtml;
  $('#modal-save').hidden = !onSave;
  onModalSave = onSave || null;
  $('#modal').showModal();
}

$('#modal-cancel').addEventListener('click', () => $('#modal').close());
$('#modal-form').addEventListener('submit', event => {
  event.preventDefault();
  const values = Object.fromEntries(new FormData(event.target));
  Object.keys(values).forEach(key => values[key] = values[key].trim());
  // onSave returns false to keep the popup open (failed validation)
  if (onModalSave && onModalSave(values) !== false) $('#modal').close();
});

function emptyRow(columns, text) {
  return `<tr><td colspan="${columns}" class="empty">${text}</td></tr>`;
}
