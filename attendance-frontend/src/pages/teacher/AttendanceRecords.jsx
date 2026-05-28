import React, { useState, useEffect } from 'react';
import api from '../../api/axios';
import { Filter, Database } from 'lucide-react';
import { SkeletonTable } from '../../components/Skeleton';
import { toast } from 'react-hot-toast';
import { motion } from 'framer-motion';

const AttendanceRecords = () => {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({
    classId: '',
    subject: '',
    term: 'mid',
    date: ''
  });

  const [classes, setClasses] = useState([]);
  const [subjects, setSubjects] = useState([]);

  useEffect(() => {
    fetchClasses();
  }, []);

  const fetchClasses = async () => {
    try {
      const res = await api.get('/classes');
      setClasses(res.data);
      if (res.data.length > 0) {
        setFilters(prev => ({ ...prev, classId: res.data[0].id }));
        fetchSubjects(res.data[0].id);
      }
    } catch (error) {
      toast.error('Failed to fetch classes');
    }
  };

  const fetchSubjects = async (selectedClassId) => {
    try {
      const res = await api.get(`/classes/${selectedClassId}/subjects`);
      setSubjects(res.data);
      if (res.data.length > 0) {
        setFilters(prev => ({ ...prev, subject: res.data[0].name }));
      } else {
        setFilters(prev => ({ ...prev, subject: '' }));
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleClassChange = (e) => {
    const newClassId = e.target.value;
    setFilters(prev => ({ ...prev, classId: newClassId }));
    fetchSubjects(newClassId);
  };

  const fetchRecords = async () => {
    if (!filters.classId || !filters.subject) {
      toast.error('Please select class and subject');
      return;
    }
    setLoading(true);
    try {
      const query = new URLSearchParams(filters).toString();
      const res = await api.get(`/attendance/records?${query}`);
      setRecords(res.data.records || []);
    } catch (error) {
      toast.error('Failed to fetch records');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (filters.classId && filters.subject) {
      fetchRecords();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [classes.length, subjects.length]);

  return (
    <div className="p-8 relative z-10 h-full pb-20">
      <div className="max-w-6xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight drop-shadow-md">Database Records</h1>
          <p className="text-gray-400 mt-1 font-light">View and filter historical attendance telemetry.</p>
        </div>

        <div className="bg-[#161b22]/70 backdrop-blur-xl p-5 rounded-3xl border border-gray-700 shadow-[0_0_30px_rgba(0,0,0,0.5)]">
          <div className="flex flex-wrap gap-4 items-end">
            <div className="flex-1 min-w-[150px]">
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Class Target</label>
              <select value={filters.classId} onChange={handleClassChange} className="w-full bg-black/50 border border-gray-700 rounded-xl px-4 py-3 text-sm text-white focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 focus:outline-none transition-all">
                {classes.map(cls => <option key={cls.id} value={cls.id}>{cls.name}</option>)}
                {classes.length === 0 && <option value="" disabled>No classes found.</option>}
              </select>
            </div>
            <div className="flex-1 min-w-[150px]">
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Subject Node</label>
              <select value={filters.subject} onChange={e => setFilters({...filters, subject: e.target.value})} className="w-full bg-black/50 border border-gray-700 rounded-xl px-4 py-3 text-sm text-white focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 focus:outline-none transition-all">
                {subjects.map(sub => <option key={sub.id} value={sub.name}>{sub.name}</option>)}
                {subjects.length === 0 && <option value="" disabled>No subjects found.</option>}
              </select>
            </div>
            <div className="flex-1 min-w-[150px]">
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Term Phase</label>
              <select value={filters.term} onChange={e => setFilters({...filters, term: e.target.value})} className="w-full bg-black/50 border border-gray-700 rounded-xl px-4 py-3 text-sm text-white focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 focus:outline-none transition-all">
                <option value="mid">Mid Term</option>
                <option value="final">Final Term</option>
              </select>
            </div>
            <div className="flex-1 min-w-[150px]">
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Date Filter</label>
              <input type="date" value={filters.date} onChange={e => setFilters({...filters, date: e.target.value})} className="w-full bg-black/50 border border-gray-700 rounded-xl px-4 py-3 text-sm text-gray-300 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 focus:outline-none transition-all style-color-scheme-dark" />
            </div>
            <button onClick={fetchRecords} className="px-6 py-3 bg-white text-black rounded-xl font-bold hover:bg-cyan-400 flex items-center shadow-[0_0_15px_rgba(255,255,255,0.2)] hover:shadow-[0_0_20px_rgba(6,182,212,0.6)] transition-all h-[46px] clickable">
              <Filter size={18} className="mr-2" /> Execute Query
            </button>
          </div>
        </div>

        <motion.div className="bg-[#161b22]/70 backdrop-blur-xl rounded-3xl border border-gray-700 shadow-[0_0_30px_rgba(0,0,0,0.5)] overflow-hidden">
          <div className="overflow-x-auto">
            {loading ? (
              <SkeletonTable rows={5} columns={6} />
            ) : records.length === 0 ? (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-16 text-center text-gray-400 flex flex-col items-center justify-center">
              <div className="w-20 h-20 bg-cyan-500/10 rounded-2xl flex items-center justify-center mb-4 border border-cyan-500/20 shadow-[0_0_15px_rgba(6,182,212,0.2)]">
                <Database size={36} className="text-cyan-400" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">No Records Found</h3>
              <p className="text-sm max-w-md font-light">No attendance telemetry matches the current query parameters.</p>
            </motion.div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-gray-300">
                <thead className="bg-black/30 text-xs uppercase font-bold text-white border-b border-gray-700 tracking-wider">
                  <tr>
                    <th className="px-6 py-4">Roll No</th>
                    <th className="px-6 py-4">Name</th>
                    <th className="px-6 py-4">Subject</th>
                    <th className="px-6 py-4">Date</th>
                    <th className="px-6 py-4">Time</th>
                    <th className="px-6 py-4 text-center">Status</th>
                    <th className="px-6 py-4 text-center">Method</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-700/50">
                  {records.map((r, idx) => (
                    <motion.tr 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.02 }}
                      key={idx} 
                      className="hover:bg-white/5 transition-colors"
                    >
                      <td className="px-6 py-4 font-mono text-cyan-400">{r.rollNo}</td>
                      <td className="px-6 py-4 font-bold text-white">{r.name}</td>
                      <td className="px-6 py-4">{r.subject}</td>
                      <td className="px-6 py-4">{r.date}</td>
                      <td className="px-6 py-4 font-mono text-xs">{r.time}</td>
                      <td className="px-6 py-4 text-center">
                        <span className={`inline-flex px-3 py-1 rounded-lg text-xs font-bold ${r.status.toLowerCase() === 'present' ? 'bg-green-500/10 text-green-400 border border-green-500/30' : 'bg-red-500/10 text-red-400 border border-red-500/30'}`}>
                          {r.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center text-xs font-bold uppercase text-gray-500 tracking-wider">{r.method}</td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default AttendanceRecords;
