import { useNavigate } from 'react-router-dom';

export default function ReminderModal({ reminders, onDismiss }) {
  const navigate = useNavigate();
  if (!reminders?.length) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 border border-emerald-100">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center">
            <svg className="w-5 h-5 text-emerald-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div>
            <h2 className="text-lg font-bold text-emerald-950">Follow-ups Due Today</h2>
            <p className="text-sm text-slate-500">{reminders.length} pending call{reminders.length !== 1 ? 's' : ''}</p>
          </div>
        </div>
        <ul className="space-y-2 mb-6 max-h-60 overflow-y-auto">
          {reminders.map((r) => (
            <li
              key={r.id}
              className="flex items-center justify-between p-3 bg-emerald-50 border border-emerald-200 rounded-lg cursor-pointer hover:bg-emerald-100 transition-colors"
              onClick={() => {
                onDismiss();
                navigate(`/students/${r.studentId}`);
              }}
            >
              <div>
                <p className="font-medium text-emerald-950">{r.student.name}</p>
                <p className="text-sm text-slate-500">{r.student.phone || 'No phone'}</p>
              </div>
              <span className="text-xs text-emerald-700 font-semibold">Call</span>
            </li>
          ))}
        </ul>
        <div className="flex gap-2">
          <button
            onClick={() => { onDismiss(); navigate('/followup'); }}
            className="flex-1 bg-emerald-700 text-white py-2.5 rounded-lg hover:bg-emerald-800 transition-colors text-sm font-medium"
          >
            View All
          </button>
          <button
            onClick={onDismiss}
            className="flex-1 border border-emerald-200 text-emerald-800 py-2.5 rounded-lg hover:bg-emerald-50 transition-colors text-sm font-medium"
          >
            Dismiss
          </button>
        </div>
      </div>
    </div>
  );
}
