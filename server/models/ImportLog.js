const mongoose = require('mongoose');

/**
 * ImportLog Schema
 * Tracks each import operation with statistics
 */
const importLogSchema = new mongoose.Schema(
  {
    fileName: {
      type: String,
      required: true,
      description: 'API URL or source name',
    },
    total: {
      type: Number,
      required: true,
      default: 0,
    },
    new: {
      type: Number,
      required: true,
      default: 0,
    },
    updated: {
      type: Number,
      required: true,
      default: 0,
    },
    failed: {
      type: Number,
      required: true,
      default: 0,
    },
    status: {
      type: String,
      enum: ['success', 'partial', 'failed'],
      default: 'success',
    },
    errorMessage: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('ImportLog', importLogSchema);
