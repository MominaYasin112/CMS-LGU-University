import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import lguLogo from '../assets/lgu-logo.svg';

export default function Layout({ children, reminders = 0 }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const isAdmin = user?.role === 'ADMIN';
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = isAdmin
    ? [
        { to: '/admin', label: 'Dashboard', icon: 'grid' },
        { to: '/students', label: 'Students', icon: 'users' },
        { to: '/applied', label: 'Applied Students', icon: 'check' },
        { to: '/uninterested', label: 'Uninterested', icon: 'x' },
        { to: '/followup', label: 'Follow-Up Today', icon: 'clock', badge: reminders },
        { to: '/conversations', label: 'Conversations', icon: 'chat' },
        { to: '/reports', label: 'Reports', icon: 'chart' },
        { to: '/upload', label: 'Upload Data', icon: 'upload' },
        { to: '/interns', label: 'Manage Interns', icon: 'briefcase' },
        { to: '/audit', label: 'Audit Logs', icon: 'list' },
      ]
    : [
        { to: '/intern', label: 'Dashboard', icon: 'grid' },
        { to: '/students', label: 'My Students', icon: 'users' },
        { to: '/applied', label: 'Applied Students', icon: 'check' },
        { to: '/uninterested', label: 'Uninterested', icon: 'x' },
        { to: '/followup', label: 'Follow-Up Today', icon: 'clock', badge: reminders },
        { to: '/conversations', label: 'Conversations', icon: 'chat' },
      ];

  const icons = {
    grid: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2H6a2 2 0 01-2-2v-4zM14 16a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2h-2a2 2 0 01-2-2v-4z" />
      </svg>
    ),
    users: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
      </svg>
    ),
    check: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    x: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    clock: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    chat: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
      </svg>
    ),
    chart: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
      </svg>
    ),
    upload: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
      </svg>
    ),
    briefcase: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
      </svg>
    ),
    list: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
      </svg>
    ),
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path) => {
    if (path === '/admin' || path === '/intern') return location.pathname === path;
    return location.pathname.startsWith(path);
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-emerald-900 text-emerald-50">
      <div className="h-20 flex items-center gap-3 px-5 bg-emerald-950 border-b border-emerald-800">
        <img src={lguLogo} alt="LGU University" className="w-11 h-11 object-contain rounded-full bg-white p-0.5 shrink-0" />
        <div className="min-w-0">
          <Link to={isAdmin ? '/admin' : '/intern'} className="text-sm font-bold text-white leading-tight block truncate">
            LGU University
          </Link>
          <span className="text-[10px] text-emerald-300 font-semibold tracking-widest uppercase">Admission CMS</span>
        </div>
      </div>

      <nav className="flex-1 py-4 px-3 space-y-0.5 overflow-y-auto">
        {navItems.map((item) => {
          const active = isActive(item.to);
          return (
            <Link
              key={item.to}
              to={item.to}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                active
                  ? 'bg-white text-emerald-900 shadow-sm'
                  : 'text-emerald-100 hover:bg-emerald-800 hover:text-white'
              }`}
            >
              <span className={active ? 'text-emerald-700' : 'text-emerald-300'}>{icons[item.icon]}</span>
              <span className="flex-1">{item.label}</span>
              {item.badge > 0 && (
                <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                  active ? 'bg-emerald-100 text-emerald-800' : 'bg-emerald-700 text-white'
                }`}>
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-emerald-800 bg-emerald-950/50">
        <div className="flex items-center gap-3 px-1 mb-3">
          <div className="w-9 h-9 rounded-full bg-emerald-700 flex items-center justify-center font-bold text-white text-sm shrink-0">
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-white truncate">{user?.name}</p>
            <p className="text-xs text-emerald-300">{isAdmin ? 'Administrator' : 'Intern'}</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-emerald-800 hover:bg-red-900/60 text-emerald-100 hover:text-red-100 rounded-lg text-sm font-medium transition-colors cursor-pointer border border-emerald-700"
        >
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-emerald-50/40">
      <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 z-20 shadow-xl">
        <SidebarContent />
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-30 md:hidden flex">
          <div className="fixed inset-0 bg-black/50" onClick={() => setMobileOpen(false)} />
          <div className="relative w-64 flex flex-col">
            <SidebarContent />
          </div>
        </div>
      )}

      <div className="flex-1 flex flex-col md:pl-64 min-w-0">
        <header className="h-14 flex items-center justify-between px-4 bg-white border-b border-emerald-100 md:hidden shrink-0">
          <button onClick={() => setMobileOpen(true)} className="p-2 rounded-lg text-emerald-800 hover:bg-emerald-50">
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          <div className="flex items-center gap-2">
            <img src={lguLogo} alt="LGU" className="w-8 h-8 rounded-full bg-white" />
            <span className="font-bold text-emerald-900 text-sm">LGU University</span>
          </div>
          <div className="w-10" />
        </header>

        <main className="flex-1 p-4 md:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>

        <footer className="py-3 text-center text-xs text-emerald-600/70 border-t border-emerald-100 bg-white">
          LGU University Admission CMS &copy; {new Date().getFullYear()}
        </footer>
      </div>
    </div>
  );
}
