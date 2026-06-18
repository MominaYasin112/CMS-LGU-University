import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Register from './pages/Register';
import AcceptInvite from './pages/AcceptInvite';
import AdminDashboard from './pages/AdminDashboard';
import InternDashboard from './pages/InternDashboard';
import StudentList from './pages/StudentList';
import StudentDetail from './pages/StudentDetail';
import UploadStudents from './pages/UploadStudents';
import ManageInterns from './pages/ManageInterns';
import AuditLogs from './pages/AuditLogs';
import FollowUpList from './pages/FollowUpList';
import UninterestedList from './pages/UninterestedList';
import AppliedList from './pages/AppliedList';
import Conversations from './pages/Conversations';
import Reports from './pages/Reports';

function ProtectedRoute({ children, roles }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-slate-500">
        Loading...
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) {
    return <Navigate to={user.role === 'ADMIN' ? '/admin' : '/intern'} replace />;
  }

  return children;
}

function HomeRedirect() {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={user.role === 'ADMIN' ? '/admin' : '/intern'} replace />;
}

export default function App() {
  return (  // ← THIS WAS MISSING!
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/accept-invite" element={<AcceptInvite />} />
          <Route path="/" element={<HomeRedirect />} />

          <Route path="/admin" element={
            <ProtectedRoute roles={['ADMIN']}><AdminDashboard /></ProtectedRoute>
          } />
          <Route path="/intern" element={
            <ProtectedRoute roles={['INTERN']}><InternDashboard /></ProtectedRoute>
          } />
          <Route path="/students" element={
            <ProtectedRoute><StudentList /></ProtectedRoute>
          } />
          <Route path="/students/:id" element={
            <ProtectedRoute><StudentDetail /></ProtectedRoute>
          } />
          <Route path="/upload" element={
            <ProtectedRoute roles={['ADMIN']}><UploadStudents /></ProtectedRoute>
          } />
          <Route path="/interns" element={
            <ProtectedRoute roles={['ADMIN']}><ManageInterns /></ProtectedRoute>
          } />
          <Route path="/audit" element={
            <ProtectedRoute roles={['ADMIN']}><AuditLogs /></ProtectedRoute>
          } />
          <Route path="/followup" element={
            <ProtectedRoute roles={['ADMIN', 'INTERN']}><FollowUpList /></ProtectedRoute>
          } />
          <Route path="/uninterested" element={
            <ProtectedRoute roles={['ADMIN', 'INTERN']}><UninterestedList /></ProtectedRoute>
          } />
          <Route path="/applied" element={
            <ProtectedRoute roles={['ADMIN', 'INTERN']}><AppliedList /></ProtectedRoute>
          } />
          <Route path="/conversations" element={
            <ProtectedRoute roles={['ADMIN', 'INTERN']}><Conversations /></ProtectedRoute>
          } />
          <Route path="/reports" element={
            <ProtectedRoute roles={['ADMIN']}><Reports /></ProtectedRoute>
          } />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}