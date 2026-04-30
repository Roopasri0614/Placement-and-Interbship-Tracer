const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
 
dotenv.config();
 
const app = express();
 
app.use(cors());
app.use(express.json());
 
// Serve uploaded resume files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
 
// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/jobs', require('./routes/jobs'));
app.use('/api/applications', require('./routes/applications'));
app.use('/api/profile', require('./routes/profile'));
app.use('/api/resume', require('./routes/resume'));
app.use('/api/companies', require('./routes/companies'));
app.use('/api/interviews', require('./routes/interviews'));
app.use('/api/settings', require('./routes/settings'));
app.use('/api/users', require('./routes/users'));
 
app.use('/api/debug', require('./routes/debug'));

app.get('/', (req, res) => {
  res.json({
    message: 'Placement Tracker Backend ✅',
    endpoints: [
      'GET  /api/debug          → health check (DB status, counts)',
      'POST /api/auth/login     → login',
      'POST /api/auth/register  → register',
      'GET  /api/jobs           → all jobs (public)',
      'POST /api/applications   → apply to job (auth)',
      'GET  /api/applications   → your applications (auth)',
      'GET  /api/profile        → your profile (auth)',
      'PUT  /api/profile        → update profile (auth)',
      'POST /api/resume         → upload resume (auth)',
      'GET  /api/resume         → your resume (auth)',
    ],
  });
});
 
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log('✅ MongoDB connected to placementdb');
    app.listen(process.env.PORT || 5001, () => {
      console.log(`🚀 Server running on port ${process.env.PORT || 5001}`);
    });
  })
  .catch((err) => {
    console.error('❌ MongoDB connection error:', err);
  });
 