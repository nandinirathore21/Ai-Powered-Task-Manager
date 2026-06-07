import React from 'react';

export default function TaskSummary({ tasks }) {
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