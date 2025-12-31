import express from 'express';
import auth from '../middleware/auth.js';
import Application from '../models/Application.js';

const router = express.Router();

router.get('/', auth, async (req, res) => {
  const userId = req.user._id;

  const [countsByStatus, countsBySource, totals, timeline] = await Promise.all([
    Application.aggregate([
      { $match: { user: userId } },
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]),
    Application.aggregate([
      { $match: { user: userId } },
      { $group: { _id: '$source', count: { $sum: 1 } } }
    ]),
    Application.aggregate([
      { $match: { user: userId } },
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          interviews: {
            $sum: { $cond: [{ $eq: ['$status', 'Interview'] }, 1, 0] }
          },
          rejections: {
            $sum: { $cond: [{ $eq: ['$status', 'Rejected'] }, 1, 0] }
          }
        }
      }
    ]),
    Application.aggregate([
      { $match: { user: userId } },
      {
        $group: {
          _id: {
            year: { $year: '$dateApplied' },
            month: { $month: '$dateApplied' }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ])
  ]);

  const totalsRow = totals[0] || { total: 0, interviews: 0, rejections: 0 };

  res.json({
    total: totalsRow.total,
    interviews: totalsRow.interviews,
    rejections: totalsRow.rejections,
    byStatus: countsByStatus,
    bySource: countsBySource,
    timeline: timeline
  });
});

export default router;

