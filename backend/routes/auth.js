const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
 
const router = express.Router();
 
// REGISTER
router.post('/register', async (req, res) => {
  try {
    const { email, password, role } = req.body;
    if (!email || !password || !role)
      return res.status(400).json({ error: 'All fields are required' });
 
    const existing = await User.findOne({ email });
    if (existing)
      return res.status(400).json({ error: 'Email already registered' });
 
    const hashed = await bcrypt.hash(password, 10);
    await new User({ email, password: hashed, role }).save();
    res.json({ message: 'User created successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
 
// LOGIN
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ error: 'User not found' });
 
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ error: 'Invalid credentials' });
 
    const token = jwt.sign(
      { id: user._id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );
 
    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        email: user.email,
        role: user.role,
        name: user.name || '',
        avatar: user.avatar || '👤',
        department: user.department || '',
        cgpa: user.cgpa || 0,
        skills: user.skills || [],
        resumeUrl: user.resumeUrl || '',
        phone: user.phone || '',
        linkedin: user.linkedin || '',
        github: user.github || '',
        batch: user.batch || '',
        about: user.about || '',
      },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
 
// FORGOT PASSWORD
router.post('/forgot-password', async (req, res) => {
  try {
    const { email, newPassword } = req.body;
    if (!email || !newPassword)
      return res.status(400).json({ error: 'Email and new password are required' });
 
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ error: 'No account found with this email' });
 
    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();
    res.json({ message: 'Password reset successful' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
 
module.exports = router;