import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import { api } from '../api/client';
import { PIPELINE_STATUS, APPLICATION_STAGE } from '../constants/statuses';

export default function Reports() {
  const navigate = useNavigate();
  const [dashboard, setDashboard] = useState(null);
  const [todayStats, setTodayStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/api/dashboard/admin'),
      api.get('/api/call-logs/stats/today'),
    ]).then(([dash, stats]) => {
      setDashboard(dash);
      setTodayStats(stats);
    }).finally(() => setLoading(false));
  }, []);

  const handleExport = () => {
    api.download('/api/dashboard/export', `daily_report_${new Date().toISOString().split('T')[0]}.csv`);
  };

  if (loading) {
    return <Layout><div className="text-center py-32 text-emerald-600">Loading reports...</div></Layout>;
  }

  const summary = dashboard.summary;

  return (
    <Layout>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-emerald-950">Reports</h1>
          <p className="text-slate-500 text-sm mt-1">Admissions analytics and daily exports</p>
        </div>
        <button
          onClick={handleExport}
          className="bg-emerald-700 text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-emerald-800 shadow-sm"
        >
          Download Today&apos;s CSV
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Total Students', value: summary.totalStudents, path: '/students' },
          { label: 'Applied', value: summary.appliedCount, path: '/applied' },
          { label: 'Pending', value: summary.nonConfirmedCount, path: '/students?status=NOT_CONTACTED,IN_PROGRESS' },
          { label: 'Calls Today', value: todayStats?.total ?? summary.callsToday, path: '/conversations' },
        ].map((item) => (
          <button
            key={item.label}
            type="button"
            onClick={() => navigate(item.path)}
            className="bg-white rounded-xl border border-emerald-100 p-5 text-left hover:shadow-md hover:border-emerald-300 transition-all cursor-pointer"
          >
            <p className="text-xs font-semibold text-emerald-600 uppercase">{item.label}</p>
            <p className="text-3xl font-bold text-emerald-950 mt-1">{item.value}</p>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="bg-white rounded-xl border border-emerald-100 p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-emerald-900 mb-4">Pipeline Breakdown</h2>
          <div className="space-y-3">
            {dashboard.pipeline.map((p) => (
              <button
                key={p.status}
                type="button"
                onClick={() => {
                  const routes = {
                    APPLIED: '/applied',
                    UNINTERESTED: '/uninterested',
                    NOT_CONTACTED: '/students?status=NOT_CONTACTED',
                    IN_PROGRESS: '/students?status=IN_PROGRESS',
                  };
                  navigate(routes[p.status] || '/students');
                }}
                className="w-full flex justify-between items-center py-2 px-2 rounded-lg hover:bg-emerald-50 text-left"
              >
                <span className="text-slate-700">{PIPELINE_STATUS[p.status] || p.status}</span>
                <span className="font-bold text-emerald-800 bg-emerald-50 px-3 py-0.5 rounded-full text-sm">{p.count}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-emerald-100 p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-emerald-900 mb-4">Application Stages</h2>
          {(dashboard.applicationStages || []).length === 0 ? (
            <p className="text-slate-500 text-sm">No stage data yet.</p>
          ) : (
            <div className="space-y-3">
              {(dashboard.applicationStages || []).map((s) => (
                <div key={s.stage} className="flex justify-between items-center py-2 border-b border-emerald-50 last:border-0">
                  <span className="text-slate-700">{APPLICATION_STAGE[s.stage] || s.stage}</span>
                  <span className="font-bold text-emerald-800">{s.count}</span>
                </div>
              ))}
            </div>
          )}

          <h3 className="text-sm font-semibold text-emerald-900 mt-6 mb-3">Today&apos;s Call Outcomes</h3>
          <div className="grid grid-cols-2 gap-2">
            <div className="bg-emerald-50 rounded-lg p-3 text-center border border-emerald-100">
              <p className="text-xl font-bold text-emerald-800">{todayStats?.interested ?? 0}</p>
              <p className="text-xs text-slate-500">Interested</p>
            </div>
            <div className="bg-red-50 rounded-lg p-3 text-center border border-red-100">
              <p className="text-xl font-bold text-red-700">{todayStats?.notInterested ?? 0}</p>
              <p className="text-xs text-slate-500">Not Interested</p>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-emerald-100 overflow-hidden shadow-sm">
        <div className="px-6 py-4 border-b border-emerald-100">
          <h2 className="text-lg font-semibold text-emerald-900">Intern Performance Summary</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-emerald-50">
              <tr>
                <th className="text-left px-6 py-3 font-semibold text-emerald-800">Intern</th>
                <th className="text-left px-6 py-3 font-semibold text-emerald-800">Department</th>
                <th className="text-right px-6 py-3 font-semibold text-emerald-800">Calls</th>
                <th className="text-right px-6 py-3 font-semibold text-emerald-800">Interested</th>
                <th className="text-right px-6 py-3 font-semibold text-emerald-800">Rate</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-emerald-50">
              {dashboard.internPerformance.map((intern) => (
                <tr key={intern.id} className="hover:bg-emerald-50/40">
                  <td className="px-6 py-3 font-medium">{intern.name}</td>
                  <td className="px-6 py-3 text-slate-600">{intern.department}</td>
                  <td className="px-6 py-3 text-right">{intern.totalCalls}</td>
                  <td className="px-6 py-3 text-right">{intern.interested}</td>
                  <td className="px-6 py-3 text-right font-semibold text-emerald-700">{intern.conversionRate}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </Layout>
  );
}
