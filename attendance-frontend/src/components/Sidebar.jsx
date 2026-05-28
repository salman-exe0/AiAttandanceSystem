import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';
import { 
  Home, Camera, UserPlus, LogOut, LayoutDashboard, BookOpen, FileCheck, History, Download, ShieldAlert, Settings, Users
} from 'lucide-react';

const Sidebar = () => {
  const { logout, user } = useAuth();
  const { settings } = useSettings();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const adminLinks = [
    { to: '/admin/dashboard', icon: <ShieldAlert size={20} />, label: 'Admin Panel' },
    { to: '/admin/settings', icon: <Settings size={20} />, label: 'Global Settings' },
    { to: '/admin/teachers', icon: <Users size={20} />, label: 'Manage Teachers' },
  ];

  const teacherLinks = [
    { to: '/teacher/dashboard', icon: <LayoutDashboard size={20} />, label: 'Dashboard' },
    { to: '/teacher/classes', icon: <BookOpen size={20} />, label: 'Manage Classes' },
    { to: '/teacher/take-attendance', icon: <Camera size={20} />, label: 'Live Attendance' },
    { to: '/teacher/manual-attendance', icon: <FileCheck size={20} />, label: 'Manual Attendance' },
    { to: '/teacher/records', icon: <History size={20} />, label: 'Records' },
    { to: '/teacher/export', icon: <Download size={20} />, label: 'Export Data' },
    { to: '/teacher/register-student', icon: <UserPlus size={20} />, label: 'Register Student' },
  ];

  const studentLinks = [
    { to: '/student/dashboard', icon: <Home size={20} />, label: 'Dashboard' },
  ];

  let links = studentLinks;
  if (user?.role === 'teacher') links = teacherLinks;
  if (user?.role === 'admin') links = adminLinks;

  return (
    <div className="w-64 bg-[#161b22]/60 backdrop-blur-xl border-r border-gray-700 text-gray-300 min-h-screen flex flex-col transition-all duration-300 shadow-[10px_0_30px_rgba(0,0,0,0.5)] z-20 relative pointer-events-auto">
      {/* Logo Area */}
      <div className="p-6 border-b border-gray-700/50 flex items-center space-x-3">
        {settings?.app_logo_url ? (
          <img src={settings.app_logo_url} alt="Logo" className="w-8 h-8 object-contain" />
        ) : (
          <div className="p-2 bg-cyan-500/10 rounded-lg text-cyan-400 border border-cyan-500/20 shadow-[0_0_15px_rgba(6,182,212,0.3)]">
            <Camera size={24} />
          </div>
        )}
        <div className="font-extrabold text-white text-xl tracking-tight leading-tight">
          {settings?.app_name || (
            <>Atten<span className="text-cyan-400">Sys</span></>
          )}
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) =>
              `flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-300 clickable ${
                isActive
                  ? 'bg-cyan-500/10 text-white border border-cyan-500/30 shadow-[0_0_15px_rgba(6,182,212,0.2)]'
                  : 'hover:bg-white/5 hover:text-white border border-transparent'
              }`
            }
          >
            <span className={({ isActive }) => isActive ? "text-cyan-400" : "opacity-80"}>{link.icon}</span>
            <span className="font-semibold text-sm tracking-wide">{link.label}</span>
          </NavLink>
        ))}
      </nav>

      {/* User Info & Logout */}
      <div className="p-4 border-t border-gray-700/50">
        <div className="flex items-center space-x-3 px-4 py-3 mb-3 rounded-xl bg-black/40 border border-white/5">
          <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-cyan-500 to-green-500 flex items-center justify-center text-white font-bold text-sm shadow-[0_0_10px_rgba(34,197,94,0.4)]">
            {user?.name?.charAt(0)?.toUpperCase()}
          </div>
          <div className="flex-1 overflow-hidden">
            <p className="text-sm font-bold text-white truncate">{user?.name}</p>
            <p className="text-xs text-gray-400 truncate capitalize font-medium">{user?.role}</p>
          </div>
        </div>
        
        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center space-x-3 px-4 py-3 rounded-xl transition-all duration-300 hover:bg-red-500/10 hover:border-red-500/30 border border-transparent text-gray-400 hover:text-red-400 hover:shadow-[0_0_15px_rgba(239,68,68,0.2)] clickable"
        >
          <LogOut size={18} />
          <span className="font-bold text-sm">Terminate Session</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
