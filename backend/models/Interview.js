const mongoose = require('mongoose');

const interviewSchema = new mongoose.Schema(
  {
    recruiterEmail: { type: String, required: true },
    studentEmail: { type: String, required: true },
    jobId: { type: mongoose.Schema.Types.ObjectId, ref: 'Job' },
    scheduledDate: { type: Date, required: true },
    status: { type: String, enum: ['Scheduled', 'Completed', 'Cancelled'], default: 'Scheduled' },
    meetingLink: { type: String },
    notes: { type: String }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Interview', interviewSchema);
