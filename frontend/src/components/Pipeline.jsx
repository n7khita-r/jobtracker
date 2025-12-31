import React from 'react';
import dayjs from 'dayjs';

const columns = ['Applied', 'OA', 'Interview', 'Offer', 'Rejected'];

const Pipeline = ({ applications, onMove }) => (
  <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))' }}>
    {columns.map((col) => {
      const items = applications.filter((a) => a.status === col);
      return (
        <div className="card" key={col}>
          <div className="stack" style={{ justifyContent: 'space-between' }}>
            <strong>{col}</strong>
            <span className="status-pill">{items.length}</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: 8 }}>
            {items.map((app) => (
              <div
                key={app._id}
                style={{ border: '1px solid var(--border)', borderRadius: 8, padding: 8, background: 'var(--bg-primary)' }}
              >
                <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{app.company}</div>
                <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{app.role}</div>
                <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                  Applied {dayjs(app.dateApplied).format('MMM D')}
                </div>
                <div className="stack" style={{ marginTop: 6 }}>
                  {columns
                    .filter((c) => c !== col)
                    .map((c) => (
                      <button
                        key={c}
                        className="btn ghost"
                        style={{ padding: '4px 8px', fontSize: 12 }}
                        onClick={() => onMove(app._id, c)}
                      >
                        Move to {c}
                      </button>
                    ))}
                </div>
              </div>
            ))}
            {!items.length && <div style={{ color: 'var(--text-secondary)', fontSize: 13 }}>No items</div>}
          </div>
        </div>
      );
    })}
  </div>
);

export default Pipeline;

