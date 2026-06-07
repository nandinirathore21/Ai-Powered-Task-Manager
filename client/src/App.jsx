import React, { useState, useEffect, useMemo } from 'react';
import './App.css'; // Sabse upar CSS file ko import kiya

const API_URL = 'http://localhost:5000/api/tasks';

// ==========================================
// 1. COMPONENT: COUNTER SUMMARY BAR
// ==========================================
function TaskSummary({ tasks }) {
  const total = tasks.length;
  const completed = tasks.filter(t => t.completed).length;
  const active = total - completed;

  return (
    <div className="summary-container">
      <div className="summary-card">📊 Total: {total}</div>
      <div className="summary-card active">⏳ Active: {active}</div>
      <div className="summary-card completed">✅ Completed: {completed}</div>
    </div>
  );
}

// ==========================================
// 2. COMPONENT: TASK CREATION FORM
// ==========================================
function TaskForm({ onAdd }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Task title is strictly required!');
      return;
    }
    onAdd({ title: title.trim(), description: description.trim(), dueDate });
    setTitle(''); setDescription(''); setDueDate(''); setError('');
  };

  return (
    <form onSubmit={handleSubmit} className="task-form">
      <h3 className="form-title">➕ Add New Task</h3>
      {error && <p className="error-message">{error}</p>}
      <input type="text" placeholder="Task Title *" value={title} onChange={e => setTitle(e.target.value)} className="form-input" />
      <textarea placeholder="Description (Optional)" value={description} onChange={e => setDescription(e.target.value)} className="form-input" />
      <input type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} className="form-input" />
      <button type="submit" className="btn btn-primary">Add Task</button>
    </form>
  );
}

// ==========================================
// 3. COMPONENT: INDIVIDUAL TASK ITEM
// ==========================================
function TaskItem({ task, onToggle, onDelete, onEdit }) {
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(task.title);
  const [editDesc, setEditDesc] = useState(task.description);
  const [editDate, setEditDate] = useState(task.dueDate || '');

  // Dynamic Overdue calculation
  const isOverdue = useMemo(() => {
    if (task.completed || !task.dueDate) return false;
    const today = new Date().setHours(0, 0, 0, 0);
    const deadline = new Date(task.dueDate).setHours(0, 0, 0, 0);
    return deadline < today;
  }, [task.completed, task.dueDate]);

  const handleSave = (e) => {
    e.preventDefault();
    if (!editTitle.trim()) return;
    onEdit(task.id, { title: editTitle, description: editDesc, dueDate: editDate || null });
    setIsEditing(false);
  };

  if (isEditing) {
    return (
      <form onSubmit={handleSave} className="task-card">
        <input type="text" value={editTitle} onChange={e => setEditTitle(e.target.value)} className="form-input" required />
        <textarea value={editDesc} onChange={e => setEditDesc(e.target.value)} className="form-input" />
        <input type="date" value={editDate} onChange={e => setEditDate(e.target.value)} className="form-input" />
        <div className="task-actions">
          <button type="submit" className="btn btn-success">Save</button>
          <button type="button" onClick={() => setIsEditing(false)} className="btn btn-danger">Cancel</button>
        </div>
      </form>
    );
  }

  return (
    <div className={`task-card ${task.completed ? 'is-completed' : ''} ${isOverdue ? 'is-overdue' : ''}`}>
      <div className="task-body">
        <input type="checkbox" checked={task.completed} onChange={() => onToggle(task.id, !task.completed)} className="task-checkbox" />
        <div className="task-content">
          <h4 className={`task-text-title ${task.completed ? 'line-through' : ''}`}>{task.title}</h4>
          {task.description && <p className="task-text-desc">{task.description}</p>}
          {task.dueDate && (
            <span className={`task-date ${isOverdue ? 'alert-red' : ''}`}>
              📅 Due: {task.dueDate} {isOverdue && '⚠️ OVERDUE'}
            </span>
          )}
        </div>
      </div>
      <div className="task-actions">
        <button onClick={() => setIsEditing(true)} className="btn btn-secondary">Edit</button>
        <button onClick={() => window.confirm(`Delete "${task.title}"?`) && onDelete(task.id)} className="btn btn-danger">Delete</button>
      </div>
    </div>
  );
}

// ==========================================
// 4. MAIN DASHBOARD EXECUTION BLOCK
// ==========================================
export default function App() {
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState('All'); 
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Sync Bridge: Load data from server
  useEffect(() => {
    fetch(API_URL)
      .then(res => { if (!res.ok) throw new Error('Network bridge failure'); return res.json(); })
      .then(data => { setTasks(data); setLoading(false); })
      .catch(err => { setError(err.message); setLoading(false); });
  }, []);

  const handleAddTask = async (fields) => {
    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(fields)
      });
      const data = await res.json();
      setTasks(prev => [data, ...prev]);
    } catch { alert('Failed to add task'); }
  };

  const handleToggleStatus = async (id, completed) => {
    try {
      const res = await fetch(`${API_URL}/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ completed })
      });
      const data = await res.json();
      setTasks(prev => prev.map(t => t.id === id ? data : t));
    } catch { alert('Failed to update status'); }
  };

  const handleEditTask = async (id, updatedFields) => {
    try {
      const res = await fetch(`${API_URL}/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedFields)
      });
      const data = await res.json();
      setTasks(prev => prev.map(t => t.id === id ? data : t));
    } catch { alert('Failed to edit task'); }
  };

  const handleDeleteTask = async (id) => {
    try {
      await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
      setTasks(prev => prev.filter(t => t.id !== id));
    } catch { alert('Failed to delete task'); }
  };

  const filteredTasks = useMemo(() => {
    return tasks
      .filter(t => {
        if (filter === 'Active') return !t.completed;
        if (filter === 'Completed') return t.completed;
        return true;
      })
      .filter(t => t.title.toLowerCase().includes(search.toLowerCase()));
  }, [tasks, filter, search]);

  if (loading) return <div className="app-container" style={{ textAlign: 'center' }}>⏳ Loading your tasks container...</div>;
  if (error) return <div className="app-container" style={{ color: 'red', textAlign: 'center' }}>⚠️ Server offline. Please run "npm run dev" inside /server directory.</div>;

  return (
    <div className="app-container">
      <h1 className="app-title">📝 Task Manager</h1>
      
      <TaskSummary tasks={tasks} />
      <TaskForm onAdd={handleAddTask} />

      {/* FILTER & SEARCH PANEL */}
      <div className="controls-panel">
        <input type="text" placeholder="🔍 Search tasks by title..." value={search} onChange={e => setSearch(e.target.value)} className="form-input" />
        <div className="filter-buttons-group">
          {['All', 'Active', 'Completed'].map(type => (
            <button 
              key={type} 
              onClick={() => setFilter(type)}
              className={`btn btn-secondary ${filter === type ? 'active-tab' : ''}`}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      {/* TASK LIST DISPLAY */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
        {filteredTasks.length === 0 ? (
          <div className="empty-state">
            📭 Empty State: No tasks match your filters.
          </div>
        ) : (
          filteredTasks.map(task => (
            <TaskItem key={task.id} task={task} onToggle={handleToggleStatus} onEdit={handleEditTask} onDelete={handleDeleteTask} />
          ))
        )}
      </div>
    </div>
  );
}