const mongoose = require('mongoose');

/**
 * Job Schema
 * Stores job listings fetched from external APIs
 */
const jobSchema = new mongoose.Schema(
  {
    jobId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
    },
    company: {
      type: String,
      required: true,
    },
    location: {
      type: String,
      default: '',
    },
    url: {
      type: String,
      required: true,
    },
    source: {
      type: String,
      required: true,
      default: 'external-api',
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Job', jobSchema);
