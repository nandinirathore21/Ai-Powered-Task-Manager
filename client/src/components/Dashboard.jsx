import React, { useState, useEffect } from 'react';
import Plot from 'react-plotly.js';

export default function Dashboard({ API_URL }) {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Hamara naya backend route: http://localhost:5000/api/tasks/analytics
    fetch(`${API_URL}/analytics`)
      .then((res) => {
        if (!res.ok) throw new Error('Failed to fetch analytics');
        return res.json();
      })
      .then((data) => {
        setAnalytics(data);
        setLoading(false);
      })
      .catch((err) => console.error('Dashboard Error:', err));
  }, [API_URL]);

  if (loading) {
    return <div className="empty-state">📊 Loading AI Productivity Insights...</div>;
  }

  // Extract metrics for Plotly charts
  const priorityLabels = Object.keys(analytics.priorityData);
  const priorityValues = Object.values(analytics.priorityData);
  const tagLabels = Object.keys(analytics.tagData);
  const tagValues = Object.values(analytics.tagData);

  const hasTags = tagLabels.length > 0;
  const hasPriority = priorityValues.some(val => val > 0);

  return (
    <div style={{ padding: '10px 0', display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* Mini Stats Summary Counter Rows */}
      <div className="summary-container" style={{ marginBottom: '10px' }}>
        <div className="summary-card active" style={{ borderBottom: '4px solid #3b82f6', backgroundColor: '#eff6ff', color: '#1e40af' }}>
          📈 Total Generated: {analytics.totalTasks}
        </div>
        <div className="summary-card completed">
          ✅ AI Completed: {analytics.completedTasks}
        </div>
      </div>

      {/* Conditional Layout for Charts */}
      {!hasPriority && !hasTags ? (
        <div className="empty-state">
          📭 No data available yet. Add a few tasks with descriptions to view AI distributions!
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '30px', alignItems: 'center' }}>
          
          {/* CHART 1: PRIORITY LEVEL DISTRIBUTION (BAR CHART) */}
          {hasPriority && (
            <div style={{ backgroundColor: '#ffffff', padding: '15px', borderRadius: '12px', border: '1px solid #e2e8f0', width: '100%', display: 'flex', justifyContent: 'center' }}>
              <Plot
                data={[{
                  x: priorityLabels,
                  y: priorityValues,
                  type: 'bar',
                  marker: {
                    color: priorityLabels.map(label => 
                      label === 'High' ? '#ef4444' : label === 'Medium' ? '#f59e0b' : '#10b981'
                    )
                  }
                }]}
                layout={{
                  width: 480,
                  height: 320,
                  title: { text: '<b>Task volume by Priority</b>', font: { family: 'Inter, sans-serif', size: 16 } },
                  xaxis: { title: 'AI Priority Rating' },
                  yaxis: { title: 'Number of Tasks', dtick: 1 },
                  margin: { t: 50, b: 50, l: 50, r: 20 }
                }}
                config={{ displayModeBar: false }}
              />
            </div>
          )}

          {/* CHART 2: CATEGORY BREAKDOWN (DONUT PIE CHART) */}
          {hasTags && (
            <div style={{ backgroundColor: '#ffffff', padding: '15px', borderRadius: '12px', border: '1px solid #e2e8f0', width: '100%', display: 'flex', justifyContent: 'center' }}>
              <Plot
                data={[{
                  values: tagValues,
                  labels: tagLabels,
                  type: 'pie',
                  hole: 0.4,
                  marker: { colors: ['#6366f1', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6'] }
                }]}
                layout={{
                  width: 480,
                  height: 320,
                  title: { text: '<b>AI Smart Tag Breakdown</b>', font: { family: 'Inter, sans-serif', size: 16 } },
                  margin: { t: 50, b: 30, l: 30, r: 30 }
                }}
                config={{ displayModeBar: false }}
              />
            </div>
          )}
          
        </div>
      )}
    </div>
  );
}