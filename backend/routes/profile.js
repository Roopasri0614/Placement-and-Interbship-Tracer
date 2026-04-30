const express = require('express');
const router = express.Router();
const User = require('../models/User');
const authMiddleware = require('../middleware/auth');

const ALLOWED_FIELDS = [
  'name','avatar','registrationNumber','phone','alternateEmail','dateOfBirth',
  'gender','address','linkedin','github','portfolio','twitter','about',
  'cgpa','department','batch','section','semester',
  'tenthPercent','twelfthPercent','backlogs','activeBacklogs',
  'resumeUrl','skills','languages',
  'workExperience','projects','certifications','awards','competitions',
  'testScores','publications','patents','conferencesWorkshops','scholarships',
  'volunteering','extraCurricular','writeUps','careerBreaks',
  'preferences','tags','pointOfContact',
];

// GET /api/profile
router.get('/', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/profile  — full or partial update
router.put('/', authMiddleware, async (req, res) => {
  try {
    const updates = {};
    ALLOWED_FIELDS.forEach((field) => {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    });

    const updated = await User.findByIdAndUpdate(
      req.user.id,
      { $set: updates },
      { new: true, runValidators: true }
    ).select('-password');

    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;