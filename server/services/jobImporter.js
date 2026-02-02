const axios = require('axios');
const Job = require('../models/Job');
const ImportLog = require('../models/ImportLog');

/**
 * Mock API URLs - Replace with real job APIs
 * These should return JSON arrays of job objects
 */
const API_SOURCES = [
  {
    url: 'https://api.example.com/jobs',
    name: 'Example Jobs API',
  },
  // Add more API sources as needed
];

/**
 * Fetch jobs from external APIs and import them
 * Uses upsert logic to avoid duplicates
 */
const importJobs = async () => {
  console.log('\n📋 Starting job import process...');
  
  const startTime = Date.now();
  let totalStats = {
    total: 0,
    new: 0,
    updated: 0,
    failed: 0,
  };

  for (const source of API_SOURCES) {
    try {
      console.log(`\n🔄 Fetching from: ${source.name}`);
      
      // Fetch jobs from API
      const response = await axios.get(source.url, {
        timeout: 10000,
      });

      const jobs = Array.isArray(response.data) ? response.data : response.data.jobs || [];
      console.log(`✓ Fetched ${jobs.length} jobs from ${source.name}`);

      // Process each job
      let sourceStats = {
        total: jobs.length,
        new: 0,
        updated: 0,
        failed: 0,
      };

      for (const jobData of jobs) {
        try {
          // Validate required fields
          if (!jobData.jobId || !jobData.title || !jobData.company || !jobData.url) {
            sourceStats.failed++;
            continue;
          }

          // Upsert logic: update if exists, create if not
          const result = await Job.findOneAndUpdate(
            { jobId: jobData.jobId },
            {
              title: jobData.title,
              company: jobData.company,
              location: jobData.location || '',
              url: jobData.url,
              source: source.name,
            },
            {
              upsert: true,
              new: true,
            }
          );

          // Track if it was a new job or update
          if (result.isNew || result.__v === 0) {
            sourceStats.new++;
          } else {
            sourceStats.updated++;
          }
        } catch (error) {
          console.error(`✗ Error processing job: ${error.message}`);
          sourceStats.failed++;
        }
      }

      // Save import log for this source
      await ImportLog.create({
        fileName: source.url,
        total: sourceStats.total,
        new: sourceStats.new,
        updated: sourceStats.updated,
        failed: sourceStats.failed,
        status: sourceStats.failed === 0 ? 'success' : 'partial',
      });

      // Accumulate stats
      totalStats.total += sourceStats.total;
      totalStats.new += sourceStats.new;
      totalStats.updated += sourceStats.updated;
      totalStats.failed += sourceStats.failed;

      console.log(`✓ Import complete for ${source.name}:`);
      console.log(`  - New: ${sourceStats.new}, Updated: ${sourceStats.updated}, Failed: ${sourceStats.failed}`);
    } catch (error) {
      console.error(`✗ Error importing from ${source.name}: ${error.message}`);
      
      // Log failed import
      await ImportLog.create({
        fileName: source.url,
        total: 0,
        new: 0,
        updated: 0,
        failed: 0,
        status: 'failed',
        errorMessage: error.message,
      });

      totalStats.failed++;
    }
  }

  const duration = ((Date.now() - startTime) / 1000).toFixed(2);
  console.log(`\n✓ Job import completed in ${duration}s`);
  console.log(`Summary: Total=${totalStats.total}, New=${totalStats.new}, Updated=${totalStats.updated}, Failed=${totalStats.failed}`);

  return totalStats;
};

/**
 * Get import history with pagination
 */
const getImportHistory = async (page = 1, limit = 10) => {
  try {
    const skip = (page - 1) * limit;

    const logs = await ImportLog.find()
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean();

    const total = await ImportLog.countDocuments();

    return {
      logs,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  } catch (error) {
    console.error('Error fetching import history:', error.message);
    throw error;
  }
};

module.exports = {
  importJobs,
  getImportHistory,
};
