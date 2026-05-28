import React, { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import api from '../../api/axios';
import { Save, CheckSquare, Square, Users } from 'lucide-react';
import { SkeletonTable } from '../../components/Skeleton';
import { motion } from 'framer-motion';

const ManualAttendance = () => {
  const [classId, setClassId] = useState('');
  const [subject, setSubject] = useState('');
  const [term, setTerm] = useState('mid');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [students, setStudents] = useState([]);
  const [attendance, setAttendance] = useState({});
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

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
        setClassId(res.data[0].id);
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
        setSubject(res.data[0].name);
      } else {
        setSubject('');
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleClassChange = (e) => {
    const newClassId = e.target.value;
    setClassId(newClassId);
    fetchSubjects(newClassId);
  };

  useEffect(() => {
    if (classId && subject && term && date) {
      fetchData();
    }
  }, [classId, subject, term, date]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [studentsRes, attendanceRes] = await Promise.all([
        api.get(`/students?classId=${classId}`),
        api.get(`/attendance/records?classId=${classId}&subject=${subject}&term=${term}&date=${date}&limit=1000`)
      ]);
      
      setStudents(studentsRes.data);
      
      const initial = {};
      studentsRes.data.forEach(s => { initial[s.id] = 'absent'; });

      if (attendanceRes.data && attendanceRes.data.records) {
        attendanceRes.data.records.forEach(record => {
          if (record.studentId) initial[record.studentId] = record.status;
        });
      }
      
      setAttendance(initial);
    } catch (error) {
      toast.error('Failed to fetch students data');
    } finally {
      setLoading(false);
    }
  };

  const toggleStatus = (id) => {
    setAttendance(prev => ({
      ...prev,
      [id]: prev[id] === 'present' ? 'absent' : 'present'
    }));
  };

  const markAllPresent = () => {
    const updated = {};
    students.forEach(s => { updated[s.id] = 'present'; });
    setAttendance(updated);
  };

  const saveAttendance = async () => {
    if (!subject) return toast.error('Subject is required');
    if (students.length === 0) return toast.error('No students to save');
    
    setSaving(true);
    try {
      const records = Object.keys(attendance).map(id => ({
        studentId: parseInt(id),
        status: attendance[id]
      }));

      await api.post('/attendance/manual', { classId, subject, term, date, records });
      toast.success('Attendance saved successfully!');
    } catch (error) {
      toast.error('Failed to save attendance');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-8 relative z-10 h-full pb-20">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex justify-between items-end">
          <div>
            <h1 className="text-3xl font-extrabold text-white tracking-tight drop-shadow-md">Manual Attendance</h1>
            <p className="text-gray-400 mt-1 font-light">Mark attendance manually for any class.</p>
          </div>
          <div className="flex space-x-3">
            <button onClick={markAllPresent} className="px-4 py-2 bg-[#161b22]/70 backdrop-blur-xl border border-gray-700 text-white rounded-xl font-bold hover:bg-white/5 flex items-center shadow-[0_0_15px_rgba(0,0,0,0.5)] transition-all clickable">
              <CheckSquare size={18} className="mr-2 text-cyan-400" /> Mark All Present
            </button>
            <button disabled={saving} onClick={saveAttendance} className="px-6 py-2 bg-white text-black rounded-xl font-bold hover:bg-cyan-400 flex items-center shadow-[0_0_15px_rgba(255,255,255,0.2)] hover:shadow-[0_0_20px_rgba(6,182,212,0.6)] disabled:opacity-70 transition-all clickable">
              {saving ? <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin mr-2"></div> : <Save size={18} className="mr-2" />}
              Save Records
            </button>
          </div>
        </div>

        <div className="bg-[#161b22]/70 backdrop-blur-xl p-5 rounded-3xl border border-gray-700 shadow-[0_0_30px_rgba(0,0,0,0.5)] grid grid-cols-1 md:grid-cols-4 gap-4">
           <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Class</label>
            <select value={classId} onChange={handleClassChange} className="w-full bg-black/50 border border-gray-700 rounded-xl px-4 py-3 text-sm text-white focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 focus:outline-none transition-all">
              {classes.map(cls => <option key={cls.id} value={cls.id}>{cls.name}</option>)}
              {classes.length === 0 && <option value="" disabled>No classes found.</option>}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Subject</label>
            <select value={subject} onChange={e => setSubject(e.target.value)} className="w-full bg-black/50 border border-gray-700 rounded-xl px-4 py-3 text-sm text-white focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 focus:outline-none transition-all">
              {subjects.map(sub => <option key={sub.id} value={sub.name}>{sub.name}</option>)}
              {subjects.length === 0 && <option value="" disabled>No subjects found.</option>}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Term</label>
            <select value={term} onChange={e => setTerm(e.target.value)} className="w-full bg-black/50 border border-gray-700 rounded-xl px-4 py-3 text-sm text-white focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 focus:outline-none transition-all">
              <option value="mid">Mid Term</option>
              <option value="final">Final Term</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Date</label>
            <input type="date" value={date} onChange={e => setDate(e.target.value)} className="w-full bg-black/50 border border-gray-700 rounded-xl px-4 py-3 text-sm text-gray-300 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 focus:outline-none transition-all style-color-scheme-dark" />
          </div>
        </div>

        <div className="bg-[#161b22]/70 backdrop-blur-xl rounded-3xl border border-gray-700 shadow-[0_0_30px_rgba(0,0,0,0.5)] overflow-hidden">
          {loading ? (
            <SkeletonTable rows={5} columns={4} />
          ) : !classId || !subject ? (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-16 text-center text-gray-400 flex flex-col items-center justify-center">
              <div className="w-20 h-20 bg-cyan-500/10 rounded-2xl flex items-center justify-center mb-4 border border-cyan-500/20 shadow-[0_0_15px_rgba(6,182,212,0.2)]">
                <Users size={36} className="text-cyan-400" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">No Students Found</h3>
              <p className="text-sm max-w-md font-light">There are currently no students registered in this class. Please go to the 'Register Student' page to add students before marking attendance.</p>
            </motion.div>
          ) : (
            <table className="w-full text-left text-sm text-gray-300">
              <thead className="bg-black/30 text-xs uppercase font-bold text-white border-b border-gray-700 tracking-wider">
                <tr>
                  <th className="px-6 py-4 w-16">#</th>
                  <th className="px-6 py-4">Roll No</th>
                  <th className="px-6 py-4">Student Name</th>
                  <th className="px-6 py-4 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-700/50">
                {students.map((student, idx) => (
                  <tr key={student.id} className="hover:bg-white/5 transition-colors">
                    <td className="px-6 py-4 font-bold text-white">{idx + 1}</td>
                    <td className="px-6 py-4 text-gray-400">{student.rollNo}</td>
                    <td className="px-6 py-4 font-bold text-white">{student.name}</td>
                    <td className="px-6 py-4 text-center flex justify-center">
                      <button 
                        onClick={() => toggleStatus(student.id)}
                        className={`flex items-center space-x-1 px-3 py-1.5 rounded-lg text-xs font-bold transition-all w-24 justify-center clickable ${
                          attendance[student.id] === 'present' 
                            ? 'bg-green-500/10 text-green-400 border border-green-500/30 shadow-[0_0_10px_rgba(34,197,94,0.2)]' 
                            : 'bg-red-500/10 text-red-400 border border-red-500/30 shadow-[0_0_10px_rgba(239,68,68,0.2)]'
                        }`}
                      >
                        {attendance[student.id] === 'present' ? <CheckSquare size={14} /> : <Square size={14} />}
                        <span>{attendance[student.id] === 'present' ? 'Present' : 'Absent'}</span>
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
  );
};

export default ManualAttendance;
