// New order screen: menu, cart and totals.
let cart = [];              // [{ productId, name, price, qty }]
let editingOrderId = null;  // set while an existing order is being edited
let activeCategory = 'All';

function renderMenu() {
  const search = $('#menu-search').value.toLowerCase();
  const products = db.products.filter(p =>
    (activeCategory === 'All' || p.category === activeCategory) && p.name.toLowerCase().includes(search));

  $('#menu-grid').innerHTML = products.map(p => `
    <button class="card" data-id="${p.id}">
      <img src="${escapeHtml(p.image)}" alt="" onerror="this.onerror=null;this.src='images/placeholder.svg'">
      <span>${escapeHtml(p.name)}</span>
      <strong>${money(p.price)}</strong>
    </button>`).join('') || '<p class="empty">No items found.</p>';
}

function renderCustomerSelect() {
  const select = $('#cart-customer');
  const current = select.value;
  select.innerHTML = '<option value="">Walk-in customer</option>' +
    db.customers.map(c => `<option value="${c.id}">${escapeHtml(c.name)}</option>`).join('');
  select.value = db.customers.some(c => String(c.id) === current) ? current : '';
}

function getDiscount() {
  return Math.min(100, Math.max(0, Number($('#cart-discount').value) || 0));
}

function renderCart() {
  $('#cart-items').innerHTML = cart.map((item, index) => `
    <li>
      <div class="name">${escapeHtml(item.name)}<small>${money(item.price)} each</small></div>
      <button class="qty" data-index="${index}" data-change="-1" aria-label="Decrease">−</button>
      <b>${item.qty}</b>
      <button class="qty" data-index="${index}" data-change="1" aria-label="Increase">+</button>
      <button class="qty" data-index="${index}" data-change="remove" aria-label="Remove">✕</button>
    </li>`).join('') || '<li class="empty">Tap a menu item to add it.</li>';

  const totals = calculateTotals(cart, getDiscount());
  $('#subtotal').textContent = money(totals.subtotal);
  $('#discount-amount').textContent = '- ' + money(totals.discount);
  $('#total').textContent = money(totals.total);

  const count = cart.reduce((sum, item) => sum + item.qty, 0);
  $('#cart-jump').textContent = `View order (${count}) · ${money(totals.total)}`;
  $('#cart-title').textContent = editingOrderId ? `Editing Order #${editingOrderId}` : 'Order Summary';
  $('#place-order').textContent = editingOrderId ? 'Update Order' : 'Place Order';
  $('#clear-cart').textContent = editingOrderId ? 'Cancel Editing' : 'Clear';
}

function addToCart(productId) {
  const product = db.products.find(p => p.id === productId);
  const line = cart.find(item => item.productId === productId && item.price === product.price);
  if (line) line.qty++;
  else cart.push({ productId, name: product.name, price: product.price, qty: 1 });
  renderCart();
  toast(`${product.name} added`);
}

function resetCart() {
  cart = [];
  editingOrderId = null;
  $('#cart-customer').value = '';
  $('#cart-discount').value = 0;
  $('#cart-payment').value = 'Cash';
  renderCart();
}

function placeOrder() {
  if (cart.length === 0) return toast('Add at least one item first');

  const customerId = Number($('#cart-customer').value) || null;
  const customer = db.customers.find(c => c.id === customerId);
  const discountPercent = getDiscount();
  const details = {
    customerId,
    customerName: customer ? customer.name : 'Walk-in customer',
    items: cart.map(item => ({ ...item })),
    discountPercent,
    payment: $('#cart-payment').value,
    ...calculateTotals(cart, discountPercent)
  };

  let order = db.orders.find(o => o.id === editingOrderId);
  if (order) {
    // keep the old name if that customer record was deleted
    if (!customer && order.customerId && !db.customers.some(c => c.id === order.customerId)) {
      details.customerId = order.customerId;
      details.customerName = order.customerName;
    }
    Object.assign(order, details);
  } else {
    order = { id: nextId(db.orders), date: new Date().toISOString(), status: 'Pending', ...details };
    db.orders.push(order);
  }
  saveData();
  resetCart();
  renderAll();
  showReceipt(order.id);
}

$('#menu-grid').addEventListener('click', event => {
  const card = event.target.closest('.card');
  if (card) addToCart(Number(card.dataset.id));
});

$('#cart-items').addEventListener('click', event => {
  const button = event.target.closest('.qty');
  if (!button) return;
  const index = Number(button.dataset.index);
  if (button.dataset.change === 'remove') cart.splice(index, 1);
  else {
    cart[index].qty += Number(button.dataset.change);
    if (cart[index].qty < 1) cart.splice(index, 1);
  }
  renderCart();
});

$('#category-filter').addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  activeCategory = button.dataset.category;
  document.querySelectorAll('#category-filter button').forEach(b => b.classList.toggle('active', b === button));
  renderMenu();
});

$('#menu-search').addEventListener('input', renderMenu);
$('#cart-discount').addEventListener('input', renderCart);
$('#place-order').addEventListener('click', placeOrder);
$('#clear-cart').addEventListener('click', resetCart);
