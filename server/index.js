require('dotenv').config({ path: '../.env' });
const express = require('express');
const cors = require('cors');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.use(express.static(path.join(__dirname, '../frontend')));

app.get('/api/expenses/:userId', (req, res) => {
  const { userId } = req.params;
  if (!userId) return res.status(400).json({ error: 'userId required' });

  const expenses = db.getExpenses(userId);
  res.json(expenses);
});

app.post('/api/expenses/:userId', (req, res) => {
  const { userId } = req.params;
  const { amount, category, note } = req.body;

  if (!amount || isNaN(parseFloat(amount))) {
    return res.status(400).json({ error: 'Valid amount is required' });
  }

  if (parseFloat(amount) <= 0) {
    return res.status(400).json({ error: 'Amount must be positive' });
  }

  const expense = {
    id: uuidv4(),
    amount: parseFloat(amount),
    category: category || 'Other',
    note: note || '',
    date: new Date().toISOString()
  };

  db.addExpense(userId, expense);
  res.status(201).json(expense);
});

app.delete('/api/expenses/:userId/:id', (req, res) => {
  const { userId, id } = req.params;

  const deleted = db.deleteExpense(userId, id);
  if (!deleted) {
    return res.status(404).json({ error: 'Expense not found' });
  }

  res.json({ ok: true });
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
