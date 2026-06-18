import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/Layout';
import { api } from '../api/client';
import { OUTCOMES } from '../constants/statuses';

const OUTCOME_COLORS = {
  INTERESTED: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  NOT_INTERESTED: 'bg-red-100 text-red-800 border-red-200',
  NO_ANSWER: 'bg-amber-100 text-amber-800 border-amber-200',
  CALL_BACK_LATER: 'bg-blue-100 text-blue-800 border-blue-200',
  WRONG_NUMBER: 'bg-slate-100 text-slate-700 border-slate-200',
};

export default function Conversations() {
  const [callLogs, setCallLogs] = useState([]);
  const [stats, setStats] = useState(null);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchData = () => {
    setLoading(true);
    const params = new URLSearchParams({ page: String(page) });
    if (search) params.set('search', search);
    Promise.all([
      api.get(`/api/call-logs?${params}`),
      api.get('/api/call-logs/stats/today'),
    ]).then(([data, todayStats]) => {
      setCallLogs(data.callLogs);
      setTotalPages(data.totalPages);
      setStats(todayStats);
    }).finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchData();
  }, [page]);

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    fetchData();
  };

  return (
    <Layout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-emerald-950">Conversations</h1>
        <p className="text-slate-500 text-sm mt-1">All call logs and conversation notes</p>
      </div>

      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          {[
            { label: 'Calls Today', value: stats.total },
            { label: 'Interested', value: stats.interested },
            { label: 'Not Interested', value: stats.notInterested },
            { label: 'No Answer', value: stats.noAnswer },
          ].map((s) => (
            <div key={s.label} className="bg-white rounded-xl border border-emerald-100 p-4 text-center shadow-sm">
              <p className="text-2xl font-bold text-emerald-800">{s.value}</p>
              <p className="text-xs text-slate-500 mt-1 font-medium">{s.label}</p>
            </div>
          ))}
        </div>
      )}

      <form onSubmit={handleSearch} className="bg-white rounded-xl border border-emerald-100 p-4 mb-6 flex gap-3 shadow-sm">
        <input
          type="text"
          placeholder="Search student, phone, or notes..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 border border-emerald-200 rounded-lg px-4 py-2 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
        />
        <button type="submit" className="bg-emerald-700 text-white px-5 py-2 rounded-lg text-sm font-medium hover:bg-emerald-800">
          Search
        </button>
      </form>

      <div className="space-y-3">
        {loading ? (
          <div className="text-center py-16 text-emerald-600">Loading conversations...</div>
        ) : callLogs.length === 0 ? (
          <div className="bg-white rounded-xl border border-emerald-100 p-12 text-center text-slate-500 shadow-sm">
            No conversations found.
          </div>
        ) : (
          callLogs.map((log) => (
            <div key={log.id} className="bg-white rounded-xl border border-emerald-100 p-5 shadow-sm hover:border-emerald-200 transition-colors">
              <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
                <div>
                  <Link to={`/students/${log.studentId}`} className="font-bold text-emerald-900 hover:underline text-lg">
                    {log.student?.name}
                  </Link>
                  <p className="text-sm text-slate-500 mt-0.5">
                    {log.student?.phone} · {log.student?.department?.name}
                  </p>
                </div>
                <div className="text-right">
                  <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-bold border ${OUTCOME_COLORS[log.outcome]}`}>
                    {OUTCOMES.find((o) => o.value === log.outcome)?.label}
                  </span>
                  <p className="text-xs text-slate-400 mt-1">
                    {new Date(log.calledAt).toLocaleString()}
                  </p>
                </div>
              </div>
              {log.notes && (
                <div className="bg-emerald-50/60 rounded-lg p-3 border border-emerald-100">
                  <p className="text-sm text-slate-700 leading-relaxed">{log.notes}</p>
                </div>
              )}
              <div className="flex items-center gap-3 mt-3 text-xs text-slate-400">
                <span>By {log.intern?.name}</span>
                {log.duration && <span>{log.duration} min</span>}
              </div>
            </div>
          ))
        )}
      </div>

      {totalPages > 1 && (
        <div className="flex justify-center gap-2 mt-6">
          <button disabled={page <= 1} onClick={() => setPage(page - 1)} className="px-4 py-2 border border-emerald-200 rounded-lg text-sm disabled:opacity-40 hover:bg-emerald-50">
            Previous
          </button>
          <span className="px-4 py-2 text-sm text-slate-600">Page {page} of {totalPages}</span>
          <button disabled={page >= totalPages} onClick={() => setPage(page + 1)} className="px-4 py-2 border border-emerald-200 rounded-lg text-sm disabled:opacity-40 hover:bg-emerald-50">
            Next
          </button>
        </div>
      )}
    </Layout>
  );
}
