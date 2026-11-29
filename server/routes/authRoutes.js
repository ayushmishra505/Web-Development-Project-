const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { protect, officialOnly } = require('../middleware/auth');

const router = express.Router();

// Temporary in-memory OTP store: { email: { code, expiresAt } }
const otpStore = new Map();

// Step 1: Send 4-digit OTP
router.post('/send-otp', async (req, res) => {
  try {
    const { email } = req.body;
    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(400).json({ message: 'Email is already registered.' });
    }

    const code = Math.floor(1000 + Math.random() * 9000).toString();
    otpStore.set(email, { code, expiresAt: Date.now() + 5 * 60 * 1000 });

    console.log(`\n🔐 OTP for ${email}: ${code}\n`);
    res.json({ message: 'OTP sent successfully', demoOtp: code });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Step 2: Verify OTP & Create Account
router.post('/verify-register', async (req, res) => {
  try {
    const { name, email, password, role, otp } = req.body;
    const record = otpStore.get(email);

    if (!record || record.code !== otp || Date.now() > record.expiresAt) {
      return res.status(400).json({ message: 'Invalid or expired 4-digit OTP.' });
    }

    otpStore.delete(email);
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role: role || 'citizen'
    });

    const token = jwt.sign(
      { id: user._id, role: user.role, name: user.name },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(201).json({
      token,
      user: { id: user._id, name: user.name, role: user.role }
    });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Login Route
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }
    const token = jwt.sign(
      { id: user._id, role: user.role, name: user.name },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );
    res.json({ token, user: { id: user._id, name: user.name, role: user.role } });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Admin-only: Get all registered users
router.get('/users', protect, officialOnly, async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;