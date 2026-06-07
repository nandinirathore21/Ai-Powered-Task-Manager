const express = require('express');
const cors = require('cors');
const taskRoutes = require('./routes/taskRoutes');

const app = express();

app.use(cors()); // Frontend ko allow karne ke liye
app.use(express.json()); // JSON data read karne ke liye

// Routes connect karna
app.use('/api/tasks', taskRoutes);

// Error Handler
app.use((err, req, res, next) => {
  res.status(500).json({ error: err.message || 'Internal Server Error' });
});

module.exports = app;