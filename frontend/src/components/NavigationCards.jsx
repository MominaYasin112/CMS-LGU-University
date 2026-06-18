import { useNavigate } from 'react-router-dom';

export default function NavigationCards({ data }) {
  const navigate = useNavigate();

  const cards = [
    {
      label: 'Total Students',
      value: data.totalStudents ?? 0,
      path: '/students',
      description: 'All students in pipeline',
      accent: 'from-emerald-600 to-emerald-700',
    },
    {
      label: 'Active Interns',
      value: data.activeInterns ?? 0,
      path: '/interns?status=APPROVED',
      description: 'Approved interns',
      accent: 'from-green-600 to-green-700',
    },
    {
      label: 'Applied Students',
      value: data.appliedCount ?? 0,
      path: '/applied',
      description: 'Confirmed & proceeding',
      accent: 'from-emerald-700 to-teal-700',
    },
    {
      label: 'Pending Students',
      value: data.nonConfirmedCount ?? data.activeStudents ?? 0,
      path: '/students?status=NOT_CONTACTED,IN_PROGRESS',
      description: 'Not yet applied',
      accent: 'from-lime-600 to-green-600',
    },
    {
      label: 'Follow-Up Today',
      value: data.followUpToday ?? 0,
      path: '/followup',
      description: 'Callbacks due today',
      accent: 'from-teal-600 to-emerald-600',
    },
    {
      label: 'Uninterested',
      value: data.uninterestedCount ?? 0,
      path: '/uninterested',
      description: 'Declined or dropped',
      accent: 'from-slate-500 to-slate-600',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
      {cards.map((card) => (
        <button
          key={card.label}
          type="button"
          onClick={() => navigate(card.path)}
          className="group text-left bg-white rounded-xl border border-emerald-100 p-5 cursor-pointer transition-all hover:shadow-lg hover:border-emerald-300 hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs font-semibold text-emerald-600 uppercase tracking-wider">{card.label}</p>
              <p className="text-3xl font-bold text-emerald-950 mt-1">{card.value}</p>
              <p className="text-xs text-slate-500 mt-2">{card.description}</p>
            </div>
            <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${card.accent} flex items-center justify-center shrink-0 shadow-sm group-hover:scale-105 transition-transform`}>
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </div>
          </div>
        </button>
      ))}
    </div>
  );
}
