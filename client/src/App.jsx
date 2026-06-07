import React, { useState, useEffect, useMemo } from 'react';
import TaskSummary from './components/TaskSummary';
import TaskForm from './components/TaskForm';
import TaskItem from './components/TaskItem';
import './App.css';

// Dynamic production URL switch
const API_URL = import.meta.env.PROD 
  ? 'https://studio-graphene-task-backend.onrender.com/api/tasks' // Apka live backend link (Render se mila hua)
  : 'http://localhost:5000/api/tasks';

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState('All'); 
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // 1. READ: Sync Bridge to Load data
  useEffect(() => {
    fetch(API_URL)
      .then(res => { if (!res.ok) throw new Error('Network bridge failure'); return res.json(); })
      .then(data => { setTasks(data); setLoading(false); })
      .catch(err => { setError(err.message); setLoading(false); });
  }, []);

  // 2. CREATE: Add new task entry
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

  // 3. UPDATE: Dynamic patch for toggles & inline fields
  const handleUpdateTask = async (id, updatedFields) => {
    try {
      const res = await fetch(`${API_URL}/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedFields)
      });
      const data = await res.json();
      setTasks(prev => prev.map(t => t.id === id ? data : t));
    } catch { alert('Failed to update task'); }
  };

  // 4. DELETE: Purge entry from database container
  const handleDeleteTask = async (id) => {
    try {
      await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
      setTasks(prev => prev.filter(t => t.id !== id));
    } catch { alert('Failed to delete task'); }
  };

  // 5. COMPUTE: High-performance caching layers for filters
  const filteredTasks = useMemo(() => {
    return tasks
      .filter(t => filter === 'Active' ? !t.completed : filter === 'Completed' ? t.completed : true)
      .filter(t => t.title.toLowerCase().includes(search.toLowerCase()));
  }, [tasks, filter, search]);

  if (loading) return <div className="app-container" style={{ textAlign: 'center' }}>⏳ Loading your tasks container...</div>;
  if (error) return <div className="app-container" style={{ color: 'red', textAlign: 'center' }}>⚠️ Sync failure. Please check server connections.</div>;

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
            <TaskItem 
              key={task.id} 
              task={task} 
              onToggle={(id, completed) => handleUpdateTask(id, { completed })} 
              onEdit={handleUpdateTask} 
              onDelete={handleDeleteTask} 
            />
          ))
        )}
      </div>
    </div>
  );
}