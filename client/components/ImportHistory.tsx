'use client';

import { useState, useEffect } from 'react';
import { fetchImportHistory, triggerImport } from '@/lib/api';

interface ImportLog {
  _id: string;
  fileName: string;
  total: number;
  new: number;
  updated: number;
  failed: number;
  status: 'success' | 'partial' | 'failed';
  createdAt: string;
}

interface PaginationData {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

export default function ImportHistory() {
  const [logs, setLogs] = useState<ImportLog[]>([]);
  const [pagination, setPagination] = useState<PaginationData>({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0,
  });
  const [loading, setLoading] = useState(true);
  const [importing, setImporting] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Fetch import history
  const loadHistory = async (page: number = 1) => {
    try {
      setLoading(true);
      const response = await fetchImportHistory(page, 10);
      setLogs(response.data.logs);
      setPagination(response.data.pagination);
      setMessage(null);
    } catch (error) {
      setMessage({
        type: 'error',
        text: 'Failed to load import history',
      });
    } finally {
      setLoading(false);
    }
  };

  // Trigger manual import
  const handleManualImport = async () => {
    try {
      setImporting(true);
      await triggerImport();
      setMessage({
        type: 'success',
        text: 'Import triggered successfully',
      });
      // Reload history after a short delay
      setTimeout(() => loadHistory(1), 1000);
    } catch (error) {
      setMessage({
        type: 'error',
        text: 'Failed to trigger import',
      });
    } finally {
      setImporting(false);
    }
  };

  // Load history on mount
  useEffect(() => {
    loadHistory();
  }, []);

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case 'success':
        return 'status-success';
      case 'partial':
        return 'status-partial';
      case 'failed':
        return 'status-failed';
      default:
        return '';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  return (
    <div className="container">
      <div className="header">
        <h1>📊 Import History</h1>
        <button
          className="button button-primary"
          onClick={handleManualImport}
          disabled={importing}
        >
          {importing ? 'Importing...' : 'Trigger Import'}
        </button>
      </div>

      {message && (
        <div className={message.type === 'success' ? 'success' : 'error'}>
          {message.text}
        </div>
      )}

      {loading ? (
        <div className="loading">Loading import history...</div>
      ) : logs.length === 0 ? (
        <div className="empty-state">
          <p>No import history yet</p>
          <p>Click "Trigger Import" to start importing jobs</p>
        </div>
      ) : (
        <>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>File Name (API URL)</th>
                  <th>Total</th>
                  <th>New</th>
                  <th>Updated</th>
                  <th>Failed</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log) => (
                  <tr key={log._id}>
                    <td>
                      <code style={{ fontSize: '12px', color: '#666' }}>
                        {log.fileName}
                      </code>
                    </td>
                    <td>{log.total}</td>
                    <td style={{ color: '#28a745', fontWeight: 500 }}>{log.new}</td>
                    <td style={{ color: '#ffc107', fontWeight: 500 }}>{log.updated}</td>
                    <td style={{ color: '#dc3545', fontWeight: 500 }}>{log.failed}</td>
                    <td>
                      <span className={`status-badge ${getStatusBadgeClass(log.status)}`}>
                        {log.status}
                      </span>
                    </td>
                    <td>{formatDate(log.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {pagination.pages > 1 && (
            <div className="pagination">
              <button
                onClick={() => loadHistory(pagination.page - 1)}
                disabled={pagination.page === 1}
              >
                ← Previous
              </button>

              {Array.from({ length: pagination.pages }, (_, i) => i + 1).map((page) => (
                <button
                  key={page}
                  onClick={() => loadHistory(page)}
                  className={pagination.page === page ? 'active' : ''}
                >
                  {page}
                </button>
              ))}

              <button
                onClick={() => loadHistory(pagination.page + 1)}
                disabled={pagination.page === pagination.pages}
              >
                Next →
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
