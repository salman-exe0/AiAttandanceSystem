import React, { useState, useEffect } from 'react';
import api from '../../api/axios';
import { Download, FileSpreadsheet } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { motion } from 'framer-motion';

const ExportAttendance = () => {
  const [filters, setFilters] = useState({
    classId: '',
    subject: '',
    term: 'mid',
    from: '',
    to: ''
  });
  
  const [classes, setClasses] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [downloading, setDownloading] = useState(false);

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

  const fetchSubjects = async (classId) => {
    try {
      const res = await api.get(`/classes/${classId}/subjects`);
      setSubjects(res.data);
      if (res.data.length > 0) {
        setFilters(prev => ({ ...prev, subject: res.data[0].name }));
      } else {
        setFilters(prev => ({ ...prev, subject: '' }));
      }
    } catch (error) {
      console.error('Failed to fetch subjects:', error);
    }
  };

  const handleClassChange = (e) => {
    const classId = e.target.value;
    setFilters(prev => ({ ...prev, classId }));
    fetchSubjects(classId);
  };

  const handleDownload = async () => {
    if (!filters.classId || !filters.subject || !filters.from || !filters.to) {
      toast.error("Please fill in all fields.");
      return;
    }

    setDownloading(true);
    try {
      const query = new URLSearchParams(filters).toString();
      const res = await api.get(`/attendance/export?${query}`, {
        responseType: 'blob'
      });
      
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `attendance_${filters.subject.replace(/ /g, '_')}_${filters.term}_${filters.from}_to_${filters.to}.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      console.error('Failed to download excel');
      toast.error('Failed to generate excel file');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="p-8 relative z-10 h-full pb-20 flex items-center justify-center">
      <motion.div 
        className="w-full max-w-3xl space-y-6"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
      >
        <div className="text-center mb-8">
          <h1 className="text-3xl font-extrabold text-white tracking-tight drop-shadow-md">Data Extraction</h1>
          <p className="text-gray-400 mt-2 font-light">Download a cross-tabulated matrix attendance report.</p>
        </div>

        <div className="bg-[#161b22]/70 backdrop-blur-xl p-10 rounded-3xl border border-gray-700 shadow-[0_0_50px_rgba(0,0,0,0.5)]">
          <div className="flex items-center justify-center mb-10">
            <div className="bg-green-500/10 p-5 rounded-2xl border border-green-500/30 shadow-[0_0_20px_rgba(34,197,94,0.3)]">
              <FileSpreadsheet size={48} className="text-green-400" />
            </div>
          </div>

          <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Class Target</label>
                <select 
                  value={filters.classId} 
                  onChange={handleClassChange} 
                  className="w-full bg-black/50 border border-gray-700 rounded-xl px-4 py-3 text-sm text-white focus:border-green-400 focus:ring-1 focus:ring-green-400 focus:outline-none transition-all"
                >
                  {classes.map(cls => <option key={cls.id} value={cls.id}>{cls.name}</option>)}
                  {classes.length === 0 && <option disabled value="">No classes found</option>}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Subject Node</label>
                <select 
                  value={filters.subject} 
                  onChange={e => setFilters({...filters, subject: e.target.value})} 
                  className="w-full bg-black/50 border border-gray-700 rounded-xl px-4 py-3 text-sm text-white focus:border-green-400 focus:ring-1 focus:ring-green-400 focus:outline-none transition-all"
                >
                  {subjects.map(sub => <option key={sub.id} value={sub.name}>{sub.name}</option>)}
                  {subjects.length === 0 && <option disabled value="">No subjects found</option>}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Term Phase</label>
                <select 
                  value={filters.term} 
                  onChange={e => setFilters({...filters, term: e.target.value})} 
                  className="w-full bg-black/50 border border-gray-700 rounded-xl px-4 py-3 text-sm text-white focus:border-green-400 focus:ring-1 focus:ring-green-400 focus:outline-none transition-all"
                >
                  <option value="mid">Mid Term</option>
                  <option value="final">Final Term</option>
                </select>
              </div>
              <div className="hidden md:block"></div>
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Initialize Date</label>
                <input type="date" required value={filters.from} onChange={e => setFilters({...filters, from: e.target.value})} className="w-full bg-black/50 border border-gray-700 rounded-xl px-4 py-3 text-sm text-gray-300 focus:border-green-400 focus:ring-1 focus:ring-green-400 focus:outline-none transition-all style-color-scheme-dark" />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Terminate Date</label>
                <input type="date" required value={filters.to} onChange={e => setFilters({...filters, to: e.target.value})} className="w-full bg-black/50 border border-gray-700 rounded-xl px-4 py-3 text-sm text-gray-300 focus:border-green-400 focus:ring-1 focus:ring-green-400 focus:outline-none transition-all style-color-scheme-dark" />
              </div>
            </div>

            <div className="pt-8 border-t border-gray-700 flex justify-center">
              <button 
                onClick={handleDownload} 
                disabled={downloading || !filters.from || !filters.to}
                className="w-full md:w-auto px-8 py-4 bg-transparent border border-green-500 text-green-400 rounded-xl font-extrabold hover:bg-green-500 hover:text-black shadow-[0_0_15px_rgba(34,197,94,0.2)] hover:shadow-[0_0_30px_rgba(34,197,94,0.6)] flex items-center justify-center disabled:opacity-50 transition-all uppercase tracking-widest clickable"
              >
                {downloading ? (
                  <div className="w-5 h-5 border-2 border-green-400 border-t-transparent rounded-full animate-spin mr-3"></div>
                ) : (
                  <Download size={20} className="mr-3" />
                )}
                Extract Matrix
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default ExportAttendance;
