// ============================================================
//  backend/models/Resume.js  — FIXED VERSION
//  Change: added extractedProfile field to store all
//  auto-extracted resume data (name, batch, projects, etc.)
// ============================================================

const mongoose = require('mongoose');

const resumeSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    fileName: String,
    fileUrl: String,
    extractedSkills: [{ type: String }],

    // ✅ NEW: stores the full extracted profile from the resume
    extractedProfile: {
      name:       { type: String, default: '' },
      email:      { type: String, default: '' },
      phone:      { type: String, default: '' },
      linkedin:   { type: String, default: '' },
      github:     { type: String, default: '' },
      department: { type: String, default: '' },
      cgpa:       { type: Number, default: 0  },
      batch:      { type: String, default: '' },

      projects: [
        {
          title:       String,
          description: String,
          techStack:   [String],
          link:        String,
          startDate:   String,
          endDate:     String,
          impact:      String,
        },
      ],

      certifications: [
        {
          name:         String,
          issuer:       String,
          issueDate:    String,
          expiryDate:   String,
          credentialId: String,
          url:          String,
        },
      ],

      workExperience: [
        {
          company:     String,
          role:        String,
          type:        String,
          startDate:   String,
          endDate:     String,
          current:     Boolean,
          description: String,
          location:    String,
        },
      ],
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Resume', resumeSchema);