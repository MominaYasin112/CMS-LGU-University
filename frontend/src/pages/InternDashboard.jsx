import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import StatCard from '../components/StatCard';
import ReminderModal from '../components/ReminderModal';
import { api } from '../api/client';
import { PIPELINE_STATUS } from '../constants/statuses';

const PIPELINE_ROUTES = {
  NOT_CONTACTED: '/students?status=NOT_CONTACTED',
  IN_PROGRESS: '/students?status=IN_PROGRESS',
  APPLIED: '/applied',
  UNINTERESTED: '/uninterested',
};

export default function InternDashboard() {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [reminders, setReminders] = useState([]);
  const [showReminders, setShowReminders] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/api/dashboard/intern'),
      api.get('/api/reminders/today'),
    ]).then(([dash, rems]) => {
      setData(dash);
      setReminders(rems);
      if (rems.length > 0) setShowReminders(true);
    }).finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center py-32 text-emerald-600">Loading...</div>
      </Layout>
    );
  }

  return (
    <Layout reminders={reminders.length}>
      {showReminders && (
        <ReminderModal reminders={reminders} onDismiss={() => setShowReminders(false)} />
      )}

      <div className="mb-8">
        <h1 className="text-2xl font-bold text-emerald-950">My Dashboard</h1>
        <p className="text-slate-500 text-sm mt-1">Your daily admissions activity</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard label="Assigned Students" value={data.summary.assignedStudents} onClick={() => navigate('/students')} />
        <StatCard label="Applied Students" value={data.summary.appliedStudents ?? 0} onClick={() => navigate('/applied')} />
        <StatCard label="Calls Today" value={data.summary.callsToday} onClick={() => navigate('/conversations')} />
        <StatCard label="Follow-Up Today" value={data.summary.pendingFollowUps} onClick={() => navigate('/followup')} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-emerald-100 p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-emerald-900 mb-4">My Performance</h2>
          <div className="text-center py-4">
            <p className="text-5xl font-bold text-emerald-700">{data.summary.conversionRate}%</p>
            <p className="text-slate-500 mt-2 text-sm">Conversion rate (interested / total calls)</p>
            <p className="text-xs text-slate-400 mt-1">
              {data.summary.interested} interested · {data.summary.totalCalls} total calls
            </p>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-emerald-100 p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-emerald-900 mb-4">Student Pipeline</h2>
          <div className="space-y-1">
            {data.pipeline.map((p) => (
              <button
                key={p.status}
                type="button"
                onClick={() => navigate(PIPELINE_ROUTES[p.status] || '/students')}
                className="w-full flex justify-between py-2.5 px-2 rounded-lg hover:bg-emerald-50 text-left transition-colors"
              >
                <span className="text-slate-600">{PIPELINE_STATUS[p.status] || p.status}</span>
                <span className="font-bold text-emerald-800">{p.count}</span>
              </button>
            ))}
            {data.pipeline.length === 0 && <p className="text-slate-500 text-sm">No students assigned yet.</p>}
          </div>
        </div>
      </div>

      <div className="mt-8 flex flex-wrap gap-3 justify-center">
        <Link
          to="/students"
          className="inline-block bg-emerald-700 text-white px-8 py-3 rounded-lg font-medium hover:bg-emerald-800 transition-colors shadow-sm"
        >
          View My Students
        </Link>
        <Link
          to="/followup"
          className="inline-block bg-white text-emerald-800 border border-emerald-200 px-8 py-3 rounded-lg font-medium hover:bg-emerald-50 transition-colors"
        >
          Today&apos;s Follow-ups
        </Link>
      </div>
    </Layout>
  );
}
