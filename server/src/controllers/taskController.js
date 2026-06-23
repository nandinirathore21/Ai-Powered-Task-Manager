const fs = require('fs/promises');
const path = require('path');
const crypto = require('crypto'); // Unique ID banane ke liye
const mockAIPrioritizer = require('../utils/aiPrioritizer'); // AI utility ko import kiya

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

// 2. CREATE TASK (AI Fallbacks Added 🚀)
exports.createTask = async (req, res, next) => {
  try {
    const { title, description, dueDate } = req.body;
    if (!title || title.trim() === '') {
      return res.status(400).json({ error: 'Title is required' });
    }

    const tasks = await readTasksFromFile();
    const cleanDescription = description?.trim() || '';

    // AI Engine run kiya description par
    const aiResult = mockAIPrioritizer(cleanDescription) || {};

    const newTask = {
      id: crypto.randomUUID(),
      title: title.trim(),
      description: cleanDescription,
      dueDate: dueDate || null,
      completed: false,
      priority: aiResult.priority || 'Low',        // Fallback agar AI se na mile
      tags: aiResult.tags || ['General'],          // Fallback agar AI se na mile
      createdAt: new Date().toISOString(),
      completedAt: null 
    };

    tasks.push(newTask);
    await writeTasksToFile(tasks);
    res.status(201).json(newTask);
  } catch (error) { next(error); }
};

// 3. UPDATE TASK (Edit + AI Fallbacks Added 🚀)
exports.updateTask = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { title, description, dueDate, completed } = req.body;
    const tasks = await readTasksFromFile();
    const index = tasks.findIndex(t => t.id === id);

    if (index === -1) return res.status(404).json({ error: 'Task not found' });

    if (title !== undefined) tasks[index].title = title.trim();
    
    if (description !== undefined) {
      tasks[index].description = description.trim();
      const aiResult = mockAIPrioritizer(tasks[index].description) || {};
      tasks[index].priority = aiResult.priority || 'Low';
      tasks[index].tags = aiResult.tags || ['General'];
    }
    
    if (dueDate !== undefined) tasks[index].dueDate = dueDate;
    
    if (completed !== undefined) {
      const isCompleted = !!completed;
      tasks[index].completed = isCompleted;
      tasks[index].completedAt = isCompleted ? new Date().toISOString() : null;
    }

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

// 5. GET ANALYTICS DATA
exports.getAnalytics = async (req, res, next) => {
  try {
    const tasks = await readTasksFromFile();
    const priorityCounts = { High: 0, Medium: 0, Low: 0 };
    const tagCounts = {};

    tasks.forEach(task => {
      if (task.priority && priorityCounts[task.priority] !== undefined) {
        priorityCounts[task.priority]++;
      }
      if (task.tags && Array.isArray(task.tags)) {
        task.tags.forEach(tag => {
          tagCounts[tag] = (tagCounts[tag] || 0) + 1;
        });
      }
    });

    res.json({
      priorityData: priorityCounts,
      tagData: tagCounts,
      totalTasks: tasks.length,
      completedTasks: tasks.filter(t => t.completed).length
    });
  } catch (error) { next(error); }
};