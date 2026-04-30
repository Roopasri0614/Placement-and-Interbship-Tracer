const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema(
  {
    company: { type: String, required: true },
    role: { type: String, required: true },
    location: { type: String, required: true },
    type: { type: String, enum: ['Internship', 'Full Time'], required: true },
    mode: { type: String, enum: ['Remote', 'Hybrid', 'Onsite'], required: true },
    experience: { type: String, default: 'Fresher' },
    posted: { type: String, default: 'Today' },
    deadline: { type: String, required: true },
    stipendOrSalary: { type: String, required: true },
    skills: [{ type: String }],
    description: { type: String, required: true },
    requirements: { type: String, required: true },
    eligibilityCgpa: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Job', jobSchema);