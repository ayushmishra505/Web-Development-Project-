const Sentiment = require('sentiment');
const SocialPost = require('../models/SocialPost');

const sentiment = new Sentiment();

const HAZARD_KEYWORDS = {
  'Storm Surge': ['storm surge', 'high waves', 'cyclone', 'swell'],
  'Rip Current': ['rip current', 'undertow', 'strong pull'],
  'Oil Spill': ['oil spill', 'oil slick', 'tar balls', 'fuel leak'],
  'Coastal Flooding': ['flooding', 'waterlogged', 'high tide', 'inundated'],
  'Marine Debris': ['debris', 'plastic washup', 'wreckage'],
  'Tsunami Warning': ['tsunami', 'receding water', 'sea tremor']
};

function classifyHazard(text) {
  const lower = text.toLowerCase();
  for (const [hazard, keywords] of Object.entries(HAZARD_KEYWORDS)) {
    if (keywords.some((kw) => lower.includes(kw))) return hazard;
  }
  return 'Coastal Flooding';
}

function analyzeText(text) {
  const result = sentiment.analyze(text);
  const label = result.score < -1 ? 'Urgent/Negative' : result.score === 0 ? 'Neutral' : 'Informational';
  return {
    detectedHazard: classifyHazard(text),
    sentimentScore: result.score,
    sentimentLabel: label
  };
}

// Seed initial social posts if collection is empty
async function seedSocialPosts() {
  const count = await SocialPost.countDocuments();
  if (count > 0) return;

  const samplePosts = [
    { platform: 'X', author: '@coastal_watch', text: 'Massive storm surge hitting Marina Beach! Waves crossing the promenade, stay away!', locationTag: 'Chennai', coordinates: [80.2824, 13.0500] },
    { platform: 'Reddit', author: 'u/mumbai_mariner', text: 'Heavy oil slick spotted near Juhu coast this morning. Terrible smell and tar balls on sand.', locationTag: 'Mumbai', coordinates: [72.8265, 19.0988] },
    { platform: 'X', author: '@kerala_alerts', text: 'Dangerous rip current warnings issued at Kovalam. Lifeguards pulling swimmers back.', locationTag: 'Kovalam', coordinates: [76.9784, 8.4004] },
    { platform: 'News', author: 'CoastalDesk', text: 'High tide coastal flooding reported in low-lying areas of Puri.', locationTag: 'Puri', coordinates: [85.8312, 19.8135] }
  ];

  const analyzed = samplePosts.map((post) => ({ ...post, ...analyzeText(post.text) }));
  await SocialPost.insertMany(analyzed);
  console.log('Seeded analyzed social media posts');
}

module.exports = { analyzeText, seedSocialPosts };