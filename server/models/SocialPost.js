const mongoose = require('mongoose');

const socialPostSchema = new mongoose.Schema({
  platform: { type: String, enum: ['X', 'Reddit', 'News'], default: 'X' },
  author: String,
  text: { type: String, required: true },
  detectedHazard: { type: String, required: true },
  sentimentScore: Number,
  sentimentLabel: { type: String, enum: ['Urgent/Negative', 'Neutral', 'Informational'] },
  locationTag: String,
  coordinates: [Number] // [longitude, latitude]
}, { timestamps: true });

module.exports = mongoose.model('SocialPost', socialPostSchema);