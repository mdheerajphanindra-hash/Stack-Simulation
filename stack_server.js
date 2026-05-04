const express = require('express');
const path = require('path');
const app = express();
app.use(express.json());
// Simple CORS for local development
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.sendStatus(200);
  next();
});

// In-memory stack
const stack = [];

app.post('/api/push', (req, res) => {
  const { value } = req.body;
  if (value === undefined) return res.status(400).json({ error: 'value required' });
  stack.push(String(value));
  res.json({ status: 'ok', stack });
});

app.post('/api/pop', (req, res) => {
  if (stack.length === 0) return res.json({ status: 'empty' });
  const v = stack.pop();
  res.json({ status: 'ok', value: v, stack });
});

app.get('/api/peek', (req, res) => {
  if (stack.length === 0) return res.json({ status: 'empty' });
  res.json({ status: 'ok', value: stack[stack.length - 1] });
});

app.get('/api/data', (req, res) => {
  res.json({ stack });
});

app.post('/api/clear', (req, res) => {
  stack.length = 0;
  res.json({ status: 'ok', stack });
});

// Serve the front-end from ../stack (so server and UI are together)
const staticPath = path.join(__dirname, '..', 'stack');
app.use('/', express.static(staticPath));

const port = process.env.PORT || 3004;
app.listen(port, () => {
  console.log(`Stack API + UI server listening on http://localhost:${port}`);
});
