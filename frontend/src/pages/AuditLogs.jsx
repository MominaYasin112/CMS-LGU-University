import { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import { api } from '../api/client';

export default function AuditLogs() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    setLoading(true);
    api.get(`/api/audit-logs?page=${page}`)
      .then((data) => {
        setLogs(data.logs);
        setTotalPages(data.totalPages);
      })
      .finally(() => setLoading(false));
  }, [page]);

  return (
    <Layout>
      <h1 className="text-2xl font-bold text-slate-900 mb-6">Audit Logs</h1>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        {loading ? (
          <div className="text-center py-12 text-slate-500">Loading...</div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="text-left px-6 py-3 font-medium text-slate-600">Timestamp</th>
                    <th className="text-left px-6 py-3 font-medium text-slate-600">User</th>
                    <th className="text-left px-6 py-3 font-medium text-slate-600">Action</th>
                    <th className="text-left px-6 py-3 font-medium text-slate-600">Details</th>
                    <th className="text-left px-6 py-3 font-medium text-slate-600">IP</th>
                  </tr>
                </thead>
                <tbody>
                  {logs.map((log) => (
                    <tr key={log.id} className="border-t border-slate-100 hover:bg-slate-50">
                      <td className="px-6 py-3 text-slate-600 whitespace-nowrap">
                        {new Date(log.createdAt).toLocaleString()}
                      </td>
                      <td className="px-6 py-3">
                        {log.user ? (
                          <span>{log.user.name} <span className="text-slate-400">({log.user.role})</span></span>
                        ) : '—'}
                      </td>
                      <td className="px-6 py-3 font-medium">{log.action}</td>
                      <td className="px-6 py-3 text-slate-600 max-w-xs truncate">{log.details || '—'}</td>
                      <td className="px-6 py-3 text-slate-500">{log.ipAddress || '—'}</td>
                    </tr>
                  ))}
                  {logs.length === 0 && (
                    <tr><td colSpan={5} className="px-6 py-8 text-center text-slate-500">No audit logs yet.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
            {totalPages > 1 && (
              <div className="flex justify-center gap-2 py-4 border-t border-slate-200">
                <button
                  disabled={page <= 1}
                  onClick={() => setPage(page - 1)}
                  className="px-3 py-1 border rounded text-sm disabled:opacity-50"
                >
                  Previous
                </button>
                <span className="px-3 py-1 text-sm text-slate-600">Page {page} of {totalPages}</span>
                <button
                  disabled={page >= totalPages}
                  onClick={() => setPage(page + 1)}
                  className="px-3 py-1 border rounded text-sm disabled:opacity-50"
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </Layout>
  );
}
