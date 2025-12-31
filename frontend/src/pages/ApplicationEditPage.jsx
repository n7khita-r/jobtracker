import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../state/AuthContext.jsx';
import ApplicationForm from '../components/ApplicationForm.jsx';

const ApplicationEditPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { authAxios } = useAuth();
  const [application, setApplication] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id !== 'new') {
      fetchApplication();
    } else {
      setLoading(false);
    }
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

  const handleSubmit = async (payload) => {
    try {
      if (id === 'new') {
        await authAxios.post('/api/applications', payload);
      } else {
        await authAxios.put(`/api/applications/${id}`, payload);
      }
      navigate('/applications');
    } catch (err) {
      console.error('Failed to save application', err);
      alert(err.response?.data?.message || 'Failed to save');
    }
  };

  if (loading) return <div className="layout">Loading...</div>;

  return (
    <div className="layout">
      <div className="stack" style={{ justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h1 style={{ margin: 0 }}>{id === 'new' ? 'New Application' : 'Edit Application'}</h1>
        <button className="btn ghost" onClick={() => navigate('/applications')}>
          ← Back
        </button>
      </div>

      <div className="card">
        <ApplicationForm onSubmit={handleSubmit} initial={application} />
      </div>
    </div>
  );
};

export default ApplicationEditPage;

