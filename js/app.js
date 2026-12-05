// Navigation and start-up.
function showView(name) {
  document.querySelectorAll('.view').forEach(v => v.classList.toggle('active', v.id === `view-${name}`));
  document.querySelectorAll('nav button').forEach(b => b.classList.toggle('active', b.dataset.view === name));
  window.scrollTo(0, 0);
}

function renderAll() {
  renderMenu();
  renderCustomerSelect();
  renderCart();
  renderOrders();
  renderProducts();
  renderCustomers();
}

document.querySelectorAll('nav button').forEach(button =>
  button.addEventListener('click', () => showView(button.dataset.view)));

renderAll();
