import React, { useState } from 'react';

export default function TaskForm({ onAdd }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return setError('Task title is strictly required!');
    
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