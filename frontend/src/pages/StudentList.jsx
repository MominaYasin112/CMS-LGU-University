import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Layout from '../components/Layout';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { PIPELINE_STATUS, STATUS_STYLES, ACTIVE_STATUSES } from '../constants/statuses';

export default function StudentList() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [students, setStudents] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [status, setStatus] = useState(searchParams.get('status') || '');
  const [departmentId, setDepartmentId] = useState(searchParams.get('departmentId') || '');
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);

  const fetchStudents = (params = searchParams) => {
    setLoading(true);
    const qs = new URLSearchParams();
    const s = params.get('search');
    const st = params.get('status');
    const dept = params.get('departmentId');
    if (s) qs.set('search', s);
    if (st) qs.set('status', st);
    else qs.set('list', 'active');
    if (dept) qs.set('departmentId', dept);
    api.get(`/api/students?${qs}`)
      .then((data) => {
        setStudents(data.students);
        setTotal(data.total);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (user?.role === 'ADMIN') {
      api.get('/api/departments').then(setDepartments);
    }
  }, [user]);

  useEffect(() => {
    setSearch(searchParams.get('search') || '');
    setStatus(searchParams.get('status') || '');
    setDepartmentId(searchParams.get('departmentId') || '');
  }, [searchParams]);

  useEffect(() => {
    if (user) fetchStudents();
  }, [searchParams, user]);

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams(searchParams);
    if (search) params.set('search', search);
    else params.delete('search');
    if (status) params.set('status', status);
    else params.delete('status');
    if (departmentId) params.set('departmentId', departmentId);
    else params.delete('departmentId');
    setSearchParams(params);
  };

  const filterChips = [
    { label: 'All Active', value: '' },
    { label: 'Not Contacted', value: 'NOT_CONTACTED' },
    { label: 'In Progress', value: 'IN_PROGRESS' },
  ];

  return (
    <Layout>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-emerald-950">
            {user?.role === 'ADMIN' ? 'Active Students' : 'My Students'}
          </h1>
          <p className="text-sm text-slate-500 mt-1">Students in the contact pipeline (excludes applied & uninterested)</p>
        </div>
        <span className="text-sm font-semibold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-100">
          {total} students
        </span>
      </div>

      <div className="flex flex-wrap gap-2 mb-4">
        {filterChips.map((chip) => (
          <button
            key={chip.value || 'all'}
            type="button"
            onClick={() => {
              const params = new URLSearchParams(searchParams);
              if (chip.value) params.set('status', chip.value);
              else params.delete('status');
              setSearchParams(params);
            }}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${
              (status || '') === chip.value
                ? 'bg-emerald-700 text-white'
                : 'bg-white text-emerald-800 border border-emerald-200 hover:bg-emerald-50'
            }`}
          >
            {chip.label}
          </button>
        ))}
      </div>

      <form onSubmit={handleSearch} className="bg-white rounded-xl border border-emerald-100 p-4 mb-6 flex flex-wrap gap-3 shadow-sm">
        <input
          type="text"
          placeholder="Search name, phone, email, program, university..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 min-w-[200px] border border-emerald-200 rounded-lg px-4 py-2 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
        />
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="border border-emerald-200 rounded-lg px-3 py-2 text-sm bg-white"
        >
          <option value="">Active (Not Applied)</option>
          {ACTIVE_STATUSES.map((k) => (
            <option key={k} value={k}>{PIPELINE_STATUS[k]}</option>
          ))}
        </select>
        {user?.role === 'ADMIN' && (
          <select
            value={departmentId}
            onChange={(e) => setDepartmentId(e.target.value)}
            className="border border-emerald-200 rounded-lg px-3 py-2 text-sm bg-white"
          >
            <option value="">All Departments</option>
            {departments.map((d) => (
              <option key={d.id} value={d.id}>{d.name}</option>
            ))}
          </select>
        )}
        <button type="submit" className="bg-emerald-700 text-white px-5 py-2 rounded-lg text-sm hover:bg-emerald-800 font-medium">
          Search
        </button>
      </form>

      <div className="bg-white rounded-xl border border-emerald-100 overflow-hidden shadow-sm">
        {loading ? (
          <div className="text-center py-16 text-emerald-600">Loading students...</div>
        ) : students.length === 0 ? (
          <div className="text-center py-16 text-slate-500">No students found for this filter.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-emerald-50">
                <tr>
                  <th className="text-left px-6 py-3 font-semibold text-emerald-800">Name</th>
                  <th className="text-left px-6 py-3 font-semibold text-emerald-800">Phone</th>
                  <th className="text-left px-6 py-3 font-semibold text-emerald-800">Program</th>
                  <th className="text-left px-6 py-3 font-semibold text-emerald-800">University</th>
                  <th className="text-left px-6 py-3 font-semibold text-emerald-800">Department</th>
                  <th className="text-left px-6 py-3 font-semibold text-emerald-800">Status</th>
                  <th className="text-right px-6 py-3 font-semibold text-emerald-800">Calls</th>
                  <th className="px-6 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-emerald-50">
                {students.map((s) => (
                  <tr key={s.id} className="hover:bg-emerald-50/50 transition-colors">
                    <td className="px-6 py-3 font-medium text-slate-800">{s.name}</td>
                    <td className="px-6 py-3 text-slate-600">{s.phone || '—'}</td>
                    <td className="px-6 py-3 text-slate-600">{s.program || '—'}</td>
                    <td className="px-6 py-3 text-slate-600">{s.university || '—'}</td>
                    <td className="px-6 py-3 text-slate-600">{s.department?.name}</td>
                    <td className="px-6 py-3">
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${STATUS_STYLES[s.status] || 'bg-slate-100 text-slate-700'}`}>
                        {PIPELINE_STATUS[s.status] || s.status}
                      </span>
                    </td>
                    <td className="px-6 py-3 text-right text-slate-600">{s._count?.callLogs || 0}</td>
                    <td className="px-6 py-3 text-right">
                      <Link to={`/students/${s.id}`} className="text-emerald-700 hover:text-emerald-900 font-semibold hover:underline">
                        Open
                      </Link>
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
