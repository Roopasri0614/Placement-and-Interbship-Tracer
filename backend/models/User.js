const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    // ── Core ──────────────────────────────────────────────────────────────
    name: { type: String, default: '' },
    email: { type: String, unique: true },
    password: String,
    role: { type: String, default: 'student' },
    avatar: { type: String, default: '👤' },
    registrationNumber: { type: String, default: '' },
    phone: { type: String, default: '' },
    alternateEmail: { type: String, default: '' },
    dateOfBirth: { type: String, default: '' },
    gender: { type: String, default: '' },
    address: { type: String, default: '' },
    linkedin: { type: String, default: '' },
    github: { type: String, default: '' },
    portfolio: { type: String, default: '' },
    twitter: { type: String, default: '' },
    about: { type: String, default: '' },

    // ── Academics ─────────────────────────────────────────────────────────
    cgpa: { type: Number, default: 0 },
    department: { type: String, default: '' },
    batch: { type: String, default: '' },
    section: { type: String, default: '' },
    semester: { type: String, default: '' },
    tenthPercent: { type: Number, default: 0 },
    twelfthPercent: { type: Number, default: 0 },
    backlogs: { type: Number, default: 0 },
    activeBacklogs: { type: Number, default: 0 },

    // ── Resume ────────────────────────────────────────────────────────────
    resumeUrl: { type: String, default: '' },

    // ── Skills, Languages ─────────────────────────────────────────────────
    skills: [{ type: String }],
    languages: [
      {
        name: { type: String },
        proficiency: { type: String }, // Beginner / Intermediate / Fluent / Native
      },
    ],

    // ── Work Experience ───────────────────────────────────────────────────
    workExperience: [
      {
        company: String,
        role: String,
        type: String, // Internship / Full Time / Part Time / Freelance
        startDate: String,
        endDate: String,
        current: { type: Boolean, default: false },
        description: String,
        location: String,
      },
    ],

    // ── Projects ──────────────────────────────────────────────────────────
    projects: [
      {
        title: String,
        description: String,
        techStack: [String],
        link: String,
        startDate: String,
        endDate: String,
        impact: String,
      },
    ],

    // ── Certifications ────────────────────────────────────────────────────
    certifications: [
      {
        name: String,
        issuer: String,
        issueDate: String,
        expiryDate: String,
        credentialId: String,
        url: String,
      },
    ],

    // ── Awards ────────────────────────────────────────────────────────────
    awards: [
      {
        title: String,
        issuer: String,
        date: String,
        description: String,
      },
    ],

    // ── Competitions ──────────────────────────────────────────────────────
    competitions: [
      {
        name: String,
        organizer: String,
        position: String,
        date: String,
        description: String,
      },
    ],

    // ── Test Scores ───────────────────────────────────────────────────────
    testScores: [
      {
        exam: String, // GRE / TOEFL / IELTS / GATE / CAT / etc.
        score: String,
        maxScore: String,
        date: String,
      },
    ],

    // ── Publications ──────────────────────────────────────────────────────
    publications: [
      {
        title: String,
        journal: String,
        date: String,
        doi: String,
        url: String,
        description: String,
      },
    ],

    // ── Patents ───────────────────────────────────────────────────────────
    patents: [
      {
        title: String,
        patentNumber: String,
        date: String,
        description: String,
        status: String, // Filed / Published / Granted
      },
    ],

    // ── Conferences & Workshops ───────────────────────────────────────────
    conferencesWorkshops: [
      {
        name: String,
        role: String, // Attendee / Speaker / Organizer
        date: String,
        description: String,
        location: String,
      },
    ],

    // ── Scholarships ──────────────────────────────────────────────────────
    scholarships: [
      {
        name: String,
        issuer: String,
        amount: String,
        date: String,
        description: String,
      },
    ],

    // ── Volunteering ──────────────────────────────────────────────────────
    volunteering: [
      {
        organization: String,
        role: String,
        startDate: String,
        endDate: String,
        description: String,
      },
    ],

    // ── Extra Curricular ──────────────────────────────────────────────────
    extraCurricular: [
      {
        activity: String,
        role: String,
        duration: String,
        description: String,
      },
    ],

    // ── Write Ups ─────────────────────────────────────────────────────────
    writeUps: [
      {
        title: String,
        platform: String,
        url: String,
        date: String,
        description: String,
      },
    ],

    // ── Career Breaks ─────────────────────────────────────────────────────
    careerBreaks: [
      {
        reason: String,
        startDate: String,
        endDate: String,
        description: String,
      },
    ],

    // ── Preferences ───────────────────────────────────────────────────────
    preferences: {
      preferredRoles: [String],
      preferredLocations: [String],
      jobType: [String], // Internship / Full Time
      workMode: [String], // Remote / Hybrid / Onsite
      expectedSalary: { type: String, default: '' },
      noticePeriod: { type: String, default: '' },
      willingToRelocate: { type: Boolean, default: true },
    },

    // ── Points / Gamification ─────────────────────────────────────────────
    points: { type: Number, default: 0 },

    // ── Tags (admin-assigned) ─────────────────────────────────────────────
    tags: [String],

    // ── Point of Contact ──────────────────────────────────────────────────
    pointOfContact: {
      name: { type: String, default: '' },
      email: { type: String, default: '' },
      phone: { type: String, default: '' },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);