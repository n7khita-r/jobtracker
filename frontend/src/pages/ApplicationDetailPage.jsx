import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import { useAuth } from '../state/AuthContext.jsx';
import Notes from '../components/Notes.jsx';

const ApplicationDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { authAxios } = useAuth();
  const [application, setApplication] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchApplication();
  }, [id]);

  const fetchApplication = async () => {
    try {
      const res = await authAxios.get(`/api/applications/${id}`);
      setApplication(res.data);
    } catch (err) {
      console.error('Failed to fetch application', err);
    } finally {
      setLoading(false);
    }
  };

  const addNote = async (note) => {
    try {
      await authAxios.post(`/api/applications/${id}/notes`, note);
      await fetchApplication();
    } catch (err) {
      console.error('Failed to add note', err);
    }
  };

  if (loading) {
    return (
      <div className="layout" style={{ textAlign: 'center', paddingTop: 80 }}>
        <h2>Loading...</h2>
      </div>
    );
  }

  if (!application) {
    return (
      <div className="layout" style={{ textAlign: 'center', paddingTop: 80 }}>
        <h1 style={{ marginBottom: 16 }}>Application not found</h1>
        <button className="btn" onClick={() => navigate('/applications')}>
          ← Back to Applications
        </button>
      </div>
    );
  }

  return (
    <div className="layout">
      <div className="section-header" style={{ marginBottom: 32 }}>
        <div>
          <button
            className="btn ghost"
            onClick={() => navigate('/applications')}
            style={{ marginBottom: 16, padding: '8px 16px' }}
          >
            ← Back to Applications
          </button>
          <h1 style={{ fontSize: 32, marginBottom: 8 }}>
            {application.company}
          </h1>
          <p className="text-secondary" style={{ fontSize: 20, fontWeight: 600 }}>
            {application.role}
          </p>
        </div>
        <div>
          <button className="btn" onClick={() => navigate(`/applications/${id}/edit`)}>
            Edit Application
          </button>
        </div>
      </div>

      <div className="grid grid-2" style={{ marginBottom: 32 }}>
        <div className="card">
          <h3 style={{ marginBottom: 20, fontSize: 18 }}>Application Details</h3>
          <div className="stack-vertical" style={{ gap: 16 }}>
            <div>
              <label style={{ marginBottom: 4 }}>Status</label>
              <div className="status-pill" style={{ display: 'inline-block' }}>
                {application.status}
              </div>
            </div>
            <div>
              <label style={{ marginBottom: 4 }}>Source</label>
              <div style={{ fontSize: 16, fontWeight: 600, color: 'var(--text-primary)' }}>
                {application.source || 'Not specified'}
              </div>
            </div>
            <div>
              <label style={{ marginBottom: 4 }}>Date Applied</label>
              <div style={{ fontSize: 16, fontWeight: 600, color: 'var(--text-primary)' }}>
                {dayjs(application.dateApplied).format('MMMM D, YYYY')}
              </div>
            </div>
            {application.resumeVersion && (
              <div>
                <label style={{ marginBottom: 4 }}>Resume Version</label>
                <div style={{ fontSize: 16, fontWeight: 600, color: 'var(--primary)' }}>
                  {application.resumeVersion}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="card">
          <h3 style={{ marginBottom: 20, fontSize: 18 }}>Follow-up Information</h3>
          <div className="stack-vertical" style={{ gap: 16 }}>
            {application.followUpDate ? (
              <div>
                <label style={{ marginBottom: 4 }}>Follow-up Date</label>
                <div style={{
                  fontSize: 16,
                  fontWeight: 700,
                  color: 'var(--primary)',
                  padding: '12px 16px',
                  background: 'var(--bg-tertiary)',
                  borderRadius: '10px',
                  border: '2px solid var(--border)'
                }}>
                  {dayjs(application.followUpDate).format('MMMM D, YYYY')}
                </div>
              </div>
            ) : (
              <p className="text-muted">No follow-up date set</p>
            )}
            {application.applicationLink && (
              <div style={{ marginTop: 8 }}>
                <label style={{ marginBottom: 4 }}>Application Link</label>
                <a
                  href={application.applicationLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn ghost"
                  style={{ display: 'inline-block', marginTop: 8 }}
                >
                  View Application
                </a>
              </div>
            )}
          </div>
        </div>
      </div>

      <Notes application={application} onAdd={addNote} />
    </div>
  );
};

export default ApplicationDetailPage;
