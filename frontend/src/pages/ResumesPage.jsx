import React, { useEffect, useState } from 'react';
import { useAuth } from '../state/AuthContext.jsx';
import dayjs from 'dayjs';

const ResumesPage = () => {
  const { authAxios } = useAuth();
  const [resumes, setResumes] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [form, setForm] = useState({ version: '', file: null });

  useEffect(() => {
    fetchResumes();
  }, []);

  const fetchResumes = async () => {
    try {
      const res = await authAxios.get('/api/resumes');
      setResumes(res.data);
    } catch (err) {
      console.error('Failed to fetch resumes', err);
    }
  };

  const handleFileChange = (e) => {
    setForm({ ...form, file: e.target.files[0] });
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!form.file || !form.version) {
      alert('Please select a file and enter a version name');
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('resume', form.file);
      formData.append('version', form.version);

      await authAxios.post('/api/resumes/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      setForm({ version: '', file: null });
      document.getElementById('file-input').value = '';
      await fetchResumes();
    } catch (err) {
      console.error('Failed to upload resume', err);
      alert(err.response?.data?.message || 'Failed to upload resume');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this resume version?')) return;
    try {
      await authAxios.delete(`/api/resumes/${id}`);
      await fetchResumes();
    } catch (err) {
      console.error('Failed to delete resume', err);
      alert('Failed to delete resume');
    }
  };

  const handleView = async (id) => {
    try {
      const token = localStorage.getItem('jwt');
      const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:4000';
      const response = await fetch(`${baseUrl}/api/resumes/${id}/file`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!response.ok) throw new Error('Failed to fetch file');
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      window.open(url, '_blank');
      setTimeout(() => window.URL.revokeObjectURL(url), 100);
    } catch (err) {
      console.error('Failed to view resume', err);
      alert('Failed to view resume file');
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  return (
    <div className="layout">
      <div className="section-header" style={{ marginBottom: 32 }}>
        <div>
          <h1>Resume Management</h1>
          <p className="text-muted" style={{ fontSize: 16, marginTop: 8 }}>
            Manage multiple resume versions for different job applications
          </p>
        </div>
      </div>

      <div className="section">
        <div className="card" style={{ padding: 32 }}>
          <h2 style={{ marginBottom: 24, fontSize: 20 }}>Upload New Resume</h2>
          <form onSubmit={handleUpload} className="grid grid-3">
            <div>
              <label>Version Name</label>
              <input
                type="text"
                value={form.version}
                onChange={(e) => setForm({ ...form, version: e.target.value })}
                placeholder="e.g., Tech Resume, Marketing v2"
                required
              />
            </div>
            <div>
              <label>File (PDF or Image)</label>
              <input
                id="file-input"
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={handleFileChange}
                required
                style={{ padding: '10px' }}
              />
            </div>
            <div style={{ alignSelf: 'end' }}>
              <button className="btn" type="submit" disabled={uploading} style={{ width: '100%' }}>
                {uploading ? 'Uploading...' : 'Upload Resume'}
              </button>
            </div>
          </form>
        </div>
      </div>

      <div className="section">
        <h2 style={{ marginBottom: 24, fontSize: 20 }}>Your Resume Versions</h2>
        {resumes.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: 64 }}>
            <h3 style={{ marginBottom: 16 }}>No resumes yet</h3>
            <p className="text-muted" style={{ fontSize: 16 }}>
              Upload your first resume to get started
            </p>
          </div>
        ) : (
          <div className="card">
            <div style={{ overflowX: 'auto' }}>
              <table>
                <thead>
                  <tr>
                    <th>Version</th>
                    <th>Filename</th>
                    <th>Size</th>
                    <th>Uploaded</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {resumes.map((resume) => (
                    <tr key={resume._id}>
                      <td>
                        <span style={{
                          fontWeight: 800,
                          color: 'var(--primary)',
                          fontSize: 15
                        }}>
                          {resume.version}
                        </span>
                      </td>
                      <td>{resume.originalName}</td>
                      <td>{formatFileSize(resume.size)}</td>
                      <td>{dayjs(resume.createdAt).format('MMM D, YYYY')}</td>
                      <td>
                        <div className="stack" style={{ gap: 8 }}>
                          <button
                            className="btn ghost"
                            style={{ padding: '6px 12px', fontSize: '12px' }}
                            onClick={() => handleView(resume._id)}
                          >
                            View
                          </button>
                          <button
                            className="btn ghost"
                            style={{ padding: '6px 12px', fontSize: '12px' }}
                            onClick={() => handleDelete(resume._id)}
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
      </div>
    </div>
  );
};

export default ResumesPage;
