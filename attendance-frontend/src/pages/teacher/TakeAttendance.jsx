import React, { useState, useRef, useCallback, useEffect } from 'react';
import Webcam from 'react-webcam';
import api from '../../api/axios';
import { toast } from 'react-hot-toast';
import { Play, Square, Camera, CheckCircle2, Loader2, Users } from 'lucide-react';
import { motion } from 'framer-motion';

const TakeAttendance = () => {
  const [sessionActive, setSessionActive] = useState(false);
  const [classId, setClassId] = useState(''); 
  const [subject, setSubject] = useState('');
  const [term, setTerm] = useState('mid');
  const [attendanceList, setAttendanceList] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);
  
  const [classes, setClasses] = useState([]);
  const [subjects, setSubjects] = useState([]);

  const webcamRef = useRef(null);
  const intervalRef = useRef(null);
  const notifiedRef = useRef(new Set());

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

  const startSession = () => {
    if (!classId || !subject) {
      toast.error('Please select class and subject first');
      return;
    }
    setSessionActive(true);
    notifiedRef.current.clear();
    toast.success('Attendance session started');
  };

  const endSession = async () => {
    setSessionActive(false);
    notifiedRef.current.clear();
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    
    if (attendanceList.length === 0) {
      toast.success('Session ended. No students were marked present.');
      return;
    }

    try {
      const records = attendanceList.map(item => ({ 
        studentId: item.studentId, 
        status: 'present',
        engagementScore: item.engagementScore 
      }));
      const today = new Date().toISOString().split('T')[0];
      
      await api.post('/attendance/end-session', {
        records,
        classId,
        subject,
        term,
        date: today
      });
      toast.success(`Session ended and ${attendanceList.length} records saved successfully!`);
      setAttendanceList([]); 
    } catch (error) {
      toast.error('Failed to save session attendance to database');
    }
  };

  const captureAndRecognize = useCallback(async () => {
    if (!webcamRef.current) return;
    
    const imageSrc = webcamRef.current.getScreenshot();
    if (!imageSrc) return;

    try {
      setIsProcessing(true);
      const res = await api.post('/attendance/recognize', {
        image: imageSrc,
        classId,
        term,
        subject
      });

      if (res.data.recognized && res.data.students) {
        res.data.students.forEach(student => {
          if (student.alreadyMarked) {
            if (!notifiedRef.current.has(student.studentId)) {
              toast.error(`${student.name} attendance is already taken!`);
              notifiedRef.current.add(student.studentId);
            }
          } else {
            setAttendanceList(prev => {
              if (!prev.find(item => item.studentId === student.studentId)) {
                toast.success(`${student.name} marked present`);
                return [student, ...prev];
              }
              return prev;
            });
          }
        });
      } else if (res.data.message === "No students enrolled yet") {
        if (!notifiedRef.current.has('no_students_enrolled')) {
          toast.error("No students enrolled yet. Please register a student with a face photo first!", { id: 'enrollment_alert' });
          notifiedRef.current.add('no_students_enrolled');
        }
      } else if (res.data.message?.includes('Spoofing')) {
        toast.error(res.data.message, { id: 'spoofing_alert' });
      }
    } catch (error) {
      console.error('Recognition error:', error);
    } finally {
      setIsProcessing(false);
    }
  }, [classId, term, subject]);

  useEffect(() => {
    if (sessionActive) {
      intervalRef.current = setInterval(() => {
        captureAndRecognize();
      }, 3000);
    } else if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    return () => clearInterval(intervalRef.current);
  }, [sessionActive, captureAndRecognize]);

  return (
    <div className="p-8 relative z-10 h-full pb-20">
      <div className="max-w-6xl mx-auto space-y-6">
        
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-extrabold text-white tracking-tight drop-shadow-md">Live Attendance</h1>
            <p className="text-gray-400 mt-1 font-light">Automatic facial recognition pipeline</p>
          </div>
          {!sessionActive ? (
            <button 
              onClick={startSession}
              className="flex items-center px-6 py-3 bg-white text-black rounded-xl hover:bg-cyan-400 transition-all font-bold shadow-[0_0_15px_rgba(255,255,255,0.2)] hover:shadow-[0_0_20px_rgba(6,182,212,0.6)] clickable"
            >
              <Play size={18} className="mr-2" /> Start Neural Scan
            </button>
          ) : (
            <button 
              onClick={endSession}
              className="flex items-center px-6 py-3 bg-red-500/20 text-red-400 border border-red-500/50 rounded-xl hover:bg-red-500 hover:text-white hover:shadow-[0_0_20px_rgba(239,68,68,0.6)] transition-all font-bold clickable"
            >
              <Square size={18} className="mr-2" /> Terminate Scan
            </button>
          )}
        </div>

        <div className="bg-[#161b22]/70 backdrop-blur-xl p-5 rounded-3xl border border-gray-700 shadow-[0_0_30px_rgba(0,0,0,0.5)] grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Class Target</label>
            <select 
              disabled={sessionActive}
              className="w-full bg-black/50 border border-gray-700 rounded-xl px-4 py-3 text-sm text-white focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 focus:outline-none transition-all disabled:opacity-50"
              value={classId}
              onChange={handleClassChange}
            >
              {classes.map(cls => <option key={cls.id} value={cls.id}>{cls.name}</option>)}
              {classes.length === 0 && <option value="" disabled>No classes found.</option>}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Subject Node</label>
            <select 
              disabled={sessionActive}
              value={subject} 
              onChange={e => setSubject(e.target.value)}
              className="w-full bg-black/50 border border-gray-700 rounded-xl px-4 py-3 text-sm text-white focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 focus:outline-none transition-all disabled:opacity-50"
            >
              {subjects.map(sub => <option key={sub.id} value={sub.name}>{sub.name}</option>)}
              {subjects.length === 0 && <option value="" disabled>No subjects found.</option>}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Term Phase</label>
            <select 
              disabled={sessionActive}
              value={term}
              onChange={e => setTerm(e.target.value)}
              className="w-full bg-black/50 border border-gray-700 rounded-xl px-4 py-3 text-sm text-white focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 focus:outline-none transition-all disabled:opacity-50"
            >
              <option value="mid">Mid Term</option>
              <option value="final">Final Term</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Webcam Feed */}
          <div className="lg:col-span-2">
            <div className="bg-[#161b22]/70 backdrop-blur-xl rounded-3xl border border-gray-700 shadow-[0_0_30px_rgba(0,0,0,0.5)] overflow-hidden flex flex-col h-[500px] relative">
              <div className="p-4 border-b border-gray-700 flex justify-between items-center bg-black/30">
                <h3 className="font-bold text-white flex items-center tracking-wider text-sm">
                  <Camera size={18} className="text-cyan-400 mr-2" />
                  SENSOR FEED
                </h3>
                {sessionActive && (
                  <div className="flex items-center space-x-2 text-sm font-bold text-green-400">
                    <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse shadow-[0_0_5px_rgba(34,197,94,0.8)]"></div>
                    <span>SCANNING ACTIVE</span>
                    {isProcessing && <Loader2 size={14} className="animate-spin ml-2 text-cyan-400" />}
                  </div>
                )}
              </div>
              <div className="flex-1 bg-black/80 relative flex items-center justify-center overflow-hidden">
                <Webcam
                  audio={false}
                  ref={webcamRef}
                  screenshotFormat="image/jpeg"
                  videoConstraints={{ facingMode: "user" }}
                  className={`w-full h-full object-cover ${sessionActive ? 'opacity-100' : 'opacity-30 blur-sm'} transition-all duration-700`}
                />
                
                {sessionActive && (
                  <div className="absolute inset-0 pointer-events-none">
                    <div className="w-full h-full border-[10px] border-cyan-500/10"></div>
                    {/* Scanner Line */}
                    <motion.div 
                      className="absolute top-0 left-0 w-full h-[2px] bg-cyan-400 shadow-[0_0_10px_#00D2FF]"
                      animate={{ top: ['0%', '100%', '0%'] }}
                      transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}
                    />
                  </div>
                )}

                {!sessionActive && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <Camera size={64} className="text-gray-600 mb-4" />
                    <p className="text-gray-400 font-bold tracking-widest text-sm uppercase">Sensor Offline</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Live List */}
          <div className="bg-[#161b22]/70 backdrop-blur-xl rounded-3xl border border-gray-700 shadow-[0_0_30px_rgba(0,0,0,0.5)] overflow-hidden flex flex-col h-[500px]">
            <div className="p-4 border-b border-gray-700 bg-black/30 flex justify-between items-center">
              <h3 className="font-bold text-white text-sm tracking-wider">DETECTED LOG</h3>
              <span className="bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 shadow-[0_0_10px_rgba(6,182,212,0.2)] text-xs font-extrabold px-3 py-1 rounded-lg">
                {attendanceList.length} MATCHES
              </span>
            </div>
            <div className="flex-1 overflow-y-auto p-3">
              {attendanceList.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-gray-500 p-6 text-center">
                  <div className="w-12 h-12 rounded-full bg-black/50 border border-gray-700 flex items-center justify-center mb-3">
                    <Users size={24} className="text-gray-600" />
                  </div>
                  <p className="text-xs font-bold uppercase tracking-wider">No matching signatures</p>
                </div>
              ) : (
                <ul className="space-y-3">
                  {attendanceList.map((student, idx) => (
                    <motion.li 
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      key={idx} 
                      className="p-4 bg-black/40 rounded-xl border border-gray-700 flex items-center justify-between shadow-inner"
                    >
                      <div>
                        <p className="text-sm font-bold text-white">{student.name}</p>
                        <p className="text-xs text-cyan-400 font-mono mt-1">{student.rollNo}</p>
                        {student.emotion && (
                          <p className="text-[10px] text-gray-400 mt-1 uppercase tracking-wider">
                            Emotion: <span className="text-white">{student.emotion}</span>
                          </p>
                        )}
                      </div>
                      <div className="flex flex-col items-end">
                        <CheckCircle2 size={18} className="text-green-400 mb-1 drop-shadow-[0_0_5px_rgba(34,197,94,0.5)]" />
                        <span className="text-[10px] font-bold text-gray-500 font-mono">{student.time}</span>
                        {student.livenessScore && (
                          <span className="text-[10px] font-bold text-cyan-400 font-mono mt-1">
                            Liveness: {Math.round(student.livenessScore * 100)}%
                          </span>
                        )}
                      </div>
                    </motion.li>
                  ))}
                </ul>
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default TakeAttendance;
