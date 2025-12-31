import React from 'react';

const AnalyticsCards = ({ analytics }) => (
  <div className="section">
    <div className="section-header">
      <h2 className="section-title">Quick Stats</h2>
    </div>
    <div className="grid grid-4">
      <div className="stat-card">
        <div className="stat-value">{analytics.total}</div>
        <div className="stat-label">Total Applications</div>
      </div>
      <div className="stat-card">
        <div className="stat-value">{analytics.interviews}</div>
        <div className="stat-label">Interviews</div>
      </div>
      <div className="stat-card">
        <div className="stat-value">{analytics.rejections}</div>
        <div className="stat-label">Rejections</div>
      </div>
      <div className="stat-card">
        <div className="stat-value">
          {analytics.total > 0
            ? Math.round((analytics.interviews / analytics.total) * 100)
            : 0}%
        </div>
        <div className="stat-label">Interview Rate</div>
      </div>
    </div>

    <div className="grid grid-2" style={{ marginTop: 24 }}>
      <div className="card">
        <h3 style={{ marginBottom: 20, fontSize: 18, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
          Status Breakdown
        </h3>
        {analytics.byStatus && analytics.byStatus.length > 0 ? (
          <div className="stack-vertical" style={{ gap: 12 }}>
            {analytics.byStatus.map((item) => (
              <div
                key={item._id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '12px 16px',
                  background: 'var(--bg-tertiary)',
                  borderRadius: '10px',
                  border: '2px solid var(--border)'
                }}
              >
                <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{item._id}</span>
                <span style={{
                  fontWeight: 800,
                  fontSize: 20,
                  color: 'var(--primary)'
                }}>{item.count}</span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-muted">No data available</p>
        )}
      </div>

      <div className="card">
        <h3 style={{ marginBottom: 20, fontSize: 18, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
          Source Effectiveness
        </h3>
        {analytics.bySource && analytics.bySource.length > 0 ? (
          <div className="stack-vertical" style={{ gap: 12 }}>
            {analytics.bySource.map((item) => (
              <div
                key={item._id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '12px 16px',
                  background: 'var(--bg-tertiary)',
                  borderRadius: '10px',
                  border: '2px solid var(--border)'
                }}
              >
                <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{item._id || 'Unknown'}</span>
                <span style={{
                  fontWeight: 800,
                  fontSize: 20,
                  color: 'var(--primary)'
                }}>{item.count}</span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-muted">No data available</p>
        )}
      </div>
    </div>
  </div>
);

export default AnalyticsCards;
