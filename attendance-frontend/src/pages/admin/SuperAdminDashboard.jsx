import React from 'react';
import { Settings, Users, ShieldAlert } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const SuperAdminDashboard = () => {
  return (
    <div className="p-8 relative z-10 h-full">
      <div className="max-w-7xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight drop-shadow-md">Super Admin Panel</h1>
          <p className="text-gray-400 mt-1 font-light">Global configurations and user management.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Link to="/admin/settings">
            <motion.div whileHover={{ y: -5 }} className="bg-[#161b22]/70 backdrop-blur-xl p-8 rounded-3xl border border-gray-700 shadow-[0_0_30px_rgba(0,0,0,0.5)] cursor-pointer clickable group">
              <div className="w-16 h-16 bg-cyan-500/10 rounded-2xl flex items-center justify-center mb-6 border border-cyan-500/20 group-hover:bg-cyan-500/20 transition-all">
                <Settings size={32} className="text-cyan-400" />
              </div>
              <h2 className="text-2xl font-bold text-white mb-2">Global Settings</h2>
              <p className="text-gray-400 font-light">Change the application name, logo, and theme colors globally.</p>
            </motion.div>
          </Link>

          <Link to="/admin/teachers">
            <motion.div whileHover={{ y: -5 }} className="bg-[#161b22]/70 backdrop-blur-xl p-8 rounded-3xl border border-gray-700 shadow-[0_0_30px_rgba(0,0,0,0.5)] cursor-pointer clickable group">
              <div className="w-16 h-16 bg-purple-500/10 rounded-2xl flex items-center justify-center mb-6 border border-purple-500/20 group-hover:bg-purple-500/20 transition-all">
                <Users size={32} className="text-purple-400" />
              </div>
              <h2 className="text-2xl font-bold text-white mb-2">Manage Teachers</h2>
              <p className="text-gray-400 font-light">Add new teacher accounts or remove existing ones from the system.</p>
            </motion.div>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default SuperAdminDashboard;
