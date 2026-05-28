import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Sidebar from './Sidebar';
import Dashboard3D from './Dashboard3D';
import Cursor from './Cursor';

import CopilotChat from './CopilotChat';

const ProtectedRoute = ({ role }) => {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (role && user.role !== role) {
    return <Navigate to={`/${user.role}/dashboard`} replace />;
  }

  return (
    <div className="flex h-screen bg-[#0d1117] text-white font-sans overflow-hidden selection:bg-cyan-500/30">
      <Cursor variant="dashboard" />
      
      {/* Persistent 3D Background for all Dashboard Pages */}
      <Dashboard3D />

      {/* Floating Glass Sidebar */}
      <div className="relative z-10 h-full">
        <Sidebar />
      </div>

      {/* Main Content Area */}
      <main className="flex-1 relative z-10 h-full overflow-y-auto">
        <Outlet />
      </main>

      {/* NLP Copilot (Only for Teachers/Admins) */}
      {user.role === 'teacher' && <CopilotChat />}
    </div>
  );
};

export default ProtectedRoute;
