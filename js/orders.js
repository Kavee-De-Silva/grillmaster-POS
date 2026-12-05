// Order list: view, edit, change status, delete. (Orders are created in pos.js.)
const STATUSES = ['Pending', 'Completed', 'Cancelled'];

function renderOrders() {
  const search = $('#order-search').value.toLowerCase();
  const list = db.orders
    .filter(o => `#${o.id} ${o.customerName}`.toLowerCase().includes(search))
    .reverse();

  $('#order-rows').innerHTML = list.map(o => `
    <tr>
      <td data-label="Order">#${o.id}</td>
      <td data-label="Date">${new Date(o.date).toLocaleString()}</td>
      <td data-label="Customer">${escapeHtml(o.customerName)}</td>
      <td data-label="Total">${money(o.total)}</td>
      <td data-label="Status">
        <select data-id="${o.id}" aria-label="Status of order ${o.id}">
          ${STATUSES.map(s => `<option ${s === o.status ? 'selected' : ''}>${s}</option>`).join('')}
        </select>
      </td>
      <td data-label="Actions"><div>
        <button class="btn small" data-action="view" data-id="${o.id}">View</button>
        <button class="btn small" data-action="edit" data-id="${o.id}">Edit</button>
        <button class="btn small danger" data-action="delete" data-id="${o.id}">Delete</button>
      </div></td>
    </tr>`).join('') || emptyRow(6, 'No orders found.');

  const active = db.orders.filter(o => o.status !== 'Cancelled');
  const sales = db.orders.filter(o => o.status === 'Completed').reduce((sum, o) => sum + o.total, 0);
  $('#order-stats').innerHTML = `
    <div>Orders (not cancelled)<strong>${active.length}</strong></div>
    <div>Pending<strong>${db.orders.filter(o => o.status === 'Pending').length}</strong></div>
    <div>Completed sales<strong>${money(sales)}</strong></div>`;
}

function showReceipt(id) {
  const o = db.orders.find(order => order.id === id);
  openModal(`Receipt - Order #${o.id}`, `
    <div class="receipt">
      <p>${new Date(o.date).toLocaleString()}<br>${escapeHtml(o.customerName)} · ${o.payment} · ${o.status}</p>
      <table>
        <tr><th>Item</th><th>Qty</th><th>Amount</th></tr>
        ${o.items.map(i => `<tr><td>${escapeHtml(i.name)}</td><td>${i.qty}</td><td>${money(i.price * i.qty)}</td></tr>`).join('')}
      </table>
      <p>Subtotal: ${money(o.subtotal)}<br>Discount (${o.discountPercent}%): ${money(o.discount)}<br>
      <strong>Total: ${money(o.total)}</strong></p>
    </div>`);
}

function editOrder(id) {
  const order = db.orders.find(o => o.id === id);
  editingOrderId = id;
  cart = order.items.map(item => ({ ...item }));
  $('#cart-customer').value = db.customers.some(c => c.id === order.customerId) ? order.customerId : '';
  $('#cart-discount').value = order.discountPercent;
  $('#cart-payment').value = order.payment;
  renderCart();
  showView('pos');
}

$('#order-search').addEventListener('input', renderOrders);

$('#order-rows').addEventListener('change', event => {
  const order = db.orders.find(o => o.id === Number(event.target.dataset.id));
  order.status = event.target.value;
  saveData();
  renderOrders();
  toast(`Order #${order.id}: ${order.status}`);
});

$('#order-rows').addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  const id = Number(button.dataset.id);
  if (button.dataset.action === 'view') return showReceipt(id);
  if (button.dataset.action === 'edit') return editOrder(id);
  if (confirm(`Delete order #${id}?`)) {
    db.orders = db.orders.filter(o => o.id !== id);
    if (editingOrderId === id) resetCart();
    saveData();
    renderAll();
    toast('Order deleted');
  }
});
