const fs = require('fs');
const path = require('path');

const DB_FILE = path.join(__dirname, 'data.json');

function load() {
  if (!fs.existsSync(DB_FILE)) {
    return {};
  }
  try {
    const raw = fs.readFileSync(DB_FILE, 'utf8');
    return JSON.parse(raw);
  } catch (e) {
    console.error('Failed to parse db file:', e.message);
    return {};
  }
}

function save(data) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
}

function getExpenses(userId) {
  const db = load();
  return db[userId] || [];
}

function addExpense(userId, expense) {
  const db = load();
  if (!db[userId]) db[userId] = [];
  db[userId].push(expense);
  save(db);
  return expense;
}

function deleteExpense(userId, expenseId) {
  const db = load();
  if (!db[userId]) return false;

  const before = db[userId].length;
  db[userId] = db[userId].filter(e => e.id !== expenseId);

  if (db[userId].length === before) return false;

  save(db);
  return true;
}

// TODO: add a cleanup job to remove entries older than X months
// not critical for now but data will grow indefinitely

module.exports = { getExpenses, addExpense, deleteExpense };
