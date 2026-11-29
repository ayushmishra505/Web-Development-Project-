const express = require('express');
const HazardReport = require('../models/HazardReport');
const { protect, officialOnly } = require('../middleware/auth');

const router = express.Router();

// Get all reports (supports ?hazardType=&status=)
router.get('/', async (req, res) => {
  const filter = {};
  if (req.query.hazardType) filter.hazardType = req.query.hazardType;
  if (req.query.status) filter.status = req.query.status;
  const reports = await HazardReport.find(filter)
    .populate('reportedBy', 'name email role')
    .sort({ createdAt: -1 });
  res.json(reports);
});

// Submit a new hazard report
// Submit a new hazard report (Logged-in users only)
router.post('/', protect, async (req, res) => {
  try {
   const { title, category, description, hazardType, severity, lng, lat, imageUrl } = req.body;
const report = await HazardReport.create({
  title: title || `${hazardType} Report`,
  category,
  description,
  hazardType,
  severity,
  imageUrl,
  reportedBy: req.user.id,
  location: { type: 'Point', coordinates: [parseFloat(lng), parseFloat(lat)] }
});
    res.status(201).json(report);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Verify or dismiss a report (Officials only)
router.patch('/:id/status', protect, officialOnly, async (req, res) => {
  const report = await HazardReport.findByIdAndUpdate(
    req.params.id,
    { status: req.body.status },
    { new: true }
  );
  res.json(report);
});

// Analytics summary via MongoDB Aggregation
router.get('/analytics/summary', async (req, res) => {
  const byType = await HazardReport.aggregate([
    { $group: { _id: '$hazardType', count: { $sum: 1 } } },
    { $sort: { count: -1 } }
  ]);
  const bySeverity = await HazardReport.aggregate([
    { $group: { _id: '$severity', count: { $sum: 1 } } }
  ]);
  res.json({ byType, bySeverity });
});

module.exports = router;