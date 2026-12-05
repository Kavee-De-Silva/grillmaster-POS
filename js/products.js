// Product CRUD.
function renderProducts() {
  const search = $('#product-search').value.toLowerCase();
  const list = db.products.filter(p => `${p.name} ${p.category}`.toLowerCase().includes(search));

  $('#product-rows').innerHTML = list.map(p => `
    <tr>
      <td data-label="Image"><img src="${escapeHtml(p.image)}" alt="" onerror="this.onerror=null;this.src='images/placeholder.svg'"></td>
      <td data-label="Name">${escapeHtml(p.name)}</td>
      <td data-label="Category">${p.category}</td>
      <td data-label="Price">${money(p.price)}</td>
      <td data-label="Actions"><div>
        <button class="btn small" data-action="edit" data-id="${p.id}">Edit</button>
        <button class="btn small danger" data-action="delete" data-id="${p.id}">Delete</button>
      </div></td>
    </tr>`).join('') || emptyRow(5, 'No products found.');
}

function productForm(id) {
  const product = db.products.find(p => p.id === id) || { name: '', category: 'Burgers', price: '', image: '' };
  const options = ['Burgers', 'Fries', 'Drinks']
    .map(c => `<option ${c === product.category ? 'selected' : ''}>${c}</option>`).join('');

  openModal(id ? 'Edit Product' : 'Add Product', `
    <label>Name <input name="name" required maxlength="60" value="${escapeHtml(product.name)}"></label>
    <label>Category <select name="category">${options}</select></label>
    <label>Price (${CURRENCY}) <input name="price" type="number" min="1" step="0.01" required value="${product.price}"></label>
    <label>Image path or URL (optional) <input name="image" value="${escapeHtml(product.image)}"></label>
  `, values => {
    if (!values.name) { toast('Name is required'); return false; }
    const data = { name: values.name, category: values.category, price: Number(values.price),
      image: values.image || 'images/placeholder.svg' };
    if (id) Object.assign(product, data);
    else db.products.push({ id: nextId(db.products), ...data });
    saveData();
    renderAll();
    toast('Product saved');
  });
}

$('#add-product').addEventListener('click', () => productForm());
$('#product-search').addEventListener('input', renderProducts);
$('#product-rows').addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  const id = Number(button.dataset.id);
  if (button.dataset.action === 'edit') return productForm(id);
  if (confirm('Delete this product?')) {
    db.products = db.products.filter(p => p.id !== id);
    cart = cart.filter(item => item.productId !== id);
    saveData();
    renderAll();
    toast('Product deleted');
  }
});
