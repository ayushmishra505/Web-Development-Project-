const mongoose = require('mongoose');

const hazardReportSchema = new mongoose.Schema({
  title: { type: String, required: true },
  category: { type: String, default: 'Natural Hazard' },
  hazardType: { type: String, required: true },
  severity: { type: String, enum: ['Low', 'Medium', 'High', 'Critical'], default: 'Medium' },
  description: { type: String, required: true },
  location: {
    type: { type: String, enum: ['Point'], default: 'Point' },
    coordinates: { type: [Number], required: true } // [longitude, latitude]
  },
  imageUrl: { type: String, default: '' },
  reportedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  status: {
  type: String,
  enum: ['Pending', 'Verified', 'Rejected', 'False Alarm'],
  default: 'Pending'
}
}, { timestamps: true });

hazardReportSchema.index({ location: '2dsphere' });
module.exports = mongoose.model('HazardReport', hazardReportSchema);