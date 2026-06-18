export default function StatCard({ label, value, sub, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={!onClick}
      className={`w-full text-left bg-white rounded-xl border border-emerald-100 p-5 transition-all ${
        onClick ? 'cursor-pointer hover:shadow-md hover:border-emerald-300 hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-emerald-500' : ''
      }`}
    >
      <p className="text-xs font-semibold uppercase tracking-wider text-emerald-600">{label}</p>
      <p className="text-3xl font-bold text-emerald-950 mt-1">{value}</p>
      {sub && <p className="text-xs mt-2 text-slate-500">{sub}</p>}
    </button>
  );
}
