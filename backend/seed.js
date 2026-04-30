const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Job = require('./models/Job');
require('dotenv').config();

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to placementdb');

  // Hash demo password
  const hashed = await bcrypt.hash('demo123', 10);

  const users = [
    {
      _id: new mongoose.Types.ObjectId('660000000000000000000001'),
      name: 'Roopa Sri',
      email: 'student@demo.com',
      password: hashed,
      role: 'student',
      department: 'Computer Science',
      cgpa: 9.9,
      skills: ['React', 'Python', 'TypeScript', 'Node.js', 'AWS', 'Docker'],
      avatar: '👨‍💻',
      resumeUrl: '',
    },
    {
      _id: new mongoose.Types.ObjectId('660000000000000000000002'),
      name: 'Sarah Johnson',
      email: 'recruiter@demo.com',
      password: hashed,
      role: 'recruiter',
      department: 'HR',
      cgpa: 0,
      skills: [],
      avatar: '👔',
    },
    {
      _id: new mongoose.Types.ObjectId('660000000000000000000003'),
      name: 'Admin User',
      email: 'admin@demo.com',
      password: hashed,
      role: 'admin',
      department: 'Administration',
      cgpa: 0,
      skills: [],
      avatar: '👨‍💼',
    },
  ];

  for (const u of users) {
    await User.findByIdAndUpdate(u._id, u, { upsert: true, new: true });
  }
  console.log('✅ Users seeded (passwords hashed)');

  const existingJobs = await Job.countDocuments();
  if (existingJobs === 0) {
    await Job.insertMany([
      {
        company: 'Google',
        role: 'Frontend Developer Intern',
        location: 'Bangalore',
        type: 'Internship',
        mode: 'Hybrid',
        experience: '0-1 years',
        posted: '2 days ago',
        deadline: 'Apr 30, 2026',
        stipendOrSalary: '₹40,000/month',
        skills: ['React', 'TypeScript', 'JavaScript', 'CSS'],
        description: 'Work on frontend modules, dashboards, and user-facing interfaces.',
        eligibilityCgpa: 7.5,
      },
      {
        company: 'Amazon',
        role: 'SDE I',
        location: 'Hyderabad',
        type: 'Full Time',
        mode: 'Onsite',
        experience: '0-2 years',
        posted: '1 day ago',
        deadline: 'Apr 30, 2026',
        stipendOrSalary: '₹12 LPA',
        skills: ['DSA', 'Java', 'System Design', 'SQL'],
        description: 'Build scalable backend services and internal tools.',
        eligibilityCgpa: 7.0,
      },
      {
        company: 'Microsoft',
        role: 'Software Engineer Intern',
        location: 'Noida',
        type: 'Internship',
        mode: 'Remote',
        experience: 'Fresher',
        posted: '3 days ago',
        deadline: 'May 05, 2026',
        stipendOrSalary: '₹55,000/month',
        skills: ['React', 'Node.js', 'MongoDB', 'Git'],
        description: 'Contribute to full-stack development for internal productivity products.',
        eligibilityCgpa: 7.0,
      },
      {
        company: 'Infosys',
        role: 'Systems Engineer',
        location: 'Chennai',
        type: 'Full Time',
        mode: 'Hybrid',
        experience: 'Fresher',
        posted: 'Today',
        deadline: 'May 10, 2026',
        stipendOrSalary: '₹4.5 LPA',
        skills: ['Java', 'SQL', 'OOP', 'Problem Solving'],
        description: 'Join enterprise delivery teams and build software solutions.',
        eligibilityCgpa: 6.5,
      },
      {
        company: 'Zoho',
        role: 'Web Developer',
        location: 'Chennai',
        type: 'Full Time',
        mode: 'Onsite',
        experience: '0-1 years',
        posted: '4 days ago',
        deadline: 'May 08, 2026',
        stipendOrSalary: '₹7 LPA',
        skills: ['JavaScript', 'React', 'HTML', 'CSS'],
        description: 'Develop web features and improve product usability.',
        eligibilityCgpa: 7.0,
      },
      {
        company: 'TCS',
        role: 'Software Engineer',
        location: 'Chennai',
        type: 'Full Time',
        mode: 'Hybrid',
        experience: 'Fresher',
        posted: 'Today',
        deadline: 'May 15, 2026',
        stipendOrSalary: '₹6 LPA',
        skills: ['Java', 'SQL', 'OOP'],
        description: 'Software development role for enterprise clients.',
        eligibilityCgpa: 7.0,
      },
    ]);
    console.log('✅ Jobs seeded (6 sample jobs)');
  } else {
    console.log(`ℹ️  Skipped jobs — ${existingJobs} already exist`);
  }

  console.log('🎉 Seed complete!');
  process.exit(0);
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});