const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const { seedSocialPosts } = require('./services/socialAnalyzer');

const app = express();
app.use(cors());
app.use(express.json());

connectDB().then(() => seedSocialPosts());

app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/reports', require('./routes/reportRoutes'));
app.use('/api/social', require('./routes/socialRoutes'));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));



// After run server.js then run on terminal 

// cd /Users/ayushmishra/ocean-hazard-platform/client

// npm run dev