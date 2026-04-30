import { Outlet, NavLink, useNavigate } from 'react-router';
import {
  FileText,
  BarChart3,
  Users,
  Briefcase,
  Dna,
  Moon,
  Sun,
  LayoutDashboard,
  Search,
  PlusCircle,
  ClipboardList,
  TrendingUp,
  Shield,
  MessageSquare,
  Handshake,
  Clock,
  UserCog,
  Building
} from 'lucide-react';
import { useContext } from "react";
import { AppContext } from "../context/AppContext";
import { useAuth } from '../context/AuthContext';

/* ── Per-role navigation items ── */

const studentNav = [
  { path: '/',             label: 'Dashboard',      icon: LayoutDashboard },
  { path: '/jobs',         label: 'Job Listings',   icon: Briefcase },
  { path: '/applications', label: 'My Applications',icon: FileText },
  { path: '/analytics',    label: 'Skill Analyzer', icon: BarChart3 },
  { path: '/profile',      label: 'Profile DNA',    icon: Dna },
  { path: '/community',    label: 'Community',      icon: Users },
];

const recruiterNav = [
  { path: '/recruiter',           label: 'Dashboard',         icon: LayoutDashboard },
  { path: '/recruiter/post-job',  label: 'Post a Job',        icon: PlusCircle },
  { path: '/recruiter/manage-jobs', label: 'Manage Jobs',     icon: Briefcase },
  { path: '/recruiter/applications', label: 'Applications',   icon: ClipboardList },
  { path: '/recruiter/candidates',   label: 'Candidate Search', icon: Search },
  { path: '/recruiter/analytics',    label: 'Hiring Analytics', icon: TrendingUp },
];

const adminNav = [
  { path: '/admin',                label: 'Dashboard',         icon: LayoutDashboard },
  { path: '/admin/students',       label: 'Student Manager',   icon: Users },
  { path: '/admin/companies',      label: 'Company Manager',   icon: Building },
  { path: '/admin/applications',   label: 'All Applications',  icon: ClipboardList },
  { path: '/admin/jobs',           label: 'Job Oversight',     icon: Briefcase },
  { path: '/admin/reports',        label: 'Placement Reports', icon: BarChart3 },
  { path: '/admin/settings',       label: 'System Settings',   icon: UserCog },
];

function getNavForRole(role?: string) {
  switch (role) {
    case 'recruiter': return recruiterNav;
    case 'admin':     return adminNav;
    default:          return studentNav;
  }
}

export function Layout() {
  const { highContrast, toggleContrast } = useContext(AppContext);
  const { logout, user } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = getNavForRole(user?.role);

  const roleLabel: Record<string, string> = {
    student: '🎓 Student',
    recruiter: '💼 Recruiter',
    admin: '🛡️ Admin',
  };

  return (
    <div className={`min-h-screen ${highContrast ? 'bg-black' : 'bg-gradient-to-br from-slate-950 via-blue-950 to-purple-950'}`}>
      {/* Desktop Sidebar - Hidden on mobile */}
      <aside className="fixed left-0 top-0 h-full w-20 backdrop-blur-xl bg-white/5 border-r border-white/10 z-50 hidden md:flex flex-col items-center py-6 gap-8">
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
          <Dna className="w-7 h-7 text-white" />
        </div>

        <nav className="flex flex-col gap-3 overflow-y-auto flex-1 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/' || item.path === '/recruiter' || item.path === '/admin'}
              className={({ isActive }) =>
                `group relative p-3 rounded-xl transition-all duration-300 ${
                  isActive
                    ? 'bg-gradient-to-br from-blue-500/30 to-purple-600/30'
                    : 'hover:bg-white/10'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <item.icon
                    className={`w-6 h-6 transition-colors ${
                      isActive ? 'text-blue-400' : 'text-gray-400 group-hover:text-white'
                    }`}
                  />
                  <div className="absolute left-full ml-4 px-3 py-2 rounded-lg bg-slate-900/90 text-white text-sm whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-50">
                    {item.label}
                  </div>
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="mt-auto flex flex-col items-center gap-4 pb-6">
          {user && (
            <div className="text-center text-xs text-gray-400 px-2">
              <div className="text-lg">{user.avatar}</div>
              <div className="font-medium">{roleLabel[user.role] || user.role}</div>
            </div>
          )}

          <button
            onClick={toggleContrast}
            className="p-3 rounded-xl hover:bg-white/10 transition-all"
            aria-label="Toggle high contrast mode"
          >
            {highContrast ? (
              <Sun className="w-6 h-6 text-yellow-400" />
            ) : (
              <Moon className="w-6 h-6 text-gray-400" />
            )}
          </button>

          <button
            onClick={handleLogout}
            className="px-2 py-2 rounded-xl hover:bg-white/10 transition-all text-xs text-gray-400 hover:text-white"
            aria-label="Logout"
          >
            Logout
          </button>
        </div>
      </aside>

      {/* Mobile Bottom Navigation - Only visible on small screens */}
      <nav className="fixed bottom-0 left-0 right-0 h-16 backdrop-blur-xl bg-white/5 border-t border-white/10 z-50 flex items-center justify-around px-2 md:hidden">
        {navItems.slice(0, 5).map((item) => ( // Show first 5 items on mobile
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/' || item.path === '/recruiter' || item.path === '/admin'}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center p-2 rounded-lg transition-all ${
                isActive ? 'text-blue-400' : 'text-gray-400'
              }`
            }
          >
            <item.icon className="w-6 h-6" />
            <span className="text-[10px] mt-1">{item.label}</span>
          </NavLink>
        ))}
        {/* Simple Logout/More button for mobile */}
        <button onClick={handleLogout} className="flex flex-col items-center justify-center p-2 text-gray-400">
           <UserCog className="w-6 h-6" />
           <span className="text-[10px] mt-1">Logout</span>
        </button>
      </nav>

      <main className="md:ml-20 min-h-screen pb-20 md:pb-0">
        <Outlet />
      </main>
    </div>
  );
}
