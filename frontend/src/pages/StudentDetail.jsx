import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import {
  OUTCOMES,
  PIPELINE_STATUS,
  STATUS_STYLES,
  APPLICATION_STAGE,
  STAGE_STYLES,
  ACTIVE_STATUSES,
} from '../constants/statuses';

const OUTCOME_STYLES = {
  INTERESTED: 'text-emerald-700 bg-emerald-50',
  NOT_INTERESTED: 'text-red-700 bg-red-50',
  NO_ANSWER: 'text-amber-700 bg-amber-50',
  CALL_BACK_LATER: 'text-blue-700 bg-blue-50',
  WRONG_NUMBER: 'text-slate-600 bg-slate-50',
};

export default function StudentDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [student, setStudent] = useState(null);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [form, setForm] = useState({ duration: '', outcome: 'INTERESTED', notes: '', followUpDate: '', markApplied: false });
  const [editForm, setEditForm] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [draftMessage, setDraftMessage] = useState('');

  const fetchStudent = () => {
    api.get(`/api/students/${id}`).then((data) => {
      setStudent(data);
      setEditForm({
        name: data.name || '',
        phone: data.phone || '',
        email: data.email || '',
        program: data.program || '',
        university: data.university || '',
        departmentId: data.departmentId || '',
      });
    }).finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchStudent();
    if (user?.role === 'ADMIN') {
      api.get('/api/departments').then(setDepartments);
    }
  }, [id, user]);

  const handlePolish = async () => {
    if (!form.notes) return;
    try {
      const result = await api.post('/api/ai/polish', { notes: form.notes });
      setForm((f) => ({ ...f, notes: result.polished }));
    } catch {
      setError('AI polish unavailable.');
    }
  };

  const handleDraft = async () => {
    try {
      const result = await api.post('/api/ai/draft-message', { studentId: id });
      setDraftMessage(result.message);
    } catch {
      setError('Could not generate message draft.');
    }
  };

  const handleLogCall = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      await api.post('/api/call-logs', {
        studentId: id,
        duration: form.duration || null,
        outcome: form.outcome,
        notes: form.notes,
        followUpDate: form.followUpDate || null,
        markApplied: form.markApplied,
      });
      setShowForm(false);
      setForm({ duration: '', outcome: 'INTERESTED', notes: '', followUpDate: '', markApplied: false });
      fetchStudent();
      if (form.markApplied || form.outcome === 'NOT_INTERESTED') {
        navigate(form.markApplied ? '/applied' : '/uninterested');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusChange = async (status) => {
    await api.patch(`/api/students/${id}/status`, { status });
    fetchStudent();
    if (status === 'APPLIED') navigate('/applied');
    if (status === 'UNINTERESTED') navigate('/uninterested');
  };

  const handleMarkApplied = () => handleStatusChange('APPLIED');

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.patch(`/api/students/${id}`, editForm);
      setShowEdit(false);
      fetchStudent();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleStageChange = async (applicationStage) => {
    await api.patch(`/api/students/${id}/stage`, { applicationStage });
    fetchStudent();
  };

  if (loading) return <Layout><div className="text-center py-20 text-emerald-600">Loading...</div></Layout>;
  if (!student) return <Layout><div className="text-center py-20 text-red-600">Student not found.</div></Layout>;

  const isIntern = user?.role === 'INTERN';
  const backLink = student.status === 'APPLIED' ? '/applied'
    : student.status === 'UNINTERESTED' ? '/uninterested'
    : '/students';

  return (
    <Layout>
      <Link to={backLink} className="text-emerald-700 hover:underline text-sm mb-4 inline-flex items-center gap-1 font-medium">
        &larr; Back to list
      </Link>

      <div className="bg-white rounded-xl border border-emerald-100 p-6 mb-6 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-2xl font-bold text-emerald-950">{student.name}</h1>
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${STATUS_STYLES[student.status]}`}>
                {PIPELINE_STATUS[student.status]}
              </span>
            </div>
            <p className="text-slate-600 mt-1">
              {[student.program, student.university, student.department?.name].filter(Boolean).join(' · ') || 'Details incomplete — edit to update'}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setShowEdit(!showEdit)}
              className="border border-emerald-200 text-emerald-800 px-4 py-2 rounded-lg text-sm hover:bg-emerald-50 font-medium"
            >
              Edit Details
            </button>
            {ACTIVE_STATUSES.includes(student.status) && (
              <button
                onClick={handleMarkApplied}
                className="bg-emerald-700 text-white px-4 py-2 rounded-lg text-sm hover:bg-emerald-800 font-medium"
              >
                Mark as Applied
              </button>
            )}
            {isIntern && (
              <button
                onClick={() => setShowForm(!showForm)}
                className="bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-emerald-700 font-medium"
              >
                Log Call
              </button>
            )}
            <select
              value={student.status}
              onChange={(e) => handleStatusChange(e.target.value)}
              className="border border-emerald-200 rounded-lg px-3 py-2 text-sm bg-white"
            >
              {Object.entries(PIPELINE_STATUS).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </div>
        </div>

        {student.status === 'APPLIED' && (
          <div className="mt-4 pt-4 border-t border-emerald-100">
            <label className="text-xs font-semibold text-emerald-700 uppercase tracking-wide">Application Stage</label>
            <select
              value={student.applicationStage || 'APPLIED'}
              onChange={(e) => handleStageChange(e.target.value)}
              className={`mt-1 border rounded-lg px-3 py-2 text-sm font-semibold ${STAGE_STYLES[student.applicationStage || 'APPLIED']}`}
            >
              {Object.entries(APPLICATION_STAGE).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
          <div className="bg-emerald-50 rounded-lg p-4 border border-emerald-100">
            <p className="text-xs text-emerald-600 uppercase tracking-wide font-semibold">Phone</p>
            <p className="font-medium mt-1 text-slate-800">
              {student.phone ? (
                <a href={`tel:${student.phone}`} className="text-emerald-700 hover:underline">{student.phone}</a>
              ) : '—'}
            </p>
          </div>
          
          {/* EMAIL SECTION - FIXED AND FULLY VISIBLE */}
          <div className="bg-emerald-50 rounded-lg p-4 border border-emerald-100">
            <p className="text-xs text-emerald-600 uppercase tracking-wide font-semibold">Email</p>
            <p className="font-medium mt-1 text-slate-800 break-all">
              {student.email ? (
                <a href={`mailto:${student.email}`} className="text-emerald-700 hover:underline">
                  {student.email}
                </a>
              ) : '—'}
            </p>
          </div>
          
          <div className="bg-emerald-50 rounded-lg p-4 border border-emerald-100">
            <p className="text-xs text-emerald-600 uppercase tracking-wide font-semibold">University</p>
            <p className="font-medium mt-1 text-slate-800">{student.university || '—'}</p>
          </div>
          <div className="bg-emerald-50 rounded-lg p-4 border border-emerald-100">
            <p className="text-xs text-emerald-600 uppercase tracking-wide font-semibold">Total Calls</p>
            <p className="font-medium mt-1 text-slate-800">{student.callLogs?.length || 0}</p>
          </div>
        </div>
      </div>

      {showEdit && (
        <div className="bg-white rounded-xl border border-emerald-100 p-6 mb-6 shadow-sm">
          <h2 className="text-lg font-semibold text-emerald-900 mb-4">Update Student Information</h2>
          <form onSubmit={handleSaveEdit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Name</label>
              <input value={editForm.name} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} className="w-full border border-emerald-200 rounded-lg px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Phone</label>
              <input value={editForm.phone} onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })} className="w-full border border-emerald-200 rounded-lg px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
              <input value={editForm.email} onChange={(e) => setEditForm({ ...editForm, email: e.target.value })} className="w-full border border-emerald-200 rounded-lg px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Program</label>
              <input value={editForm.program} onChange={(e) => setEditForm({ ...editForm, program: e.target.value })} className="w-full border border-emerald-200 rounded-lg px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">University</label>
              <input value={editForm.university} onChange={(e) => setEditForm({ ...editForm, university: e.target.value })} className="w-full border border-emerald-200 rounded-lg px-3 py-2 text-sm" />
            </div>
            {user?.role === 'ADMIN' && (
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Department</label>
                <select value={editForm.departmentId} onChange={(e) => setEditForm({ ...editForm, departmentId: e.target.value })} className="w-full border border-emerald-200 rounded-lg px-3 py-2 text-sm">
                  {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                </select>
              </div>
            )}
            <div className="sm:col-span-2 flex gap-2">
              <button type="submit" disabled={submitting} className="bg-emerald-700 text-white px-6 py-2 rounded-lg text-sm hover:bg-emerald-800 disabled:opacity-50">
                Save Changes
              </button>
              <button type="button" onClick={() => setShowEdit(false)} className="text-slate-600 px-4 py-2 text-sm">Cancel</button>
            </div>
          </form>
        </div>
      )}

      {showForm && (
        <div className="bg-white rounded-xl border border-emerald-100 p-6 mb-6 shadow-sm">
          <h2 className="text-lg font-semibold text-emerald-900 mb-4">Log Call</h2>
          {error && <div className="bg-red-50 text-red-700 px-4 py-2 rounded-lg text-sm mb-4">{error}</div>}
          <form onSubmit={handleLogCall} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Outcome</label>
                <select value={form.outcome} onChange={(e) => setForm({ ...form, outcome: e.target.value })} className="w-full border border-emerald-200 rounded-lg px-3 py-2 text-sm" required>
                  {OUTCOMES.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Duration (minutes)</label>
                <input type="number" value={form.duration} onChange={(e) => setForm({ ...form, duration: e.target.value })} className="w-full border border-emerald-200 rounded-lg px-3 py-2 text-sm" min="0" />
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-sm font-medium">Notes</label>
                <button type="button" onClick={handlePolish} className="text-xs text-emerald-700 hover:underline">Polish with AI</button>
              </div>
              <textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} rows={3} className="w-full border border-emerald-200 rounded-lg px-3 py-2 text-sm" placeholder="Conversation notes..." />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Follow-up Date (optional)</label>
              <input type="date" value={form.followUpDate} onChange={(e) => setForm({ ...form, followUpDate: e.target.value })} className="border border-emerald-200 rounded-lg px-3 py-2 text-sm" />
            </div>
            <label className="flex items-center gap-2 text-sm text-emerald-800 cursor-pointer">
              <input type="checkbox" checked={form.markApplied} onChange={(e) => setForm({ ...form, markApplied: e.target.checked })} className="rounded border-emerald-300 text-emerald-700" />
              Student confirmed — move to Applied Students
            </label>
            <div className="flex gap-3">
              <button type="submit" disabled={submitting} className="bg-emerald-700 text-white px-6 py-2 rounded-lg text-sm hover:bg-emerald-800 disabled:opacity-50">
                {submitting ? 'Saving...' : 'Save Call Log'}
              </button>
              <button type="button" onClick={() => setShowForm(false)} className="text-slate-600 px-4 py-2 text-sm">Cancel</button>
            </div>
          </form>
        </div>
      )}

      {isIntern && (
        <div className="mb-6">
          <button onClick={handleDraft} className="text-sm text-emerald-700 hover:underline font-medium">
            Draft follow-up message with AI
          </button>
          {draftMessage && (
            <div className="mt-2 bg-emerald-50 border border-emerald-200 rounded-lg p-4 text-sm whitespace-pre-wrap text-slate-700">
              {draftMessage}
            </div>
          )}
        </div>
      )}

      <div className="bg-white rounded-xl border border-emerald-100 overflow-hidden shadow-sm">
        <div className="px-6 py-4 border-b border-emerald-100 bg-emerald-50/50">
          <h2 className="text-lg font-semibold text-emerald-900">Conversation History</h2>
        </div>
        {student.callLogs?.length === 0 ? (
          <div className="text-center py-10 text-slate-500 text-sm">No calls logged yet.</div>
        ) : (
          <div className="divide-y divide-emerald-50">
            {student.callLogs?.map((log) => (
              <div key={log.id} className="px-6 py-4 hover:bg-emerald-50/30">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className={`font-semibold text-sm px-2.5 py-0.5 rounded-full ${OUTCOME_STYLES[log.outcome]}`}>
                    {OUTCOMES.find((o) => o.value === log.outcome)?.label}
                  </span>
                  <span className="text-xs text-slate-500">
                    {new Date(log.calledAt).toLocaleString()} · {log.intern?.name}
                    {log.duration ? ` · ${log.duration} min` : ''}
                  </span>
                </div>
                {log.notes && <p className="text-sm text-slate-600 mt-2 leading-relaxed">{log.notes}</p>}
              </div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}