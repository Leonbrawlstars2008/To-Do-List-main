
  const express = require('express');
const fs = require('fs').promises;
const path = require('path');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));

const DATA_FILE = path.join(__dirname, 'data.json');

async function readData() {
  try {
    const raw = await fs.readFile(DATA_FILE, 'utf8');
    return JSON.parse(raw || '[]');
  } catch (e) {
    return [];
  }
}

async function writeData(data) {
  await fs.writeFile(DATA_FILE, JSON.stringify(data, null, 2), 'utf8');
}

app.get('/tasks', async (req, res) => {
  const tasks = await readData();
  res.json(tasks);
});

app.post('/tasks', async (req, res) => {
  const { description = '', completed = false } = req.body || {};
  const tasks = await readData();
  const task = { id: Date.now(), description, completed };
  tasks.push(task);
  await writeData(tasks);
  res.status(201).json(task);
});

app.put('/tasks/:id', async (req, res) => {
    const id = Number(req.params.id);
    const payload = req.body || {};
    const tasks = await readData();
    const index = tasks.findIndex((t) => t.id === id);
    if (index === -1) return res.status(404).json({ error: 'Not found' });
    tasks[index] = { ...tasks[index], ...payload };
    await writeData(tasks);
    res.json(tasks[index]);
  });
  
  app.delete('/tasks', async (req, res) => {
    await writeData([]);
    res.json([]);
  });
  
  app.delete('/tasks/:id', async (req, res) => {
    const id = Number(req.params.id);
    let tasks = await readData();
    const before = tasks.length;
    tasks = tasks.filter((t) => t.id !== id);
    await writeData(tasks);
    res.json({ deleted: before - tasks.length });
  });
  
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => console.log(`Todo API running at http://localhost:${PORT}`));
