import React, { useState, useEffect } from 'react';
import { Trash2, Plus, UserPlus } from 'lucide-react';
import { toast } from 'react-hot-toast';
import api from '../../api/axios';
import { SkeletonTable } from '../../components/Skeleton';
import { motion, AnimatePresence } from 'framer-motion';

const ManageTeachers = () => {
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: ''
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchTeachers();
  }, []);

  const fetchTeachers = async () => {
    try {
      const res = await api.get('/admin/teachers');
      setTeachers(res.data);
    } catch (error) {
      toast.error('Failed to fetch teachers');
    } finally {
      setLoading(false);
    }
  };

  const handleAddTeacher = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/admin/teachers', formData);
      toast.success('Teacher added successfully');
      setShowModal(false);
      setFormData({ name: '', email: '', password: '' });
      fetchTeachers();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to add teacher');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this teacher? This cannot be undone.')) return;
    
    try {
      await api.delete(`/admin/teachers/${id}`);
      toast.success('Teacher deleted');
      fetchTeachers();
    } catch (error) {
      toast.error('Failed to delete teacher');
    }
  };

  return (
    <div className="p-8 relative z-10 h-full">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex justify-between items-end">
          <div>
            <h1 className="text-3xl font-extrabold text-white tracking-tight drop-shadow-md">Manage Teachers</h1>
            <p className="text-gray-400 mt-1 font-light">Register new teachers and manage access.</p>
          </div>
          <button onClick={() => setShowModal(true)} className="px-5 py-2.5 bg-cyan-500 text-black rounded-xl font-bold hover:bg-cyan-400 flex items-center shadow-[0_0_15px_rgba(6,182,212,0.3)] hover:shadow-[0_0_20px_rgba(6,182,212,0.5)] transition-all clickable">
            <Plus size={18} className="mr-2" /> Add Teacher
          </button>
        </div>

        <div className="bg-[#161b22]/70 backdrop-blur-xl rounded-3xl border border-gray-700 shadow-[0_0_30px_rgba(0,0,0,0.5)] overflow-hidden">
          <div className="overflow-x-auto">
            {loading ? (
              <SkeletonTable rows={5} columns={4} />
            ) : teachers.length === 0 ? (
              <div className="p-16 text-center text-gray-400 flex flex-col items-center justify-center">
                <div className="w-20 h-20 bg-cyan-500/10 rounded-2xl flex items-center justify-center mb-4 border border-cyan-500/20">
                  <UserPlus size={36} className="text-cyan-400" />
                </div>
                <h3 className="text-xl font-bold text-white mb-2">No Teachers Found</h3>
                <p className="text-sm max-w-md font-light">Click "Add Teacher" to register a new faculty member.</p>
              </div>
            ) : (
              <table className="w-full text-left text-sm text-gray-300">
                <thead className="bg-black/30 text-xs uppercase font-bold text-white border-b border-gray-700 tracking-wider">
                  <tr>
                    <th className="px-6 py-4">ID</th>
                    <th className="px-6 py-4">Name</th>
                    <th className="px-6 py-4">Email</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-700/50">
                  {teachers.map((teacher, idx) => (
                    <tr key={teacher.id} className="hover:bg-white/5 transition-colors">
                      <td className="px-6 py-4 font-mono text-cyan-400">#{teacher.id}</td>
                      <td className="px-6 py-4 font-bold text-white">{teacher.name}</td>
                      <td className="px-6 py-4">{teacher.email}</td>
                      <td className="px-6 py-4 text-right">
                        <button onClick={() => handleDelete(teacher.id)} className="p-2 bg-red-500/10 text-red-400 rounded-lg hover:bg-red-500 hover:text-white transition-all clickable ml-auto block">
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>

      <AnimatePresence>
        {showModal && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-[#161b22] border border-gray-700 p-8 rounded-3xl w-full max-w-md shadow-[0_0_50px_rgba(0,0,0,0.5)] relative overflow-hidden"
            >
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-cyan-400 to-purple-500"></div>
              <h2 className="text-2xl font-bold text-white mb-6">Add New Teacher</h2>
              
              <form onSubmit={handleAddTeacher} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Full Name</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={e => setFormData({...formData, name: e.target.value})}
                    className="w-full bg-black/50 border border-gray-700 rounded-xl px-4 py-3 text-sm text-white focus:border-cyan-400 focus:outline-none transition-all"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Email Address</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={e => setFormData({...formData, email: e.target.value})}
                    className="w-full bg-black/50 border border-gray-700 rounded-xl px-4 py-3 text-sm text-white focus:border-cyan-400 focus:outline-none transition-all"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Temporary Password</label>
                  <input
                    type="text"
                    value={formData.password}
                    onChange={e => setFormData({...formData, password: e.target.value})}
                    className="w-full bg-black/50 border border-gray-700 rounded-xl px-4 py-3 text-sm text-white focus:border-cyan-400 focus:outline-none transition-all"
                    required
                  />
                </div>
                
                <div className="flex space-x-3 pt-4">
                  <button type="button" onClick={() => setShowModal(false)} className="flex-1 px-4 py-3 border border-gray-700 text-white rounded-xl font-bold hover:bg-white/5 transition-all clickable">
                    Cancel
                  </button>
                  <button disabled={saving} type="submit" className="flex-1 px-4 py-3 bg-cyan-500 text-black rounded-xl font-bold hover:bg-cyan-400 flex items-center justify-center shadow-[0_0_15px_rgba(6,182,212,0.4)] transition-all clickable disabled:opacity-70">
                    {saving ? <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin"></div> : 'Add Teacher'}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ManageTeachers;
