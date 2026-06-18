import { useState } from 'react';
import Layout from '../components/Layout';
import { api } from '../api/client';

export default function UploadStudents() {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleDownloadTemplate = () => {
    api.download('/api/upload/template', 'student_upload_template.xlsx');
  };

  const handlePreview = async () => {
    if (!file) return;
    setLoading(true);
    setError('');
    setSuccess('');
    const formData = new FormData();
    formData.append('file', file);
    try {
      const data = await api.upload('/api/upload/students/preview', formData);
      setPreview(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleConfirm = async () => {
    if (!file) return;
    setLoading(true);
    setError('');
    const formData = new FormData();
    formData.append('file', file);
    try {
      const data = await api.upload('/api/upload/students', formData);
      setSuccess(data.message);
      setPreview(null);
      setFile(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <h1 className="text-2xl font-bold text-slate-900 mb-6">Upload Student Data</h1>

      <div className="bg-white rounded-xl border border-slate-200 p-6 mb-6">
        <h2 className="text-lg font-semibold mb-2">Step 1: Download Template</h2>
        <p className="text-slate-600 text-sm mb-4">
          Download the Excel template, fill in student details (Name, Phone, Email, Program, Department), then upload.
        </p>
        <button onClick={handleDownloadTemplate} className="bg-slate-700 text-white px-4 py-2 rounded-lg text-sm hover:bg-slate-800">
          Download Excel Template
        </button>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-6 mb-6">
        <h2 className="text-lg font-semibold mb-4">Step 2: Upload File</h2>

        {error && <div className="bg-red-50 text-red-700 px-4 py-3 rounded-lg text-sm mb-4">{error}</div>}
        {success && <div className="bg-green-50 text-green-700 px-4 py-3 rounded-lg text-sm mb-4">{success}</div>}

        <div className="border-2 border-dashed border-slate-300 rounded-xl p-8 text-center">
          <input
            type="file"
            accept=".xlsx,.xls,.csv"
            onChange={(e) => { setFile(e.target.files[0]); setPreview(null); setSuccess(''); }}
            className="mb-4"
          />
          {file && <p className="text-sm text-slate-600 mb-4">Selected: {file.name}</p>}
          <button
            onClick={handlePreview}
            disabled={!file || loading}
            className="bg-indigo-600 text-white px-6 py-2 rounded-lg text-sm hover:bg-indigo-700 disabled:opacity-50"
          >
            {loading ? 'Processing...' : 'Preview Upload'}
          </button>
        </div>
      </div>

      {preview && (
        <div className="bg-white rounded-xl border border-slate-200 p-6">
          <h2 className="text-lg font-semibold mb-2">Step 3: Confirm Import</h2>
          <p className="text-sm text-slate-600 mb-4">
            {preview.validRows} of {preview.totalRows} rows are valid.
            {preview.errors.length > 0 && ` ${preview.errors.length} rows have errors and will be skipped.`}
          </p>

          <div className="overflow-x-auto mb-4">
            <table className="w-full text-sm">
              <thead className="bg-slate-50">
                <tr>
                  <th className="text-left px-4 py-2">Row</th>
                  <th className="text-left px-4 py-2">Name</th>
                  <th className="text-left px-4 py-2">Phone</th>
                  <th className="text-left px-4 py-2">Program</th>
                  <th className="text-left px-4 py-2">Department</th>
                  <th className="text-left px-4 py-2">Status</th>
                </tr>
              </thead>
              <tbody>
                {preview.preview.map((row) => (
                  <tr key={row.rowNumber} className="border-t border-slate-100">
                    <td className="px-4 py-2">{row.rowNumber}</td>
                    <td className="px-4 py-2">{row.name}</td>
                    <td className="px-4 py-2">{row.phone}</td>
                    <td className="px-4 py-2">{row.program}</td>
                    <td className="px-4 py-2">{row.department}</td>
                    <td className="px-4 py-2">
                      {row.errors.length > 0 ? (
                        <span className="text-red-600 text-xs">{row.errors.join(', ')}</span>
                      ) : (
                        <span className="text-green-600 text-xs">Valid</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <button
            onClick={handleConfirm}
            disabled={loading || preview.validRows === 0}
            className="bg-green-600 text-white px-6 py-2 rounded-lg text-sm hover:bg-green-700 disabled:opacity-50"
          >
            {loading ? 'Importing...' : `Confirm Import (${preview.validRows} students)`}
          </button>
        </div>
      )}
    </Layout>
  );
}
