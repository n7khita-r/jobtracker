import React, { useState, useEffect } from 'react';
import dayjs from 'dayjs';
import { useAuth } from '../state/AuthContext.jsx';

const statuses = ['Applied', 'OA', 'Interview', 'Offer', 'Rejected'];

const ApplicationForm = ({ onSubmit, initial }) => {
  const { authAxios } = useAuth();
  const [resumes, setResumes] = useState([]);
  const [form, setForm] = useState(
    initial || {
      company: '',
      role: '',
      applicationLink: '',
      dateApplied: dayjs().format('YYYY-MM-DD'),
      resumeVersion: '',
      status: 'Applied',
      source: 'LinkedIn',
      followUpDate: ''
    }
  );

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

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(form);
  };

  return (
    <form className="grid grid-3" onSubmit={handleSubmit}>
      <div>
        <label>Company</label>
        <input name="company" value={form.company} onChange={handleChange} required />
      </div>
      <div>
        <label>Role</label>
        <input name="role" value={form.role} onChange={handleChange} required />
      </div>
      <div>
        <label>Application link (optional)</label>
        <input
          name="applicationLink"
          value={form.applicationLink}
          onChange={handleChange}
          placeholder="https://"
        />
      </div>
      <div>
        <label>Date applied</label>
        <input
          type="date"
          name="dateApplied"
          value={form.dateApplied}
          onChange={handleChange}
          required
        />
      </div>
      <div>
        <label>Resume version</label>
        {resumes.length > 0 ? (
          <select name="resumeVersion" value={form.resumeVersion} onChange={handleChange}>
            <option value="">None</option>
            {resumes.map((r) => (
              <option key={r._id} value={r.version}>
                {r.version}
              </option>
            ))}
          </select>
        ) : (
          <input
            name="resumeVersion"
            value={form.resumeVersion}
            onChange={handleChange}
            placeholder="v3.pdf (or upload resumes first)"
          />
        )}
      </div>
      <div>
        <label>Status</label>
        <select name="status" value={form.status} onChange={handleChange}>
          {statuses.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </div>
      <div>
        <label>Source</label>
        <input name="source" value={form.source} onChange={handleChange} />
      </div>
      <div>
        <label>Follow-up date (optional)</label>
        <input
          type="date"
          name="followUpDate"
          value={form.followUpDate}
          onChange={handleChange}
        />
      </div>
      <div style={{ alignSelf: 'end' }}>
        <button className="btn" type="submit">
          {initial ? 'Update' : 'Add application'}
        </button>
      </div>
    </form>
  );
};

export default ApplicationForm;

