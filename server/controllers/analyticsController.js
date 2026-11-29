// server/controllers/analyticsController.js
const stats = await HazardReport.aggregate([
  { $group: { _id: '$hazardType', count: { $sum: 1 } } },
  { $sort: { count: -1 } }
]);