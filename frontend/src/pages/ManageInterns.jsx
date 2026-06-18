import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Layout from '../components/Layout';
import { api } from '../api/client';

export default function ManageInterns() {
  const [searchParams] = useSearchParams();
  const [interns, setInterns] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [filter, setFilter] = useState(searchParams.get('status') || 'PENDING');
  const [inviteEmail, setInviteEmail] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchData = () => {
    setLoading(true);
    Promise.all([
      api.get(`/api/admin/interns${filter ? `?status=${filter}` : ''}`),
      api.get('/api/departments'),
    ]).then(([ints, deps]) => {
      setInterns(ints);
      setDepartments(deps);
    }).finally(() => setLoading(false));
  };

  useEffect(() => { fetchData(); }, [filter]);

  const handleApprove = async (id, departmentId) => {
    await api.patch(`/api/admin/interns/${id}/approve`, { departmentId });
    setMessage('Intern approved successfully.');
    fetchData();
  };

  const handleReject = async (id) => {
    await api.patch(`/api/admin/interns/${id}/reject`);
    setMessage('Intern rejected.');
    fetchData();
  };

  const handleAssign = async (id, departmentId) => {
    await api.patch(`/api/admin/interns/${id}/assign`, { departmentId });
    setMessage('Department assigned.');
    fetchData();
  };

  const handleInvite = async (e) => {
    e.preventDefault();
    try {
      const result = await api.post('/api/admin/invite', { email: inviteEmail });
      setMessage(`Invitation sent to ${inviteEmail}`);
      if (!result.inviteUrl.includes('smtp')) setMessage(`Invite link: ${result.inviteUrl}`);
      setInviteEmail('');
    } catch (err) {
      setMessage(err.message);
    }
  };

  return (
    <Layout>
      <h1 className="text-2xl font-bold text-emerald-950 mb-6">Manage Interns</h1>

      {message && (
        <div className="bg-emerald-50 text-emerald-800 border border-emerald-200 px-4 py-3 rounded-lg text-sm mb-4">{message}</div>
      )}

      <div className="bg-white rounded-xl border border-slate-200 p-6 mb-6">
        <h2 className="text-lg font-semibold mb-4">Invite New Admin</h2>
        <form onSubmit={handleInvite} className="flex gap-3">
          <input
            type="email"
            value={inviteEmail}
            onChange={(e) => setInviteEmail(e.target.value)}
            placeholder="admin@university.edu"
            required
            className="flex-1 border border-slate-300 rounded-lg px-4 py-2 text-sm"
          />
          <button type="submit" className="bg-emerald-700 text-white px-4 py-2 rounded-lg text-sm hover:bg-emerald-800 font-medium">
            Send Invite
          </button>
        </form>
      </div>

      <div className="flex gap-2 mb-4">
        {['PENDING', 'APPROVED', 'REJECTED', ''].map((s) => (
          <button
            key={s || 'all'}
            onClick={() => setFilter(s)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium ${
              filter === s ? 'bg-emerald-700 text-white' : 'bg-white border border-emerald-200 text-emerald-800 hover:bg-emerald-50'
            }`}
          >
            {s || 'All'}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        {loading ? (
          <div className="text-center py-12 text-slate-500">Loading...</div>
        ) : interns.length === 0 ? (
          <div className="text-center py-12 text-slate-500">No interns found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50">
                <tr>
                  <th className="text-left px-6 py-3 font-medium text-slate-600">Name</th>
                  <th className="text-left px-6 py-3 font-medium text-slate-600">Email</th>
                  <th className="text-left px-6 py-3 font-medium text-slate-600">Status</th>
                  <th className="text-left px-6 py-3 font-medium text-slate-600">Department</th>
                  <th className="text-right px-6 py-3 font-medium text-slate-600">Calls</th>
                  <th className="px-6 py-3 font-medium text-slate-600">Actions</th>
                </tr>
              </thead>
              <tbody>
                {interns.map((intern) => (
                  <tr key={intern.id} className="border-t border-slate-100">
                    <td className="px-6 py-3 font-medium">{intern.name}</td>
                    <td className="px-6 py-3 text-slate-600">{intern.email}</td>
                    <td className="px-6 py-3">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                        intern.status === 'APPROVED' ? 'bg-green-100 text-green-700' :
                        intern.status === 'PENDING' ? 'bg-amber-100 text-amber-700' :
                        'bg-red-100 text-red-700'
                      }`}>
                        {intern.status}
                      </span>
                    </td>
                    <td className="px-6 py-3">
                      {intern.status === 'APPROVED' ? (
                        <select
                          value={intern.departmentId || ''}
                          onChange={(e) => handleAssign(intern.id, e.target.value)}
                          className="border border-slate-300 rounded px-2 py-1 text-xs"
                        >
                          <option value="">Unassigned</option>
                          {departments.map((d) => (
                            <option key={d.id} value={d.id}>{d.name}</option>
                          ))}
                        </select>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                    <td className="px-6 py-3 text-right">{intern._count?.callLogs || 0}</td>
                    <td className="px-6 py-3">
                      {intern.status === 'PENDING' && (
                        <div className="flex gap-2">
                          <select
                            id={`dept-${intern.id}`}
                            className="border border-slate-300 rounded px-2 py-1 text-xs"
                            defaultValue=""
                          >
                            <option value="" disabled>Select dept</option>
                            {departments.map((d) => (
                              <option key={d.id} value={d.id}>{d.name}</option>
                            ))}
                          </select>
                          <button
                            onClick={() => {
                              const dept = document.getElementById(`dept-${intern.id}`).value;
                              if (!dept) { setMessage('Select a department first.'); return; }
                              handleApprove(intern.id, dept);
                            }}
                            className="text-green-600 hover:underline text-xs font-medium"
                          >
                            Approve
                          </button>
                          <button onClick={() => handleReject(intern.id)} className="text-red-600 hover:underline text-xs font-medium">
                            Reject
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </Layout>
  );
}
