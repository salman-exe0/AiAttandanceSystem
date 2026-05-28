import React from 'react';
import StatCard from '../../components/StatCard';
import AlertBadge from '../../components/AlertBadge';
import { SkeletonCard } from '../../components/Skeleton';
import { Users, UserCheck, UserX, AlertTriangle, Activity } from 'lucide-react';
import {
  AreaChart, Area, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';
import api from '../../api/axios';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';

const fetchDashboardStats = async () => {
  const { data } = await api.get('/dashboard/stats');
  return data;
};

const fetchWeeklyData = async () => {
  const { data } = await api.get('/dashboard/weekly');
  return data;
};

const fetchShortStudents = async () => {
  const { data } = await api.get('/dashboard/short-attendance');
  return data;
};

const Dashboard = () => {
  const { data: stats, isLoading: statsLoading } = useQuery({ queryKey: ['dashboardStats'], queryFn: fetchDashboardStats });
  const { data: weeklyData, isLoading: weeklyLoading } = useQuery({ queryKey: ['weeklyData'], queryFn: fetchWeeklyData });
  const { data: shortStudents, isLoading: shortLoading } = useQuery({ queryKey: ['shortStudents'], queryFn: fetchShortStudents });

  const loading = statsLoading || weeklyLoading || shortLoading;

  if (loading) {
    return (
      <div className="p-8 relative z-10 h-full">
        <div className="max-w-7xl mx-auto space-y-8 pb-12">
          <div className="flex justify-between items-end">
            <div>
              <h1 className="text-3xl font-extrabold text-gray-700 tracking-tight drop-shadow-md">Loading...</h1>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <SkeletonCard />
            </div>
            <div>
              <SkeletonCard />
            </div>
          </div>
        </div>
      </div>
    );
  }

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1, transition: { type: "spring", stiffness: 300, damping: 24 } }
  };

  return (
    <div className="p-8 relative z-10 h-full">
      <motion.div 
        className="max-w-7xl mx-auto space-y-8 pb-12"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        
        {/* Header */}
        <motion.div variants={itemVariants} className="flex justify-between items-end">
          <div>
            <h1 className="text-3xl font-extrabold text-white tracking-tight drop-shadow-md">Dashboard Overview</h1>
            <p className="text-gray-400 mt-1 font-light">Welcome back. Here is today's attendance summary.</p>
          </div>
        </motion.div>

        {/* Stat Cards */}
        <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
          <StatCard title="Total Students" value={stats?.totalStudents || 0} icon={<Users size={28} />} color="blue" />
          <StatCard title="Present Today" value={stats?.presentToday || 0} icon={<UserCheck size={28} />} color="green" />
          <StatCard title="Absent Today" value={stats?.absentToday || 0} icon={<UserX size={28} />} color="red" />
          <StatCard title="Short Attendance" value={stats?.shortAttendance || 0} icon={<AlertTriangle size={28} />} color="orange" />
          <StatCard title="Avg Engagement" value={`${stats?.avgEngagement || 0}%`} icon={<Activity size={28} />} color="cyan" />
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Chart Area */}
          <motion.div variants={itemVariants} className="lg:col-span-2 bg-[#161b22]/70 backdrop-blur-xl p-6 rounded-3xl border border-gray-700 shadow-[0_0_30px_rgba(0,0,0,0.5)]">
            <h2 className="text-lg font-bold text-white mb-6">Weekly Attendance Trend</h2>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={weeklyData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                  <defs>
                    <linearGradient id="colorPresent" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#00E676" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="#00E676" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorAbsent" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#EF4444" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="#EF4444" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#374151" />
                  <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#9CA3AF', fontSize: 12 }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#9CA3AF', fontSize: 12 }} dx={-10} />
                  <Tooltip 
                    cursor={{ stroke: '#4B5563', strokeWidth: 1, strokeDasharray: '4 4' }}
                    contentStyle={{ borderRadius: '12px', border: '1px solid #374151', backgroundColor: 'rgba(22, 27, 34, 0.9)', color: '#fff' }}
                  />
                  <Area type="monotone" dataKey="present" stroke="#00E676" strokeWidth={3} fillOpacity={1} fill="url(#colorPresent)" name="Present" />
                  <Area type="monotone" dataKey="absent" stroke="#EF4444" strokeWidth={3} fillOpacity={1} fill="url(#colorAbsent)" name="Absent" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          {/* Term Summary / Short Attendance List */}
          <motion.div variants={itemVariants} className="space-y-8 h-full flex flex-col">
            <div className="bg-[#161b22]/70 backdrop-blur-xl p-6 rounded-3xl border border-gray-700 shadow-[0_0_30px_rgba(0,0,0,0.5)] flex items-center justify-between h-40 relative overflow-hidden shrink-0">
              <div className="absolute top-[-20%] right-[-10%] w-[50%] h-[150%] bg-gradient-to-l from-cyan-500/10 to-transparent rounded-full pointer-events-none transform -rotate-12"></div>
              <div>
                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Term Health</h3>
                <div className="flex items-end space-x-2">
                  <span className="text-4xl font-extrabold text-white drop-shadow-lg">82%</span>
                </div>
              </div>
              <div className="w-24 h-24 drop-shadow-[0_0_15px_rgba(0,230,118,0.5)]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={[{ name: 'Present', value: 82 }, { name: 'Absent', value: 18 }]} cx="50%" cy="50%" innerRadius={25} outerRadius={40} paddingAngle={5} dataKey="value" stroke="none">
                      <Cell fill="#00E676" />
                      <Cell fill="#374151" />
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-[#161b22]/70 backdrop-blur-xl rounded-3xl border border-gray-700 shadow-[0_0_30px_rgba(0,0,0,0.5)] overflow-hidden flex flex-col flex-1 min-h-[300px]">
              <div className="p-5 border-b border-gray-700 bg-black/20 shrink-0">
                <h3 className="font-bold text-white flex items-center">
                  <AlertTriangle size={18} className="text-orange-400 mr-2" />
                  Action Required
                </h3>
                <p className="text-xs text-gray-400 mt-1">Students below 75% attendance</p>
              </div>
              <div className="flex-1 overflow-y-auto p-2 clickable">
                {(!shortStudents || shortStudents.length === 0) ? (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center justify-center h-full text-center p-4">
                    <div className="w-10 h-10 rounded-full bg-green-500/10 flex items-center justify-center mb-2 shadow-[0_0_10px_rgba(34,197,94,0.3)]">
                      <UserCheck size={20} className="text-green-400" />
                    </div>
                    <p className="text-sm text-gray-400">All students are above 75%.</p>
                  </motion.div>
                ) : (
                  <ul className="divide-y divide-gray-700/50">
                    {shortStudents.map((student, idx) => (
                      <motion.li initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: idx * 0.05 }} key={idx} className="p-3 hover:bg-white/5 rounded-xl transition-colors flex items-center justify-between group">
                        <div>
                          <p className="text-sm font-bold text-white">{student.name}</p>
                          <p className="text-xs text-gray-400">{student.rollNo}</p>
                        </div>
                        <div className="flex flex-col items-end">
                          <span className="text-sm font-extrabold text-red-400 drop-shadow-[0_0_5px_rgba(239,68,68,0.5)]">{student.percentage}%</span>
                          <span className="text-[10px] uppercase font-bold text-orange-400 mt-1">Warning</span>
                        </div>
                      </motion.li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </motion.div>

        </div>
      </motion.div>
    </div>
  );
};

export default Dashboard;
