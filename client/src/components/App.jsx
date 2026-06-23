import React, { useState, useEffect, useMemo } from 'react';
import TaskSummary from './components/TaskSummary';
import TaskForm from './components/TaskForm';
import TaskItem from './components/TaskItem';
import Dashboard from './components/Dashboard'; // Naye dashboard component ko import kiya
import './App.css';

const API_URL = 'http://localhost:5000/api/tasks';

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [activeTab, setActiveTab] = useState('tasks'); // 'tasks' ya 'analytics' tab track karne ke liye state
  const [filter, setFilter] = useState('All'); 
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // 1. Fetch Operations (Read)
  useEffect(() => {
    fetch(API_URL)
      .then(res => { if (!res.ok) throw new Error('Network error'); return res.json(); })
      .then(data => { setTasks(data); setLoading(false); })
      .catch(err => { setError(err.message); setLoading(false); });
  }, []);

  // 2. Create Operation
  const handleAddTask = async (fields) => {
    const res = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(fields)
    });
    const data = await res.json();
    setTasks(prev => [data, ...prev]); 
  };

  // 3. Update Operation (Status toggle & fields edit)
  const handleUpdateTask = async (id, updatedFields) => {
    const res = await fetch(`${API_URL}/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updatedFields)
    });
    const data = await res.json();
    setTasks(prev => prev.map(t => t.id === id ? data : t));
  };

  // 4. Delete Operation
  const handleDeleteTask = async (id) => {
    await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
    setTasks(prev => prev.filter(t => t.id !== id));
  };

  // 5. Derived Filtering & Search
  const filteredTasks = useMemo(() => {
    return tasks
      .filter(t => filter === 'Active' ? !t.completed : filter === 'Completed' ? t.completed : true)
      .filter(t => t.title.toLowerCase().includes(search.toLowerCase()));
  }, [tasks, filter, search]);

  if (loading) return <div className="app-container">⏳ Loading your dashboard...</div>;
  if (error) return <div className="app-container" style={{ color: 'red' }}>⚠️ Backend Server Offline!</div>;

  return (
    <div className="app-container" style={{ maxWidth: activeTab === 'analytics' ? '900px' : '600px', transition: 'max-width 0.3s ease' }}>
      <h1 className="app-title">📝 Task Manager</h1>
      
      {/* ==================== TABS NAVIGATION PANEL ==================== */}
      <div className="controls-panel" style={{ flexDirection: 'row', justifyContent: 'center', gap: '15px', marginBottom: '25px' }}>
        <button 
          className={`btn btn-secondary ${activeTab === 'tasks' ? 'active-tab' : ''}`} 
          onClick={() => setActiveTab('tasks')}
          style={{ flex: 1, padding: '12px' }}
        >
          📋 My Tasks
        </button>
        <button 
          className={`btn btn-secondary ${activeTab === 'analytics' ? 'active-tab' : ''}`} 
          onClick={() => setActiveTab('analytics')}
          style={{ flex: 1, padding: '12px' }}
        >
          📊 Insights Dashboard
        </button>
      </div>

      {/* ==================== CONDITIONAL RENDERING BASE ON ACTIVE TAB ==================== */}
      {activeTab === 'tasks' ? (
        <>
          {/* Main Task Application Screen */}
          <TaskSummary tasks={tasks} />
          <TaskForm onAdd={handleAddTask} />

          {/* Control Panel: Search & Filter Tabs */}
          <div className="controls-panel">
            <input type="text" placeholder="🔍 Search tasks..." value={search} onChange={e => setSearch(e.target.value)} className="form-input" />
            <div className="filter-buttons-group">
              {['All', 'Active', 'Completed'].map(type => (
                <button key={type} onClick={() => setFilter(type)} className={`btn btn-secondary ${filter === type ? 'active-tab' : ''}`}>{type}</button>
              ))}
            </div>
          </div>

          {/* Task Items Loops */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
            {filteredTasks.length === 0 ? (
              <div className="empty-state">📭 No tasks found matching your criteria.</div>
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
        </>
      ) : (
        /* Analytics Screen rendering */
        <Dashboard API_URL={API_URL} />
      )}
    </div>
  );
}