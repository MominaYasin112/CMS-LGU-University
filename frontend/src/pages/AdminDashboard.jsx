import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import NavigationCards from '../components/NavigationCards';
import { api } from '../api/client';
import { PIPELINE_STATUS } from '../constants/statuses';

const PIPELINE_ROUTES = {
  NOT_CONTACTED: '/students?status=NOT_CONTACTED',
  IN_PROGRESS: '/students?status=IN_PROGRESS',
  APPLIED: '/applied',
  UNINTERESTED: '/uninterested',
};

const PIPELINE_COLORS = {
  NOT_CONTACTED: 'bg-slate-400',
  IN_PROGRESS: 'bg-emerald-400',
  APPLIED: 'bg-green-600',
  UNINTERESTED: 'bg-red-400',
};

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/api/dashboard/admin').then(setData).finally(() => setLoading(false));
  }, []);

  const handleExport = () => {
    api.download('/api/dashboard/export', `daily_report_${new Date().toISOString().split('T')[0]}.csv`);
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center py-32 text-emerald-600">Loading dashboard...</div>
      </Layout>
    );
  }

  const totalPipeline = data.pipeline.reduce((s, p) => s + p.count, 0);

  return (
    <Layout>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-emerald-950">Admin Dashboard</h1>
          <p className="text-slate-500 text-sm mt-1">LGU University admissions overview</p>
        </div>
        <button
          onClick={handleExport}
          className="bg-emerald-700 text-white px-5 py-2.5 rounded-lg hover:bg-emerald-800 text-sm font-medium transition-colors shadow-sm"
        >
          Export Daily Report
        </button>
      </div>

      <NavigationCards data={data.summary} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="bg-white rounded-xl border border-emerald-100 p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-emerald-900 mb-4">Pipeline Status</h2>
          <div className="space-y-4">
            {data.pipeline.map((p) => (
              <button
                key={p.status}
                type="button"
                onClick={() => navigate(PIPELINE_ROUTES[p.status] || '/students')}
                className="w-full text-left group cursor-pointer"
              >
                <div className="flex justify-between text-sm mb-1.5">
                  <span className="font-medium text-slate-700 group-hover:text-emerald-800">
                    {PIPELINE_STATUS[p.status] || p.status}
                  </span>
                  <span className="font-bold text-emerald-800">{p.count}</span>
                </div>
                <div className="h-2.5 bg-emerald-50 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all group-hover:opacity-90 ${PIPELINE_COLORS[p.status] || 'bg-emerald-500'}`}
                    style={{ width: `${totalPipeline ? (p.count / totalPipeline) * 100 : 0}%` }}
                  />
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-emerald-100 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-emerald-900">Application Stages</h2>
            <button onClick={() => navigate('/applied')} className="text-sm text-emerald-700 hover:underline font-medium">
              View all
            </button>
          </div>
          {(data.applicationStages || []).length === 0 ? (
            <p className="text-slate-500 text-sm">No applied students yet.</p>
          ) : (
            <ul className="space-y-2">
              {(data.applicationStages || []).map((s) => (
                <li key={s.stage} className="flex justify-between text-sm py-2 border-b border-emerald-50 last:border-0">
                  <span className="text-slate-600">{s.stage?.replace(/_/g, ' ') || 'Applied'}</span>
                  <span className="font-semibold text-emerald-800">{s.count}</span>
                </li>
              ))}
            </ul>
          )}

          <h3 className="text-sm font-semibold text-emerald-900 mt-6 mb-3">Recent Uploads</h3>
          {data.recentUploads.length === 0 ? (
            <p className="text-slate-500 text-sm">No uploads yet.</p>
          ) : (
            <ul className="space-y-2">
              {data.recentUploads.map((u) => (
                <li key={u.id} className="flex justify-between text-sm">
                  <span className="font-medium text-slate-700 truncate">{u.filename}</span>
                  <span className="text-emerald-600 shrink-0 ml-2">{u.recordCount} rows</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="bg-white rounded-xl border border-emerald-100 overflow-hidden shadow-sm">
        <div className="px-6 py-4 border-b border-emerald-100 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-emerald-900">Intern Performance</h2>
          <button onClick={() => navigate('/interns')} className="text-sm text-emerald-700 hover:underline font-medium">
            Manage interns
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-emerald-50">
              <tr>
                <th className="text-left px-6 py-3 font-semibold text-emerald-800">Intern</th>
                <th className="text-left px-6 py-3 font-semibold text-emerald-800">Department</th>
                <th className="text-right px-6 py-3 font-semibold text-emerald-800">Calls</th>
                <th className="text-right px-6 py-3 font-semibold text-emerald-800">Interested</th>
                <th className="text-right px-6 py-3 font-semibold text-emerald-800">Not Interested</th>
                <th className="text-right px-6 py-3 font-semibold text-emerald-800">Success Rate</th>
              </tr>
            </thead>
            <tbody>
              {data.internPerformance.map((intern) => {
                const successRate = intern.totalCalls > 0 
                  ? Math.round((intern.interested / intern.totalCalls) * 100) 
                  : 0;
                return (
                  <tr key={intern.id} className="border-t border-emerald-50 hover:bg-emerald-50/50">
                    <td className="px-6 py-3 font-medium text-slate-800">{intern.name}</td>
                    <td className="px-6 py-3 text-slate-600">{intern.department}</td>
                    <td className="px-6 py-3 text-right">{intern.totalCalls}</td>
                    <td className="px-6 py-3 text-right">{intern.interested}</td>
                    <td className="px-6 py-3 text-right">{intern.notInterested || 0}</td>
                    <td className="px-6 py-3 text-right">
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                        successRate >= 30 ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'
                      }`}>
                        {successRate}%
                      </span>
                    </td>
                  </tr>
                );
              })}
              {data.internPerformance.length === 0 && (
                <tr><td colSpan={6} className="px-6 py-10 text-center text-slate-500">No intern data yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </Layout>
  );
}