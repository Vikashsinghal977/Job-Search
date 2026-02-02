/**
 * Test data generator for development and testing
 * Use this to populate sample jobs in MongoDB
 */

const Job = require('../models/Job');

const SAMPLE_JOBS = [
  {
    jobId: 'job-001',
    title: 'Senior Frontend Developer',
    company: 'Tech Corp',
    location: 'San Francisco, CA',
    url: 'https://example.com/jobs/001',
    source: 'test-api',
  },
  {
    jobId: 'job-002',
    title: 'Backend Engineer',
    company: 'Cloud Systems',
    location: 'New York, NY',
    url: 'https://example.com/jobs/002',
    source: 'test-api',
  },
  {
    jobId: 'job-003',
    title: 'Full Stack Developer',
    company: 'StartUp Inc',
    location: 'Remote',
    url: 'https://example.com/jobs/003',
    source: 'test-api',
  },
  {
    jobId: 'job-004',
    title: 'DevOps Engineer',
    company: 'Infrastructure Co',
    location: 'Austin, TX',
    url: 'https://example.com/jobs/004',
    source: 'test-api',
  },
  {
    jobId: 'job-005',
    title: 'Data Scientist',
    company: 'AI Labs',
    location: 'Boston, MA',
    url: 'https://example.com/jobs/005',
    source: 'test-api',
  },
];

/**
 * Seed test jobs into database
 */
const seedTestJobs = async () => {
  try {
    console.log('🌱 Seeding test jobs...');
    
    for (const jobData of SAMPLE_JOBS) {
      await Job.findOneAndUpdate(
        { jobId: jobData.jobId },
        jobData,
        { upsert: true, new: true }
      );
    }
    
    console.log(`✓ Successfully seeded ${SAMPLE_JOBS.length} test jobs`);
  } catch (error) {
    console.error('✗ Error seeding test jobs:', error.message);
  }
};

/**
 * Clear all jobs from database
 */
const clearJobs = async () => {
  try {
    console.log('🗑️  Clearing all jobs...');
    const result = await Job.deleteMany({});
    console.log(`✓ Deleted ${result.deletedCount} jobs`);
  } catch (error) {
    console.error('✗ Error clearing jobs:', error.message);
  }
};

module.exports = {
  seedTestJobs,
  clearJobs,
  SAMPLE_JOBS,
};
