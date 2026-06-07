import React, { useState, useMemo } from 'react';

export default function TaskItem({ task, onToggle, onDelete, onEdit }) {
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(task.title);
  const [editDesc, setEditDesc] = useState(task.description);
  const [editDate, setEditDate] = useState(task.dueDate || '');

  const isOverdue = useMemo(() => {
    if (task.completed || !task.dueDate) return false;
    return new Date(task.dueDate).setHours(0,0,0,0) < new Date().setHours(0,0,0,0);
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