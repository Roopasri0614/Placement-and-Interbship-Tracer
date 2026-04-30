const mongoose = require('mongoose');

const companySchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    industry: { type: String, default: 'Technology' },
    hiring: { type: Number, default: 0 },
    responseRate: { type: Number, default: 0 },
    satisfaction: { type: Number, default: 0 },
    health: { type: String, enum: ['excellent', 'good', 'poor'], default: 'good' },
    lastVisit: { type: String },
    contactPerson: { type: String },
    contactEmail: { type: String },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Company', companySchema);
