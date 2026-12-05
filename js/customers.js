// Customer CRUD.
function renderCustomers() {
  const search = $('#customer-search').value.toLowerCase();
  const list = db.customers.filter(c => `${c.name} ${c.phone} ${c.email}`.toLowerCase().includes(search));

  $('#customer-rows').innerHTML = list.map(c => `
    <tr>
      <td data-label="Name">${escapeHtml(c.name)}</td>
      <td data-label="Phone">${escapeHtml(c.phone)}</td>
      <td data-label="Email">${escapeHtml(c.email || '-')}</td>
      <td data-label="Orders">${db.orders.filter(o => o.customerId === c.id).length}</td>
      <td data-label="Actions"><div>
        <button class="btn small" data-action="edit" data-id="${c.id}">Edit</button>
        <button class="btn small danger" data-action="delete" data-id="${c.id}">Delete</button>
      </div></td>
    </tr>`).join('') || emptyRow(5, 'No customers found.');
}

function customerForm(id) {
  const customer = db.customers.find(c => c.id === id) || { name: '', phone: '', email: '' };

  openModal(id ? 'Edit Customer' : 'Add Customer', `
    <label>Name <input name="name" required maxlength="60" value="${escapeHtml(customer.name)}"></label>
    <label>Phone (10 digits) <input name="phone" type="tel" required pattern="[0-9]{10}" value="${escapeHtml(customer.phone)}"></label>
    <label>Email (optional) <input name="email" type="email" value="${escapeHtml(customer.email)}"></label>
  `, values => {
    if (!values.name) { toast('Name is required'); return false; }
    if (db.customers.some(c => c.phone === values.phone && c.id !== id)) {
      alert('Another customer already has this phone number.');
      return false;
    }
    if (id) {
      Object.assign(customer, values);
      db.orders.filter(o => o.customerId === id).forEach(o => o.customerName = values.name);
    } else {
      // Never reuse the ID of a deleted customer who still has orders
      const usedIds = db.orders.map(o => ({ id: o.customerId || 0 }));
      db.customers.push({ id: nextId([...db.customers, ...usedIds]), ...values });
    }
    saveData();
    renderAll();
    toast('Customer saved');
  });
}

$('#add-customer').addEventListener('click', () => customerForm());
$('#customer-search').addEventListener('input', renderCustomers);
$('#customer-rows').addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  const id = Number(button.dataset.id);
  if (button.dataset.action === 'edit') return customerForm(id);
  if (confirm('Delete this customer? Past orders are kept.')) {
    db.customers = db.customers.filter(c => c.id !== id);
    saveData();
    renderAll();
    toast('Customer deleted');
  }
});
