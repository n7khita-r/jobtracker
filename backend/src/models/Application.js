import mongoose from 'mongoose';

const noteSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    body: { type: String, required: true }
  },
  { timestamps: true }
);

const applicationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    company: { type: String, required: true },
    role: { type: String, required: true },
    applicationLink: { type: String },
    dateApplied: { type: Date, required: true },
    resumeVersion: { type: String },
    status: {
      type: String,
      enum: ['Applied', 'OA', 'Interview', 'Offer', 'Rejected'],
      default: 'Applied'
    },
    source: { type: String, default: 'Other' },
    followUpDate: { type: Date },
    notes: [noteSchema]
  },
  { timestamps: true }
);

const Application = mongoose.model('Application', applicationSchema);

export default Application;

