import React, { useState } from 'react';

const Notes = ({ application, onAdd }) => {
  const [note, setNote] = useState({ title: '', body: '' });

  const submit = (e) => {
    e.preventDefault();
    if (!note.title || !note.body) return;
    onAdd(note);
    setNote({ title: '', body: '' });
  };

  return (
    <div className="card">
      <strong>Notes</strong>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 8 }}>
        {application?.notes?.map((n) => (
          <div
            key={n._id}
            style={{ border: '1px solid var(--border)', borderRadius: 8, padding: 8, background: 'var(--bg-primary)' }}
          >
            <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{n.title}</div>
            <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{n.body}</div>
          </div>
        ))}
        {!application?.notes?.length && (
          <div style={{ color: 'var(--text-secondary)', fontSize: 13 }}>No notes yet</div>
        )}
      </div>
      <form onSubmit={submit} style={{ marginTop: 12 }} className="grid grid-3">
        <div>
          <label>Title</label>
          <input
            value={note.title}
            onChange={(e) => setNote({ ...note, title: e.target.value })}
            placeholder="Prep / feedback"
          />
        </div>
        <div>
          <label>Body</label>
          <input
            value={note.body}
            onChange={(e) => setNote({ ...note, body: e.target.value })}
            placeholder="Add key points"
          />
        </div>
        <div style={{ alignSelf: 'end' }}>
          <button className="btn" type="submit">
            Add note
          </button>
        </div>
      </form>
    </div>
  );
};

export default Notes;

