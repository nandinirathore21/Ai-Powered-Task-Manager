import React, { useState, useEffect, useMemo } from 'react';
import TaskSummary from './components/TaskSummary';
import TaskForm from './components/TaskForm';
import TaskItem from './components/TaskItem';
import Dashboard from './components/Dashboard'; // Dashboard component connect kiya
import './App.css';

// Strict production URL configuration
const API_URL = 'https://ai-powered-task-manager-hu65.onrender.com/api/tasks';

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [activeTab, setActiveTab] = useState('tasks'); // 'tasks' ya 'analytics' tab
  const [filter, setFilter] = useState('All'); 
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // 1. Fetch Operations (Read from Express Server)
  useEffect(() => {
    fetch(API_URL)
      .then(res => { 
        if (!res.ok) throw new Error('Network error or server offline'); 
        return res.json(); 
      })
      .then(data => { 
        setTasks(data); 
        setLoading(false); 
      })
      .catch(err => { 
        setError(err.message); 
        setLoading(false); 
      });
  }, []);

  // 2. Create Operation (Sends to AI Engine on Backend)
  const handleAddTask = async (fields) => {
    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(fields)
      });
      const data = await res.json();
      setTasks(prev => [data, ...prev]); // State update taaki browser instantly refresh ho
    } catch (err) {
      console.error("Error adding task:", err);
    }
  };

  // 3. Update Operation (Status toggle & fields edit with AI recalculation)
  const handleUpdateTask = async (id, updatedFields) => {
    try {
      const res = await fetch(`${API_URL}/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedFields)
      });
      const data = await res.json();
      setTasks(prev => prev.map(t => t.id === id ? data : t));
    } catch (err) {
      console.error("Error updating task:", err);
    }
  };

  // 4. Delete Operation
  const handleDeleteTask = async (id) => {
    try {
      await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
      setTasks(prev => prev.filter(t => t.id !== id));
    } catch (err) {
      console.error("Error deleting task:", err);
    }
  };

  // 5. Derived Filtering & Search
  const filteredTasks = useMemo(() => {
    return tasks
      .filter(t => filter === 'Active' ? !t.completed : filter === 'Completed' ? t.completed : true)
      .filter(t => t.title.toLowerCase().includes(search.toLowerCase()));
  }, [tasks, filter, search]);

  if (loading) return <div className="app-container">⏳ Loading your AI Dashboard...</div>;
  if (error) return <div className="app-container" style={{ color: 'red', textAlign: 'center', fontWeight: 'bold' }}>⚠️ Backend Server Offline! Start server first.</div>;

  return (
    <div className="app-container" style={{ maxWidth: activeTab === 'analytics' ? '900px' : '600px', margin: '0 auto', transition: 'max-width 0.3s ease' }}>
      <h1 className="app-title" style={{ textAlign: 'center' }}>📝 Task Manager</h1>
      
      {/* ==================== TABS NAVIGATION PANEL ==================== */}
      <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', marginBottom: '25px' }}>
        <button 
          onClick={() => setActiveTab('tasks')}
          style={{
            flex: 1, padding: '12px', cursor: 'pointer', borderRadius: '8px', border: '1px solid #2563eb',
            fontWeight: 'bold', backgroundColor: activeTab === 'tasks' ? '#2563eb' : '#f1f5f9',
            color: activeTab === 'tasks' ? '#ffffff' : '#1e293b', transition: 'all 0.2s'
          }}
        >
          📋 My Tasks
        </button>
        <button 
          onClick={() => setActiveTab('analytics')}
          style={{
            flex: 1, padding: '12px', cursor: 'pointer', borderRadius: '8px', border: '1px solid #2563eb',
            fontWeight: 'bold', backgroundColor: activeTab === 'analytics' ? '#2563eb' : '#f1f5f9',
            color: activeTab === 'analytics' ? '#ffffff' : '#1e293b', transition: 'all 0.2s'
          }}
        >
          📊 Insights Dashboard
        </button>
      </div>

      {/* ==================== CONDITIONAL RENDERING ==================== */}
      {activeTab === 'tasks' ? (
        <>
          <TaskSummary tasks={tasks} />
          <TaskForm onAdd={handleAddTask} />

          {/* Control Panel: Search & Filter Tabs */}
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

          {/* Tasks Display Loop */}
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
        /* Render Plotly Dashboard Charts Screen */
        <Dashboard API_URL={API_URL} />
      )}
    </div>
  );
}