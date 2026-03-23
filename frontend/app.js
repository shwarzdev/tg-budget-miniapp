const tg = window.Telegram.WebApp;

tg.expand();
tg.setHeaderColor('secondary_bg_color');

// fallback user for testing outside telegram
const userId = tg.initDataUnsafe?.user?.id || 'dev_user';

const API_BASE = '/api';

let expenses = [];

const listEl = document.getElementById('expenses-list');
const totalEl = document.getElementById('monthly-total');
const monthLabelEl = document.getElementById('month-label');
const form = document.getElementById('expense-form');
const amountInput = document.getElementById('amount-input');
const categoryInput = document.getElementById('category-input');
const noteInput = document.getElementById('note-input');

const CATEGORY_ICONS = {
  Food: '🍔',
  Transport: '🚌',
  Shopping: '🛍️',
  Health: '💊',
  Entertainment: '🎬',
  Bills: '🧾',
  Other: '📌'
};

function formatAmount(n) {
  return '$' + n.toFixed(2);
}

function formatDate(iso) {
  const d = new Date(iso);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function getCurrentMonthLabel() {
  return new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

function getMonthlyTotal() {
  const now = new Date();
  const month = now.getMonth();
  const year = now.getFullYear();

  return expenses
    .filter(e => {
      const d = new Date(e.date);
      return d.getMonth() === month && d.getFullYear() === year;
    })
    .reduce((sum, e) => sum + e.amount, 0);
}

function renderExpenses() {
  if (expenses.length === 0) {
    listEl.innerHTML = '<div class="empty-state">No expenses yet</div>';
    return;
  }

  // most recent first
  const sorted = [...expenses].sort((a, b) => new Date(b.date) - new Date(a.date));

  listEl.innerHTML = sorted.map(e => {
    const icon = CATEGORY_ICONS[e.category] || '📌';
    const meta = [formatDate(e.date), e.note].filter(Boolean).join(' · ');

    return `
      <div class="expense-item" data-id="${e.id}">
        <div class="expense-icon">${icon}</div>
        <div class="expense-info">
          <div class="expense-category">${e.category}</div>
          <div class="expense-meta">${meta}</div>
        </div>
        <div class="expense-right">
          <span class="expense-amount">${formatAmount(e.amount)}</span>
          <button class="delete-btn" data-id="${e.id}" title="Delete">✕</button>
        </div>
      </div>
    `;
  }).join('');

  listEl.querySelectorAll('.delete-btn').forEach(btn => {
    btn.addEventListener('click', () => handleDelete(btn.dataset.id));
  });
}

function updateTotal() {
  totalEl.textContent = formatAmount(getMonthlyTotal());
  monthLabelEl.textContent = getCurrentMonthLabel();
}

function showError(msg) {
  const existing = document.querySelector('.error-banner');
  if (existing) existing.remove();

  const banner = document.createElement('div');
  banner.className = 'error-banner';
  banner.textContent = msg;
  form.parentElement.insertBefore(banner, form);

  setTimeout(() => banner.remove(), 4000);
}

async function loadExpenses() {
  try {
    const res = await fetch(`${API_BASE}/expenses/${userId}`);
    if (!res.ok) throw new Error('Failed to load');
    expenses = await res.json();
    renderExpenses();
    updateTotal();
  } catch (e) {
    listEl.innerHTML = '<div class="empty-state">Could not load expenses</div>';
    console.error(e);
  }
}

async function handleSubmit(e) {
  e.preventDefault();

  const amount = parseFloat(amountInput.value);
  const category = categoryInput.value;
  const note = noteInput.value.trim();

  if (!amount || amount <= 0) {
    showError('Enter a valid amount');
    return;
  }

  const addBtn = document.getElementById('add-btn');
  addBtn.disabled = true;
  addBtn.textContent = '...';

  try {
    const res = await fetch(`${API_BASE}/expenses/${userId}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ amount, category, note })
    });

    if (!res.ok) {
      const data = await res.json();
      throw new Error(data.error || 'Failed to add');
    }

    const newExpense = await res.json();
    expenses.push(newExpense);
    renderExpenses();
    updateTotal();

    amountInput.value = '';
    noteInput.value = '';
    amountInput.focus();

    tg.HapticFeedback?.impactOccurred('light');
  } catch (err) {
    showError(err.message);
  } finally {
    addBtn.disabled = false;
    addBtn.textContent = 'Add';
  }
}

async function handleDelete(id) {
  // TODO: add a confirm dialog — right now it just deletes immediately
  try {
    const res = await fetch(`${API_BASE}/expenses/${userId}/${id}`, {
      method: 'DELETE'
    });

    if (!res.ok) throw new Error('Delete failed');

    expenses = expenses.filter(e => e.id !== id);
    renderExpenses();
    updateTotal();

    tg.HapticFeedback?.impactOccurred('medium');
  } catch (err) {
    showError('Could not delete expense');
    console.error(err);
  }
}

form.addEventListener('submit', handleSubmit);

loadExpenses();
