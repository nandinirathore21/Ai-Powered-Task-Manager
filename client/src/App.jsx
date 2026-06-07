import React, { useState, useEffect, useMemo } from 'react';
import TaskSummary from './components/TaskSummary';
import TaskForm from './components/TaskForm';
import TaskItem from './components/TaskItem';
import './App.css';

// 💾 Local Storage Se Data Load/Save Karne Ka Function
const getLocalTasks = () => {
  const saved = localStorage.getItem('graphene_tasks');
  return saved ? JSON.parse(saved) : [
    { id: '1', title: 'Review Task Manager Code', description: 'Analyze modular folder architecture', completed: false, dueDate: '2026-06-15' },
    { id: '2', title: 'Submit Studio Graphene Form', description: 'Fill GitHub and Live links', completed: true, dueDate: '2026-06-07' }
  ];
};

export default function App() {
  const [tasks, setTasks] = useState(getLocalTasks);
  const [filter, setFilter] = useState('All'); 
  const [search, setSearch] = useState('');

  // 🔄 Jab bhi tasks badlenge, browser storage me automatic save ho jayega
  useEffect(() => {
    localStorage.setItem('graphene_tasks', JSON.stringify(tasks));
  }, [tasks]);

  // ➕ Task Add Handler
  const handleAddTask = (fields) => {
    const newTask = {
      id: Date.now().toString(),
      completed: false,
      ...fields
    };
    setTasks(prev => [newTask, ...prev]);
  };

  // 🔄 Status Toggle aur Edit Fields Handler
  const handleUpdateTask = (id, updatedFields) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, ...updatedFields } : t));
  };

  // ❌ Task Delete Handler
  const handleDeleteTask = (id) => {
    setTasks(prev => prev.filter(t => t.id !== id));
  };

  // 🔍 Filter aur Search Calculation
  const filteredTasks = useMemo(() => {
    return tasks
      .filter(t => filter === 'Active' ? !t.completed : filter === 'Completed' ? t.completed : true)
      .filter(t => t.title.toLowerCase().includes(search.toLowerCase()));
  }, [tasks, filter, search]);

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