import express from 'express';
import auth from '../middleware/auth.js';
import Application from '../models/Application.js';

const router = express.Router();

// List applications (optionally filter by status or source)
router.get('/', auth, async (req, res) => {
  const { status, source } = req.query;
  const query = { user: req.user._id };
  if (status) query.status = status;
  if (source) query.source = source;

  const applications = await Application.find(query).sort({ updatedAt: -1 });
  return res.json(applications);
});

router.get('/followups', auth, async (req, res) => {
  const range = req.query.range === 'today' ? 1 : 7;
  const now = new Date();
  const to = new Date();
  to.setDate(now.getDate() + range);

  const due = await Application.find({
    user: req.user._id,
    followUpDate: { $ne: null, $lte: to }
  }).sort({ followUpDate: 1 });

  return res.json(due);
});

router.get('/:id', auth, async (req, res) => {
  const doc = await Application.findOne({ _id: req.params.id, user: req.user._id });
  if (!doc) return res.status(404).json({ message: 'Application not found' });
  return res.json(doc);
});

router.post('/', auth, async (req, res) => {
  try {
    const payload = { ...req.body, user: req.user._id };
    const created = await Application.create(payload);
    return res.status(201).json(created);
  } catch (err) {
    return res.status(400).json({ message: 'Invalid application data', details: err.message });
  }
});

router.put('/:id', auth, async (req, res) => {
  const updated = await Application.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    req.body,
    { new: true }
  );
  if (!updated) return res.status(404).json({ message: 'Application not found' });
  return res.json(updated);
});

router.patch('/:id/status', auth, async (req, res) => {
  const { status } = req.body;
  const updated = await Application.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    { status },
    { new: true }
  );
  if (!updated) return res.status(404).json({ message: 'Application not found' });
  return res.json(updated);
});

router.delete('/:id', auth, async (req, res) => {
  const deleted = await Application.findOneAndDelete({
    _id: req.params.id,
    user: req.user._id
  });
  if (!deleted) return res.status(404).json({ message: 'Application not found' });
  return res.json({ message: 'Deleted' });
});

// Notes
router.post('/:id/notes', auth, async (req, res) => {
  const { title, body } = req.body;
  const app = await Application.findOne({ _id: req.params.id, user: req.user._id });
  if (!app) return res.status(404).json({ message: 'Application not found' });
  app.notes.push({ title, body });
  await app.save();
  return res.status(201).json(app);
});

router.put('/:id/notes/:noteId', auth, async (req, res) => {
  const app = await Application.findOne({ _id: req.params.id, user: req.user._id });
  if (!app) return res.status(404).json({ message: 'Application not found' });
  const note = app.notes.id(req.params.noteId);
  if (!note) return res.status(404).json({ message: 'Note not found' });
  note.title = req.body.title ?? note.title;
  note.body = req.body.body ?? note.body;
  await app.save();
  return res.json(app);
});

router.delete('/:id/notes/:noteId', auth, async (req, res) => {
  const app = await Application.findOne({ _id: req.params.id, user: req.user._id });
  if (!app) return res.status(404).json({ message: 'Application not found' });
  const note = app.notes.id(req.params.noteId);
  if (!note) return res.status(404).json({ message: 'Note not found' });
  note.remove();
  await app.save();
  return res.json(app);
});

export default router;

