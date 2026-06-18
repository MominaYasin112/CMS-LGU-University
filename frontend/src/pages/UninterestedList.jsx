import { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import { api } from '../api/client';
import { Link } from 'react-router-dom';

export default function UninterestedList() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/api/students?status=UNINTERESTED')
      .then((data) => setStudents(data.students || []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <Layout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-emerald-950">Uninterested Students</h1>
        <p className="text-slate-500 text-sm mt-1">Students who declined — kept for reference, removed from active pipeline</p>
      </div>

      {loading ? (
        <div className="text-center py-16 text-emerald-600">Loading...</div>
      ) : students.length === 0 ? (
        <div className="bg-white rounded-xl border border-emerald-100 p-12 text-center max-w-lg mx-auto shadow-sm">
          <p className="text-emerald-900 font-semibold text-lg">No uninterested students</p>
          <p className="text-slate-500 text-sm mt-2">All leads are currently active.</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-emerald-100 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-emerald-50">
                <tr>
                  <th className="text-left px-6 py-3 font-semibold text-emerald-800">Name</th>
                  <th className="text-left px-6 py-3 font-semibold text-emerald-800">Phone</th>
                  <th className="text-left px-6 py-3 font-semibold text-emerald-800">Program</th>
                  <th className="text-left px-6 py-3 font-semibold text-emerald-800">Department</th>
                  <th className="text-right px-6 py-3 font-semibold text-emerald-800">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-emerald-50">
                {students.map((s) => (
                  <tr key={s.id} className="hover:bg-emerald-50/40">
                    <td className="px-6 py-4 font-semibold text-slate-800">{s.name}</td>
                    <td className="px-6 py-4 text-slate-600">{s.phone || '—'}</td>
                    <td className="px-6 py-4 text-slate-600">{s.program || '—'}</td>
                    <td className="px-6 py-4 text-slate-600">{s.department?.name}</td>
                    <td className="px-6 py-4 text-right">
                      <Link to={`/students/${s.id}`} className="text-emerald-700 font-semibold hover:underline">
                        View Record
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </Layout>
  );
}
