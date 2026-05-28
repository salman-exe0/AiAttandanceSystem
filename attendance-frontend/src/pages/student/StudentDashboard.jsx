import React, { useState, useEffect } from 'react';
import StatCard from '../../components/StatCard';
import { BookOpen, CheckCircle, AlertTriangle } from 'lucide-react';
import { SkeletonTable } from '../../components/Skeleton';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';
import { motion } from 'framer-motion';

const StudentDashboard = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  
  const [data, setData] = useState({
    overall: 100,
    midTerm: 100,
    finalTerm: 100,
    subjects: []
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await api.get('/dashboard/student');
        setData(res.data);
      } catch (error) {
        console.error('Failed to fetch dashboard stats', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1, transition: { type: "spring", stiffness: 300, damping: 24 } }
  };

  return (
    <div className="p-8 relative z-10 h-full pb-20">
      <motion.div 
        className="max-w-6xl mx-auto space-y-8"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        
        <motion.div variants={itemVariants} className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-white tracking-tight drop-shadow-md">My Dashboard</h1>
            <p className="text-gray-400 mt-1 font-light">Monitor your academic progress and attendance status.</p>
          </div>
          {data?.overall < 75 && (
            <div className="bg-red-500/20 border border-red-500/50 text-red-400 px-4 py-2 rounded-xl flex items-center shadow-[0_0_15px_rgba(239,68,68,0.3)] animate-pulse">
              <AlertTriangle size={18} className="mr-2" />
              <span className="text-sm font-bold tracking-wide">CRITICAL: Attendance Below 75%</span>
            </div>
          )}
        </motion.div>

        {data.overall < 75 && (
          <motion.div variants={itemVariants} className="bg-red-500/10 border-l-4 border-red-500 p-6 rounded-r-2xl flex items-start shadow-[0_0_20px_rgba(239,68,68,0.2)] backdrop-blur-md">
            <AlertTriangle className="text-red-400 mt-0.5 mr-4 flex-shrink-0 drop-shadow-[0_0_5px_rgba(239,68,68,0.5)]" size={24} />
            <div>
              <h3 className="text-red-400 font-bold uppercase tracking-wider text-sm">Action Required</h3>
              <p className="text-gray-300 text-sm mt-1 font-mono">Your overall attendance is below 75%. You may be ineligible for final exams if it drops further.</p>
            </div>
          </motion.div>
        )}

        <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <StatCard 
            title="Overall Attendance" 
            value={`${data.overall}%`} 
            icon={<BookOpen size={28} />} 
            color={data.overall >= 75 ? "blue" : "red"} 
          />
          <StatCard 
            title="Mid Term Attendance" 
            value={`${data.midTerm}%`} 
            icon={<CheckCircle size={28} />} 
            color="green" 
          />
          <StatCard 
            title="Final Term Attendance" 
            value={`${data.finalTerm}%`} 
            icon={<CheckCircle size={28} />} 
            color="green" 
          />
        </motion.div>

        <motion.div variants={itemVariants} className="bg-[#161b22]/70 backdrop-blur-xl rounded-3xl border border-gray-700 shadow-[0_0_30px_rgba(0,0,0,0.5)] overflow-hidden">
          <div className="p-5 border-b border-gray-700 bg-black/30">
            <h3 className="font-bold text-white uppercase tracking-wider text-sm">Subject-wise Breakdown</h3>
          </div>
          <div className="overflow-x-auto">
            {loading ? (
              <SkeletonTable rows={3} columns={4} />
            ) : (
              <table className="w-full text-left text-sm text-gray-300">
                <thead className="bg-black/40 text-xs uppercase font-bold text-gray-400 border-b border-gray-700 tracking-wider">
                  <tr>
                    <th className="px-6 py-4">Subject Node</th>
                    <th className="px-6 py-4 text-center">Present</th>
                    <th className="px-6 py-4 text-center">Absent</th>
                    <th className="px-6 py-4 text-center">Health</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-700/50">
                  {data.subjects.length === 0 ? (
                    <tr>
                      <td colSpan="4" className="px-6 py-8 text-center text-gray-500 font-mono text-xs">No subject telemetry available</td>
                    </tr>
                  ) : (
                    data.subjects.map((sub, idx) => (
                      <motion.tr 
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.05 }}
                        key={idx} 
                        className="hover:bg-white/5 transition-colors"
                      >
                        <td className="px-6 py-4 font-bold text-white">{sub.subject}</td>
                        <td className="px-6 py-4 text-center font-bold text-green-400 drop-shadow-[0_0_5px_rgba(34,197,94,0.5)]">{sub.present}</td>
                        <td className="px-6 py-4 text-center font-bold text-red-400 drop-shadow-[0_0_5px_rgba(239,68,68,0.5)]">{sub.absent}</td>
                        <td className="px-6 py-4 text-center">
                          <span className={`inline-flex items-center px-3 py-1 rounded-lg text-xs font-bold ${
                            sub.percentage >= 75 ? 'bg-green-500/10 text-green-400 border border-green-500/30' : 'bg-red-500/10 text-red-400 border border-red-500/30 shadow-[0_0_10px_rgba(239,68,68,0.2)]'
                          }`}>
                            {sub.percentage}%
                            {sub.percentage < 75 && <AlertTriangle size={12} className="ml-1" />}
                          </span>
                        </td>
                      </motion.tr>
                    ))
                  )}
                </tbody>
              </table>
            )}
          </div>
        </motion.div>

      </motion.div>
    </div>
  );
};

export default StudentDashboard;
