import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

const apiClient = axios.create({
  baseURL: API_URL,
  timeout: 10000,
});

/**
 * Fetch import history with pagination
 */
export const fetchImportHistory = async (page: number = 1, limit: number = 10) => {
  try {
    const response = await apiClient.get('/api/import/history', {
      params: { page, limit },
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching import history:', error);
    throw error;
  }
};

/**
 * Manually trigger job import
 */
export const triggerImport = async () => {
  try {
    const response = await apiClient.post('/api/import/run');
    return response.data;
  } catch (error) {
    console.error('Error triggering import:', error);
    throw error;
  }
};

export default apiClient;
