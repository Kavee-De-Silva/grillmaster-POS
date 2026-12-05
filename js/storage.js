// Data layer: everything is saved in the browser's localStorage.
const CURRENCY = 'Rs.';

const defaultData = {
  products: [
    { id: 1, name: 'Classic Burger', category: 'Burgers', price: 750, image: 'images/classic-burger.svg' },
    { id: 2, name: 'Cheese Burger', category: 'Burgers', price: 900, image: 'images/cheese-burger.svg' },
    { id: 3, name: 'Double Beef Burger', category: 'Burgers', price: 1300, image: 'images/double-burger.svg' },
    { id: 4, name: 'Crispy Chicken Burger', category: 'Burgers', price: 950, image: 'images/chicken-burger.svg' },
    { id: 5, name: 'Regular Fries', category: 'Fries', price: 400, image: 'images/regular-fries.svg' },
    { id: 6, name: 'Cheese Fries', category: 'Fries', price: 600, image: 'images/cheese-fries.svg' },
    { id: 7, name: 'Cola', category: 'Drinks', price: 250, image: 'images/cola.svg' },
    { id: 8, name: 'Lemonade', category: 'Drinks', price: 300, image: 'images/lemonade.svg' },
    { id: 9, name: 'Strawberry Milkshake', category: 'Drinks', price: 550, image: 'images/milkshake.svg' }
  ],
  customers: [
    { id: 1, name: 'Sample Customer', phone: '0770000000', email: 'sample@example.com' }
  ],
  orders: []
};

function loadData() {
  try {
    const saved = JSON.parse(localStorage.getItem('grillmaster'));
    if (saved && saved.products && saved.customers && saved.orders) return saved;
  } catch (error) {
    console.warn('Could not read saved data', error);
  }
  return JSON.parse(JSON.stringify(defaultData));
}

const db = loadData();

function saveData() {
  try {
    localStorage.setItem('grillmaster', JSON.stringify(db));
  } catch (error) {
    console.warn('Could not save data', error);
  }
}

function nextId(list) {
  return list.reduce((max, item) => Math.max(max, item.id), 0) + 1;
}
