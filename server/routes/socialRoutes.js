const express = require('express');
const SocialPost = require('../models/SocialPost');
const { analyzeText } = require('../services/socialAnalyzer');

const router = express.Router();

router.get('/feed', async (req, res) => {
  const posts = await SocialPost.find().sort({ createdAt: -1 });
  res.json(posts);
});

// Ingest & analyze a new social post in real time
router.post('/ingest', async (req, res) => {
  const { platform, author, text, locationTag, lng, lat } = req.body;
  const analysis = analyzeText(text);
  const post = await SocialPost.create({
    platform,
    author,
    text,
    locationTag,
    coordinates: [parseFloat(lng), parseFloat(lat)],
    ...analysis
  });
  res.status(201).json(post);
});

module.exports = router;