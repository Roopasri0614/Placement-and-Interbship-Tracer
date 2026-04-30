const express = require('express');
const router = express.Router();
const Application = require('../models/Application');
const authMiddleware = require('../middleware/auth');

// POST /api/applications — apply to a job (authenticated)
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { jobId, company, role, location, type, mode, deadline, stipendOrSalary, skills } = req.body;
    const userEmail = req.user.email;

    // Prevent duplicate applications
    const existing = await Application.findOne({ userEmail, jobId });
    if (existing) return res.status(400).json({ message: 'Already applied to this job' });

    const newApp = new Application({
      userEmail,
      jobId,
      company,
      role,
      location,
      type,
      mode,
      deadline,
      stipendOrSalary,
      skills: skills || [],
      status: 'Applied',
    });

    const saved = await newApp.save();
    res.status(201).json(saved);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/applications — get current user's applications (authenticated)
router.get('/', authMiddleware, async (req, res) => {
  try {
    const apps = await Application.find({ userEmail: req.user.email }).sort({ createdAt: -1 });
    res.json(apps);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/applications/all — recruiter/admin: get all applications
router.get('/all', authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== 'recruiter' && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }
    const apps = await Application.find().sort({ createdAt: -1 });
    res.json(apps);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PATCH /api/applications/:id — update application status (recruiter/admin)
router.patch('/:id', authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== 'recruiter' && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }
    const { status } = req.body;
    const validStatuses = ['Applied', 'Pending', 'Eligible', 'Interview', 'Selected', 'Rejected'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }
    const updated = await Application.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    if (!updated) return res.status(404).json({ message: 'Application not found' });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/applications/stats — admin stats
router.get('/stats', authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== 'admin') return res.status(403).json({ message: 'Access denied' });

    const total = await Application.countDocuments();
    const selected = await Application.countDocuments({ status: 'Selected' });
    const interview = await Application.countDocuments({ status: 'Interview' });
    const rejected = await Application.countDocuments({ status: 'Rejected' });

    const byCompany = await Application.aggregate([
      { $group: { _id: '$company', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 },
    ]);

    res.json({ total, selected, interview, rejected, byCompany });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;