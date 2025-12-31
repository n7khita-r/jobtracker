import React from 'react';
import { useNavigate } from 'react-router-dom';

const FollowUps = ({ items, onViewAll }) => {
  const navigate = useNavigate();

  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    if (date.toDateString() === today.toDateString()) {
      return 'Today';
    } else if (date.toDateString() === tomorrow.toDateString()) {
      return 'Tomorrow';
    } else {
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    }
  };

  return (
    <div className="section">
      <div className="section-header">
        <h2 className="section-title">Upcoming Follow-Ups</h2>
        {items.length > 0 && (
          <button className="btn ghost" onClick={onViewAll}>
            View All Applications
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 48 }}>
          <h3 style={{ marginBottom: 12, color: 'var(--text-primary)' }}>All caught up!</h3>
          <p className="text-muted">No follow-ups scheduled for the next 7 days</p>
        </div>
      ) : (
        <div className="grid grid-2">
          {items.map((app) => (
            <div
              key={app._id}
              className="card"
              onClick={() => navigate(`/applications/${app._id}`)}
              style={{ cursor: 'pointer' }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
                <div style={{ flex: 1 }}>
                  <h3 style={{ fontSize: 20, marginBottom: 8, color: 'var(--text-primary)' }}>
                    {app.company}
                  </h3>
                  <p style={{ color: 'var(--text-secondary)', fontWeight: 600, marginBottom: 8 }}>
                    {app.role}
                  </p>
                </div>
                <span className="status-pill">{app.status}</span>
              </div>

              <div style={{
                padding: '12px 16px',
                background: 'var(--bg-tertiary)',
                borderRadius: '10px',
                border: '2px solid var(--border)',
                fontWeight: 700,
                color: 'var(--primary)'
              }}>
                {formatDate(app.followUpDate)}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default FollowUps;
