import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import { useAuth } from '../state/AuthContext.jsx';
import Pipeline from '../components/Pipeline.jsx';

const ApplicationsPage = () => {
  const { authAxios } = useAuth();
  const navigate = useNavigate();
  const [applications, setApplications] = useState([]);
  const [view, setView] = useState('pipeline'); // 'pipeline' or 'table'
  const [selectedAppId, setSelectedAppId] = useState('');

  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    try {
      const res = await authAxios.get('/api/applications');
      setApplications(res.data);
    } catch (err) {
      console.error('Failed to fetch applications', err);
    }
  };

  const moveStatus = async (id, status) => {
    try {
      await authAxios.patch(`/api/applications/${id}/status`, { status });
      await fetchApplications();
    } catch (err) {
      console.error('Failed to update status', err);
    }
  };

  const deleteApplication = async (id) => {
    if (!confirm('Delete this application?')) return;
    try {
      await authAxios.delete(`/api/applications/${id}`);
      await fetchApplications();
      if (selectedAppId === id) setSelectedAppId('');
    } catch (err) {
      console.error('Failed to delete', err);
    }
  };

  const selectedApplication = applications.find((a) => a._id === selectedAppId);

  return (
    <div className="layout">
      <div className="section-header" style={{ marginBottom: 32 }}>
        <div>
          <h1>Applications</h1>
          <p className="text-muted" style={{ fontSize: 16, marginTop: 8 }}>
            {applications.length} {applications.length === 1 ? 'application' : 'applications'} tracked
          </p>
        </div>
        <div className="stack">
          <button
            className={`btn ${view === 'pipeline' ? '' : 'ghost'}`}
            onClick={() => setView('pipeline')}
          >
            Pipeline
          </button>
          <button
            className={`btn ${view === 'table' ? '' : 'ghost'}`}
            onClick={() => setView('table')}
          >
            Table
          </button>
          <button className="btn" onClick={() => navigate('/applications/new')}>
            Add Application
          </button>
        </div>
      </div>

      {applications.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 64 }}>
          <h2 style={{ marginBottom: 16 }}>No applications yet</h2>
          <p className="text-muted" style={{ marginBottom: 32, fontSize: 16 }}>
            Start tracking your job applications to see your progress
          </p>
          <button className="btn" onClick={() => navigate('/applications/new')}>
            Add Your First Application
          </button>
        </div>
      ) : (
        <>
          {view === 'pipeline' ? (
            <Pipeline applications={applications} onMove={moveStatus} />
          ) : (
            <div className="card">
              <div style={{ overflowX: 'auto' }}>
                <table>
                  <thead>
                    <tr>
                      <th>Company</th>
                      <th>Role</th>
                      <th>Status</th>
                      <th>Source</th>
                      <th>Date applied</th>
                      <th>Follow-up</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {applications.map((app) => (
                      <tr
                        key={app._id}
                        onClick={() => setSelectedAppId(app._id)}
                        style={{
                          background: selectedAppId === app._id ? 'var(--bg-hover)' : 'transparent',
                          cursor: 'pointer'
                        }}
                      >
                        <td style={{ fontWeight: 700 }}>{app.company}</td>
                        <td>{app.role}</td>
                        <td>
                          <span className="status-pill" style={{ fontSize: 11, padding: '4px 10px' }}>
                            {app.status}
                          </span>
                        </td>
                        <td>{app.source || '-'}</td>
                        <td>{dayjs(app.dateApplied).format('MMM D, YYYY')}</td>
                        <td>{app.followUpDate ? dayjs(app.followUpDate).format('MMM D, YYYY') : '-'}</td>
                        <td>
                          <div className="stack" style={{ gap: 8 }}>
                            <button
                              className="btn ghost"
                              style={{ padding: '6px 12px', fontSize: '12px' }}
                              onClick={(e) => {
                                e.stopPropagation();
                                navigate(`/applications/${app._id}`);
                              }}
                            >
                              View
                            </button>
                            <button
                              className="btn ghost"
                              style={{ padding: '6px 12px', fontSize: '12px' }}
                              onClick={(e) => {
                                e.stopPropagation();
                                navigate(`/applications/${app._id}/edit`);
                              }}
                            >
                              Edit
                            </button>
                            <button
                              className="btn ghost"
                              style={{ padding: '6px 12px', fontSize: '12px' }}
                              onClick={(e) => {
                                e.stopPropagation();
                                deleteApplication(app._id);
                              }}
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default ApplicationsPage;
