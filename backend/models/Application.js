const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema(
  {
    userEmail: { type: String, required: true },
    jobId: { type: String, required: true },
    company: { type: String, default: '' },
    role: { type: String, default: '' },
    location: { type: String, default: '' },
    type: { type: String, default: '' },
    mode: { type: String, default: '' },
    deadline: { type: String, default: '' },
    stipendOrSalary: { type: String, default: '' },
    skills: [{ type: String }],
    status: {
      type: String,
      enum: ['Applied', 'Pending', 'Eligible', 'Interview', 'Selected', 'Rejected'],
      default: 'Applied',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Application', applicationSchema);