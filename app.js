const shoppingForm = document.getElementById('shopping-form');
const itemInput = document.getElementById('item-input');
const priceInput = document.getElementById('price-input');
const searchInput = document.getElementById('search-input');
const filterSelect = document.getElementById('filter-select');
const shoppingList = document.getElementById('shopping-list');
const itemCount = document.getElementById('item-count');
const totalPrice = document.getElementById('total-price');
const clearButton = document.getElementById('clear-button');
const clearCompletedButton = document.getElementById('clear-completed-button');

let items = [];

function saveItems(items) {
  // Salvamento desabilitado
}

function getSavedItems() {
  return items;
}

function getFilteredItems(items) {
  const searchText = searchInput.value.trim().toLowerCase();
  const filter = filterSelect.value;

  return items.filter((item) => {
    const matchesSearch = item.text.toLowerCase().includes(searchText);
    const matchesFilter =
      filter === 'all' ||
      (filter === 'active' && !item.completed) ||
      (filter === 'completed' && item.completed);

    return matchesSearch && matchesFilter;
  });
}

function calculateTotal() {
  const items = getSavedItems();
  const total = items.reduce((sum, item) => sum + (item.price || 0), 0);
  return total.toFixed(2);
}

function updateTotal() {
  const total = calculateTotal();
  const formatted = parseFloat(total).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
  totalPrice.textContent = `Total: ${formatted}`;
}

function renderList() {
  const items = getSavedItems();
  const filteredItems = getFilteredItems(items);
  shoppingList.innerHTML = '';

  if (filteredItems.length === 0) {
    const emptyState = document.createElement('li');
    emptyState.className = 'shopping-item empty-state';
    emptyState.innerHTML = '<span>Nenhum item encontrado. Tente outro filtro ou adicione um novo item.</span>';
    shoppingList.appendChild(emptyState);
  } else {
    filteredItems.forEach((item) => {
      const listItem = document.createElement('li');
      listItem.className = `shopping-item${item.completed ? ' completed' : ''}`;

      const itemLeft = document.createElement('div');
      itemLeft.className = 'item-left';

      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.checked = item.completed;
      checkbox.addEventListener('change', () => toggleCompleted(item.id));

      const text = document.createElement('span');
      text.textContent = item.text;

      itemLeft.appendChild(checkbox);
      itemLeft.appendChild(text);

      const itemCenter = document.createElement('div');
      itemCenter.className = 'item-center';

      if (item.price) {
        const priceSpan = document.createElement('span');
        priceSpan.className = 'item-price';
        const formattedPrice = parseFloat(item.price).toLocaleString('pt-BR', {
          style: 'currency',
          currency: 'BRL',
        });
        priceSpan.textContent = formattedPrice;
        itemCenter.appendChild(priceSpan);
      }

      const actions = document.createElement('div');
      actions.className = 'item-actions';

      const editButton = document.createElement('button');
      editButton.type = 'button';
      editButton.textContent = 'Editar';
      editButton.addEventListener('click', () => editItem(item.id));

      const deleteButton = document.createElement('button');
      deleteButton.type = 'button';
      deleteButton.textContent = 'Remover';
      deleteButton.addEventListener('click', () => removeItem(item.id));

      actions.appendChild(editButton);
      actions.appendChild(deleteButton);

      listItem.appendChild(itemLeft);
      if (item.price) {
        listItem.appendChild(itemCenter);
      }
      listItem.appendChild(actions);
      shoppingList.appendChild(listItem);
    });
  }

  const completedCount = items.filter((item) => item.completed).length;
  itemCount.textContent = `${items.length} ${items.length === 1 ? 'item' : 'itens'} · ${completedCount} comprados`;
  updateTotal();
}

function addItem(event) {
  event.preventDefault();
  const value = itemInput.value.trim();
  const price = parseFloat(priceInput.value) || 0;

  if (value === '') {
    itemInput.focus();
    return;
  }

  const items = getSavedItems();
  items.push({
    id: Date.now(),
    text: value,
    price: price > 0 ? price : null,
    completed: false,
  });

  saveItems(items);
  itemInput.value = '';
  priceInput.value = '';
  renderList();
}

function toggleCompleted(id) {
  const items = getSavedItems();
  const updated = items.map((item) =>
    item.id === id ? { ...item, completed: !item.completed } : item
  );

  saveItems(updated);
  renderList();
}

function editItem(id) {
  const items = getSavedItems();
  const itemToEdit = items.find((item) => item.id === id);
  if (!itemToEdit) return;

  const newText = prompt('Atualize o item:', itemToEdit.text);
  if (newText === null) return;

  const trimmedText = newText.trim();
  if (trimmedText === '') return;

  const newPrice = prompt('Preço (deixe em branco se sem preço):', itemToEdit.price || '');
  const price = parseFloat(newPrice) || null;

  const updated = items.map((item) =>
    item.id === id ? { ...item, text: trimmedText, price: price > 0 ? price : null } : item
  );

  saveItems(updated);
  renderList();
}

function removeItem(id) {
  const items = getSavedItems();
  const updated = items.filter((item) => item.id !== id);
  saveItems(updated);
  renderList();
}

function clearList() {
  localStorage.removeItem(STORAGE_KEY);
  renderList();
}

function clearCompleted() {
  const items = getSavedItems();
  const updated = items.filter((item) => !item.completed);
  saveItems(updated);
  renderList();
}

shoppingForm.addEventListener('submit', addItem);
searchInput.addEventListener('input', renderList);
filterSelect.addEventListener('change', renderList);
clearButton.addEventListener('click', clearList);
clearCompletedButton.addEventListener('click', clearCompleted);

renderList();
