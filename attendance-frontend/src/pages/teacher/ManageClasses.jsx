import React, { useState } from 'react';
import api from '../../api/axios';
import { toast } from 'react-hot-toast';
import { Plus, Book, BookOpen, ChevronDown, ChevronUp, FolderOpen, Users } from 'lucide-react';
import Skeleton from '../../components/Skeleton';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';

const ManageClasses = () => {
  const [newClassName, setNewClassName] = useState('');
  const [expandedClass, setExpandedClass] = useState(null);
  const [newSubjectName, setNewSubjectName] = useState('');
  
  const queryClient = useQueryClient();

  const { data: classes = [], isLoading: classesLoading } = useQuery({
    queryKey: ['classes'],
    queryFn: async () => {
      const res = await api.get('/classes');
      return res.data;
    }
  });

  const { data: subjects = [], isLoading: subjectsLoading } = useQuery({
    queryKey: ['subjects', expandedClass],
    queryFn: async () => {
      if (!expandedClass) return [];
      const res = await api.get(`/classes/${expandedClass}/subjects`);
      return res.data;
    },
    enabled: !!expandedClass
  });

  const { data: students = [], isLoading: studentsLoading } = useQuery({
    queryKey: ['students', expandedClass],
    queryFn: async () => {
      if (!expandedClass) return [];
      const res = await api.get(`/students?classId=${expandedClass}`);
      return res.data;
    },
    enabled: !!expandedClass
  });

  const createClassMutation = useMutation({
    mutationFn: async (name) => {
      const res = await api.post('/classes', { name });
      return res.data;
    },
    onSuccess: (data) => {
      toast.success(data.message);
      queryClient.invalidateQueries(['classes']);
      setNewClassName('');
    },
    onError: () => toast.error('Failed to create class')
  });

  const createSubjectMutation = useMutation({
    mutationFn: async ({ classId, name }) => {
      const res = await api.post(`/classes/${classId}/subjects`, { name });
      return res.data;
    },
    onSuccess: (data) => {
      toast.success(data.message);
      queryClient.invalidateQueries(['subjects', expandedClass]);
      setNewSubjectName('');
    },
    onError: () => toast.error('Failed to add subject')
  });

  const handleCreateClass = (e) => {
    e.preventDefault();
    if (!newClassName.trim()) return;
    createClassMutation.mutate(newClassName);
  };

  const toggleClass = (classId) => {
    setExpandedClass(expandedClass === classId ? null : classId);
  };

  const handleCreateSubject = (e, classId) => {
    e.preventDefault();
    if (!newSubjectName.trim()) return;
    createSubjectMutation.mutate({ classId, name: newSubjectName });
  };

  return (
    <div className="p-8 relative z-10 h-full pb-20">
      <motion.div 
        className="max-w-4xl mx-auto space-y-6"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight drop-shadow-md">Manage Classes & Subjects</h1>
          <p className="text-gray-400 mt-1 font-light">Create new classes and assign subjects to them.</p>
        </div>

        <div className="bg-[#161b22]/70 backdrop-blur-xl p-6 rounded-3xl border border-gray-700 shadow-[0_0_30px_rgba(0,0,0,0.5)]">
          <h2 className="text-lg font-bold text-white mb-4 flex items-center">
            <Book className="mr-2 text-cyan-400" size={20} /> Add New Class
          </h2>
          <form onSubmit={handleCreateClass} className="flex gap-4">
            <input 
              type="text" 
              value={newClassName}
              onChange={e => setNewClassName(e.target.value)}
              placeholder="e.g. BSCS-E1"
              className="flex-1 bg-black/50 border border-gray-700 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-500 transition-all focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 focus:outline-none"
              required
              disabled={createClassMutation.isLoading}
            />
            <button 
              type="submit" 
              disabled={createClassMutation.isLoading}
              className="px-6 py-3 bg-white text-black rounded-xl font-bold hover:bg-cyan-400 flex items-center shadow-[0_0_15px_rgba(255,255,255,0.2)] hover:shadow-[0_0_20px_rgba(6,182,212,0.6)] disabled:opacity-70 transition-all clickable"
            >
              {createClassMutation.isLoading ? (
                <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin mr-2"></div>
              ) : (
                <Plus size={18} className="mr-1" />
              )}
              Add Class
            </button>
          </form>
        </div>

        <div className="space-y-4">
          <h2 className="text-xl font-bold text-white">Your Classes</h2>
          {classesLoading ? (
            <div className="space-y-4">
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-16 w-full" />
            </div>
          ) : classes.length === 0 ? (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-[#161b22]/70 backdrop-blur-xl p-12 rounded-3xl border border-dashed border-gray-700 text-center flex flex-col items-center justify-center shadow-[0_0_20px_rgba(0,0,0,0.3)]"
            >
              <div className="w-20 h-20 bg-cyan-500/10 rounded-2xl flex items-center justify-center mb-4 border border-cyan-500/20 shadow-[0_0_15px_rgba(6,182,212,0.2)]">
                <FolderOpen size={36} className="text-cyan-400" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">No Classes Yet</h3>
              <p className="text-sm text-gray-400 max-w-sm font-light">You haven't created any classes. Create your first class above to start managing subjects.</p>
            </motion.div>
          ) : (
            classes.map((cls, idx) => (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                key={cls.id} 
                className="bg-[#161b22]/70 backdrop-blur-xl rounded-2xl border border-gray-700 shadow-[0_0_20px_rgba(0,0,0,0.5)] overflow-hidden"
              >
                <div 
                  className="p-5 flex justify-between items-center cursor-pointer hover:bg-white/5 transition-colors clickable"
                  onClick={() => toggleClass(cls.id)}
                >
                  <div>
                    <h3 className="text-lg font-bold text-white">{cls.name}</h3>
                    <p className="text-xs text-gray-400">Created: {cls.createdAt || 'N/A'}</p>
                  </div>
                  {expandedClass === cls.id ? <ChevronUp className="text-cyan-400" /> : <ChevronDown className="text-gray-500" />}
                </div>

                <AnimatePresence>
                  {expandedClass === cls.id && (
                    <motion.div 
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="p-5 border-t border-gray-700 bg-black/30">
                        <h4 className="text-sm font-bold text-white mb-4 flex items-center tracking-wider">
                          <BookOpen size={16} className="mr-2 text-cyan-400" /> SUBJECTS
                        </h4>
                        
                        {subjectsLoading ? (
                          <p className="text-sm text-gray-500 italic mb-4">Loading subjects...</p>
                        ) : (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
                            {subjects.length === 0 ? (
                              <p className="text-sm text-gray-500 italic col-span-2">No subjects added yet.</p>
                            ) : (
                              subjects.map(sub => (
                                <motion.div 
                                  initial={{ opacity: 0, scale: 0.95 }}
                                  animate={{ opacity: 1, scale: 1 }}
                                  key={sub.id} 
                                  className="bg-black/50 p-3 rounded-xl border border-gray-700 text-sm font-bold text-gray-300 flex justify-between items-center shadow-inner hover:border-cyan-500/50 transition-colors"
                                >
                                  {sub.name}
                                </motion.div>
                              ))
                            )}
                          </div>
                        )}

                        <form onSubmit={(e) => handleCreateSubject(e, cls.id)} className="flex gap-3 mb-6">
                          <input 
                            type="text" 
                            value={newSubjectName}
                            onChange={e => setNewSubjectName(e.target.value)}
                            placeholder="Add new subject (e.g. Data Structures)"
                            className="flex-1 border border-gray-700 bg-black/50 rounded-xl px-4 py-2 text-sm text-white placeholder-gray-500 transition-all focus:border-green-400 focus:ring-1 focus:ring-green-400 focus:outline-none"
                            required
                            disabled={createSubjectMutation.isLoading}
                          />
                          <button 
                            type="submit" 
                            disabled={createSubjectMutation.isLoading}
                            className="px-4 py-2 bg-transparent border border-green-500 text-green-400 rounded-xl text-sm font-bold hover:bg-green-500 hover:text-black hover:shadow-[0_0_15px_rgba(34,197,94,0.4)] disabled:opacity-70 transition-all flex items-center clickable"
                          >
                            {createSubjectMutation.isLoading ? (
                              <div className="w-4 h-4 border-2 border-green-400 border-t-transparent rounded-full animate-spin mr-2"></div>
                            ) : null}
                            Add Subject
                          </button>
                        </form>

                        <h4 className="text-sm font-bold text-white mb-4 flex items-center tracking-wider border-t border-gray-700 pt-4">
                          <Users size={16} className="mr-2 text-cyan-400" /> ENROLLED STUDENTS
                        </h4>

                        {studentsLoading ? (
                          <p className="text-sm text-gray-500 italic mb-4">Loading students...</p>
                        ) : (
                          <div className="space-y-2 mb-4">
                            {students.length === 0 ? (
                              <p className="text-sm text-gray-500 italic">No students registered in this class.</p>
                            ) : (
                              students.map(std => (
                                <div key={std.id} className="bg-black/50 p-3 rounded-xl border border-gray-700 flex justify-between items-center hover:bg-white/5 transition-colors">
                                  <div>
                                    <p className="text-sm font-bold text-white">{std.name}</p>
                                    <p className="text-xs text-cyan-400 font-mono mt-1">{std.rollNo}</p>
                                  </div>
                                  <div className="flex items-center space-x-3">
                                    <div className="text-right">
                                      <p className="text-xs text-gray-400">Risk Score</p>
                                      <p className={`text-sm font-bold ${std.riskScore > 25 ? 'text-red-400' : std.riskScore > 15 ? 'text-orange-400' : 'text-green-400'}`}>
                                        {std.riskScore}
                                      </p>
                                    </div>
                                    <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                                      std.riskStatus === 'Critical' ? 'bg-red-500/20 text-red-400 border border-red-500/50' : 
                                      std.riskStatus === 'At-Risk' ? 'bg-orange-500/20 text-orange-400 border border-orange-500/50' : 
                                      'bg-green-500/20 text-green-400 border border-green-500/50'
                                    }`}>
                                      {std.riskStatus}
                                    </span>
                                  </div>
                                </div>
                              ))
                            )}
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))
          )}
        </div>
      </motion.div>
    </div>
  );
};

export default ManageClasses;
