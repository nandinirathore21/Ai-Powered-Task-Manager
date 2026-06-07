const fs = require('fs/promises');
const path = require('path');
const crypto = require('crypto'); // Unique ID banane ke liye

const FILE_PATH = path.join(__dirname, '../../data/tasks.json');

// Helper to Read
async function readTasksFromFile() {
  try {
    await fs.mkdir(path.dirname(FILE_PATH), { recursive: true });
    const data = await fs.readFile(FILE_PATH, 'utf-8');
    return JSON.parse(data).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  } catch (error) {
    if (error.code === 'ENOENT') {
      await fs.writeFile(FILE_PATH, JSON.stringify([], null, 2));
      return [];
    }
    throw error;
  }
}

// Helper to Write
async function writeTasksToFile(tasks) {
  await fs.writeFile(FILE_PATH, JSON.stringify(tasks, null, 2));
}

// 1. GET ALL TASKS
exports.getTasks = async (req, res, next) => {
  try {
    const tasks = await readTasksFromFile();
    res.json(tasks);
  } catch (error) { next(error); }
};

// 2. CREATE TASK
exports.createTask = async (req, res, next) => {
  try {
    const { title, description, dueDate } = req.body;
    if (!title || title.trim() === '') {
      return res.status(400).json({ error: 'Title is required' });
    }

    const tasks = await readTasksFromFile();
    const newTask = {
      id: crypto.randomUUID(),
      title: title.trim(),
      description: description?.trim() || '',
      dueDate: dueDate || null,
      completed: false,
      createdAt: new Date().toISOString()
    };

    tasks.push(newTask);
    await writeTasksToFile(tasks);
    res.status(201).json(newTask);
  } catch (error) { next(error); }
};

// 3. UPDATE TASK (Toggle completed / Edit)
exports.updateTask = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { title, description, dueDate, completed } = req.body;
    const tasks = await readTasksFromFile();
    const index = tasks.findIndex(t => t.id === id);

    if (index === -1) return res.status(404).json({ error: 'Task not found' });

    if (title !== undefined) tasks[index].title = title.trim();
    if (description !== undefined) tasks[index].description = description.trim();
    if (dueDate !== undefined) tasks[index].dueDate = dueDate;
    if (completed !== undefined) tasks[index].completed = !!completed;

    await writeTasksToFile(tasks);
    res.json(tasks[index]);
  } catch (error) { next(error); }
};

// 4. DELETE TASK
exports.deleteTask = async (req, res, next) => {
  try {
    const { id } = req.params;
    let tasks = await readTasksFromFile();
    tasks = tasks.filter(t => t.id !== id);
    await writeTasksToFile(tasks);
    res.json({ message: 'Task deleted successfully' });
  } catch (error) { next(error); }
};