import { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import { api } from '../api/client';
import { useNavigate, Link } from 'react-router-dom';

export default function FollowUpList() {
  const [followUps, setFollowUps] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/api/reminders/today').then(setFollowUps).finally(() => setLoading(false));
  }, []);

  const completeFollowUp = async (id, studentId) => {
    await api.patch(`/api/reminders/${id}/complete`);
    setFollowUps((prev) => prev.filter((f) => f.id !== id));
    navigate(`/students/${studentId}`);
  };

  const dismissFollowUp = async (id) => {
    await api.patch(`/api/reminders/${id}/complete`);
    setFollowUps((prev) => prev.filter((f) => f.id !== id));
  };

  return (
    <Layout reminders={followUps.length}>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-emerald-950">Follow-Up Today</h1>
        <p className="text-slate-500 text-sm mt-1">All students with callbacks scheduled for today</p>
      </div>

      {loading ? (
        <div className="text-center py-16 text-emerald-600">Loading...</div>
      ) : followUps.length === 0 ? (
        <div className="bg-white rounded-xl border border-emerald-100 p-12 text-center max-w-lg mx-auto shadow-sm">
          <div className="w-14 h-14 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center mx-auto mb-4">
            <svg className="w-7 h-7 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <p className="text-emerald-900 font-semibold text-lg">All caught up!</p>
          <p className="text-slate-500 text-sm mt-2">No follow-ups due today.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {followUps.map((followUp) => (
            <div key={followUp.id} className="bg-white rounded-xl border border-emerald-100 shadow-sm p-5 hover:border-emerald-300 transition-colors">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-2 flex-wrap">
                    <h3 className="font-bold text-emerald-950 text-lg">{followUp.student.name}</h3>
                    <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                      Due Today
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 text-sm text-slate-600">
                    <div><span className="text-slate-400">Phone:</span> {followUp.student.phone || '—'}</div>
                    <div><span className="text-slate-400">Program:</span> {followUp.student.program || '—'}</div>
                    <div><span className="text-slate-400">Dept:</span> {followUp.student.department?.name}</div>
                    {followUp.intern && (
                      <div><span className="text-slate-400">Intern:</span> {followUp.intern.name}</div>
                    )}
                  </div>
                </div>
                <div className="flex gap-2 shrink-0">
                  <button
                    onClick={() => completeFollowUp(followUp.id, followUp.studentId)}
                    className="bg-emerald-700 text-white px-5 py-2.5 rounded-lg text-sm font-semibold hover:bg-emerald-800 transition-colors"
                  >
                    Call Now
                  </button>
                  <button
                    onClick={() => dismissFollowUp(followUp.id)}
                    className="border border-emerald-200 text-emerald-800 px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-emerald-50"
                  >
                    Done
                  </button>
                  <Link
                    to={`/students/${followUp.studentId}`}
                    className="border border-slate-200 text-slate-600 px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-slate-50 flex items-center"
                  >
                    View
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </Layout>
  );
}
