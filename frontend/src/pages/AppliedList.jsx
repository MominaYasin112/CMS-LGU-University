import { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import { api } from '../api/client';
import { Link } from 'react-router-dom';
import { APPLICATION_STAGE, STAGE_STYLES } from '../constants/statuses';

const STAGE_ORDER = Object.keys(APPLICATION_STAGE);

export default function AppliedList() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(null);

  const fetchStudents = () => {
    setLoading(true);
    api.get('/api/students?status=APPLIED')
      .then((data) => setStudents(data.students || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const handleStageChange = async (studentId, applicationStage) => {
    setUpdating(studentId);
    try {
      const updated = await api.patch(`/api/students/${studentId}/stage`, { applicationStage });
      setStudents((prev) => prev.map((s) => (s.id === studentId ? { ...s, applicationStage: updated.applicationStage } : s)));
    } finally {
      setUpdating(null);
    }
  };

  return (
    <Layout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-emerald-950">Applied Students</h1>
        <p className="text-slate-500 text-sm mt-1">
          Students who confirmed and are progressing through admission stages
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 mb-6">
        {STAGE_ORDER.map((stage) => {
          const count = students.filter((s) => (s.applicationStage || 'APPLIED') === stage).length;
          return (
            <div key={stage} className={`rounded-lg border px-3 py-2 text-center ${STAGE_STYLES[stage]}`}>
              <p className="text-lg font-bold">{count}</p>
              <p className="text-[10px] font-semibold leading-tight">{APPLICATION_STAGE[stage]}</p>
            </div>
          );
        })}
      </div>

      {loading ? (
        <div className="text-center py-16 text-emerald-600">Loading...</div>
      ) : students.length === 0 ? (
        <div className="bg-white rounded-xl border border-emerald-100 p-12 text-center max-w-lg mx-auto shadow-sm">
          <div className="w-14 h-14 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center mx-auto mb-4">
            <svg className="w-7 h-7 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <p className="text-emerald-900 font-semibold text-lg">No applied students yet</p>
          <p className="text-slate-500 text-sm mt-2">
            When a student confirms they want to proceed, mark them as Applied from their profile.
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-emerald-100 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-emerald-50 border-b border-emerald-100">
                <tr>
                  <th className="text-left px-6 py-3 font-semibold text-emerald-800">Student</th>
                  <th className="text-left px-6 py-3 font-semibold text-emerald-800">Contact</th>
                  <th className="text-left px-6 py-3 font-semibold text-emerald-800">Program</th>
                  <th className="text-left px-6 py-3 font-semibold text-emerald-800">Department</th>
                  <th className="text-left px-6 py-3 font-semibold text-emerald-800 min-w-[200px]">Application Stage</th>
                  <th className="text-right px-6 py-3 font-semibold text-emerald-800">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-emerald-50">
                {students.map((s) => {
                  const stage = s.applicationStage || 'APPLIED';
                  return (
                    <tr key={s.id} className="hover:bg-emerald-50/40 transition-colors">
                      <td className="px-6 py-4">
                        <p className="font-semibold text-slate-800">{s.name}</p>
                        {s.university && <p className="text-xs text-slate-400 mt-0.5">{s.university}</p>}
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-slate-600">{s.phone || '—'}</p>
                        {s.email && <p className="text-xs text-slate-400">{s.email}</p>}
                      </td>
                      <td className="px-6 py-4 text-slate-600">{s.program || '—'}</td>
                      <td className="px-6 py-4 text-slate-600">{s.department?.name}</td>
                      <td className="px-6 py-4">
                        <select
                          value={stage}
                          disabled={updating === s.id}
                          onChange={(e) => handleStageChange(s.id, e.target.value)}
                          className={`w-full border rounded-lg px-3 py-2 text-xs font-semibold cursor-pointer ${STAGE_STYLES[stage]}`}
                        >
                          {STAGE_ORDER.map((key) => (
                            <option key={key} value={key}>{APPLICATION_STAGE[key]}</option>
                          ))}
                        </select>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <Link to={`/students/${s.id}`} className="text-emerald-700 hover:underline font-semibold">
                          Details
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </Layout>
  );
}
