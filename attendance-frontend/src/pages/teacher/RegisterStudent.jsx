import React, { useState, useRef, useEffect } from 'react';
import Webcam from 'react-webcam';
import api from '../../api/axios';
import { toast } from 'react-hot-toast';
import { Camera, UserPlus, RefreshCw, UploadCloud, FileSpreadsheet } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useQuery } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';

const studentSchema = z.object({
  name: z.string().min(2, { message: "Name must be at least 2 characters" }),
  rollNo: z.string().min(2, { message: "Roll Number is required" }),
  email: z.string().email({ message: "Invalid email address" }),
  password: z.string().min(6, { message: "Password must be at least 6 characters" }),
  classId: z.string().min(1, { message: "Class is required" })
});

const RegisterStudent = () => {
  const [activeTab, setActiveTab] = useState('manual');
  const [faceImage, setFaceImage] = useState(null);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  
  const [csvFile, setCsvFile] = useState(null);
  const [bulkClassId, setBulkClassId] = useState('');

  const webcamRef = useRef(null);

  const { data: classes = [], isLoading: classesLoading } = useQuery({
    queryKey: ['classes'],
    queryFn: async () => {
      const res = await api.get('/classes');
      return res.data;
    }
  });

  const { register, handleSubmit, formState: { errors }, reset, setValue } = useForm({
    resolver: zodResolver(studentSchema),
    defaultValues: { name: '', rollNo: '', email: '', password: '', classId: '' }
  });

  useEffect(() => {
    if (classes.length > 0) {
      setValue('classId', classes[0].id.toString());
      setBulkClassId(classes[0].id.toString());
    }
  }, [classes, setValue]);

  const capture = () => {
    const imageSrc = webcamRef.current.getScreenshot();
    setFaceImage(imageSrc);
    setIsCameraOpen(false);
  };

  const onManualSubmit = async (data) => {
    if (!faceImage) return toast.error('Please capture a face photo');

    setLoading(true);
    try {
      await api.post('/students/register', { ...data, faceImage });
      toast.success('Student registered successfully!');
      reset();
      setValue('classId', data.classId); 
      setFaceImage(null);
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to register student');
    } finally {
      setLoading(false);
    }
  };

  const handleBulkSubmit = async (e) => {
    e.preventDefault();
    if (!csvFile) return toast.error('Please select a CSV file');
    
    const formData = new FormData();
    formData.append('file', csvFile);
    formData.append('classId', bulkClassId);

    setLoading(true);
    try {
      const res = await api.post('/students/bulk-register', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      toast.success(res.data.message || 'Bulk registration successful!');
      setCsvFile(null);
    } catch (error) {
      toast.error(error.response?.data?.error || 'Bulk registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8 relative z-10 h-full pb-20">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="max-w-4xl mx-auto space-y-6"
      >
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight drop-shadow-md">Register Entity</h1>
          <p className="text-gray-400 mt-1 font-light">Enroll new nodes into the system hierarchy.</p>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-700 bg-black/20 rounded-t-2xl">
          <button
            type="button"
            className={`px-8 py-4 font-bold text-sm flex items-center transition-all ${activeTab === 'manual' ? 'border-b-2 border-cyan-400 text-cyan-400 bg-cyan-500/10' : 'text-gray-500 hover:text-gray-300 hover:bg-white/5'} clickable`}
            onClick={() => setActiveTab('manual')}
          >
            <UserPlus size={18} className="mr-2" /> Single Entry
          </button>
          <button
            type="button"
            className={`px-8 py-4 font-bold text-sm flex items-center transition-all ${activeTab === 'bulk' ? 'border-b-2 border-cyan-400 text-cyan-400 bg-cyan-500/10' : 'text-gray-500 hover:text-gray-300 hover:bg-white/5'} clickable`}
            onClick={() => setActiveTab('bulk')}
          >
            <FileSpreadsheet size={18} className="mr-2" /> Batch Upload
          </button>
        </div>

        <div className="bg-[#161b22]/70 backdrop-blur-xl p-8 rounded-b-3xl border border-gray-700 shadow-[0_0_30px_rgba(0,0,0,0.5)] relative overflow-hidden">
          <AnimatePresence mode="wait">
            {activeTab === 'manual' ? (
              <motion.form 
                key="manual"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.3 }}
                onSubmit={handleSubmit(onManualSubmit)} 
                className="space-y-8"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Student Name</label>
                    <input 
                      type="text" 
                      {...register('name')} 
                      className={`w-full bg-black/50 border ${errors.name ? 'border-red-500' : 'border-gray-700'} rounded-xl px-4 py-3 text-sm text-white focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 focus:outline-none transition-all`} 
                      placeholder="Enter full name" 
                    />
                    {errors.name && <p className="mt-2 text-xs text-red-400">{errors.name.message}</p>}
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Roll Number</label>
                    <input 
                      type="text" 
                      {...register('rollNo')} 
                      className={`w-full bg-black/50 border ${errors.rollNo ? 'border-red-500' : 'border-gray-700'} rounded-xl px-4 py-3 text-sm text-white focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 focus:outline-none transition-all`} 
                      placeholder="e.g. BSCS-E1-01" 
                    />
                    {errors.rollNo && <p className="mt-2 text-xs text-red-400">{errors.rollNo.message}</p>}
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Email Address</label>
                    <input 
                      type="email" 
                      {...register('email')} 
                      className={`w-full bg-black/50 border ${errors.email ? 'border-red-500' : 'border-gray-700'} rounded-xl px-4 py-3 text-sm text-white focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 focus:outline-none transition-all`} 
                      placeholder="student@example.com" 
                    />
                    {errors.email && <p className="mt-2 text-xs text-red-400">{errors.email.message}</p>}
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Password</label>
                    <input 
                      type="password" 
                      {...register('password')} 
                      className={`w-full bg-black/50 border ${errors.password ? 'border-red-500' : 'border-gray-700'} rounded-xl px-4 py-3 text-sm text-white focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 focus:outline-none transition-all`} 
                      placeholder="Create password" 
                    />
                    {errors.password && <p className="mt-2 text-xs text-red-400">{errors.password.message}</p>}
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Class Assignment</label>
                    <select 
                      {...register('classId')} 
                      className={`w-full bg-black/50 border ${errors.classId ? 'border-red-500' : 'border-gray-700'} rounded-xl px-4 py-3 text-sm text-white focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 focus:outline-none transition-all`}
                      disabled={classesLoading}
                    >
                      {classes.map(cls => <option key={cls.id} value={cls.id}>{cls.name}</option>)}
                      {classes.length === 0 && !classesLoading && <option value="" disabled>No classes found. Create one first.</option>}
                      {classesLoading && <option value="" disabled>Loading classes...</option>}
                    </select>
                    {errors.classId && <p className="mt-2 text-xs text-red-400">{errors.classId.message}</p>}
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-bold text-white mb-4 border-b border-gray-700 pb-2 uppercase tracking-wider">Face Enrollment</h3>
                  {faceImage ? (
                    <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-col items-center border border-gray-700 rounded-xl p-6 bg-black/30">
                      <img src={faceImage} alt="Captured face" className="w-48 h-48 object-cover rounded-full border-4 border-cyan-400 shadow-[0_0_20px_rgba(6,182,212,0.5)] mb-4" />
                      <button type="button" onClick={() => setFaceImage(null)} className="text-gray-400 hover:text-cyan-400 flex items-center text-sm font-bold transition-colors clickable">
                        <RefreshCw size={16} className="mr-2" /> Retake Scan
                      </button>
                    </motion.div>
                  ) : isCameraOpen ? (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center bg-black rounded-xl overflow-hidden shadow-md border border-cyan-500/30 shadow-[0_0_20px_rgba(6,182,212,0.2)]">
                      <Webcam audio={false} ref={webcamRef} screenshotFormat="image/jpeg" className="w-full max-w-md h-auto border-b border-cyan-500/30" />
                      <div className="p-4 w-full flex justify-center bg-black/80">
                        <button type="button" onClick={capture} className="bg-transparent border border-cyan-400 text-cyan-400 rounded-full p-4 hover:bg-cyan-400 hover:text-black shadow-[0_0_15px_rgba(6,182,212,0.4)] transition-all clickable">
                          <Camera size={24} />
                        </button>
                      </div>
                    </motion.div>
                  ) : (
                    <div className="flex flex-col items-center justify-center border-2 border-dashed border-gray-700 rounded-xl p-10 bg-black/20 hover:bg-white/5 transition-colors cursor-pointer clickable" onClick={() => setIsCameraOpen(true)}>
                      <div className="bg-cyan-500/10 p-4 rounded-full shadow-[0_0_15px_rgba(6,182,212,0.2)] mb-3 border border-cyan-500/20">
                        <Camera size={32} className="text-cyan-400" />
                      </div>
                      <p className="font-bold text-white uppercase tracking-wider text-sm">Initialize Sensor</p>
                      <p className="text-xs text-gray-500 mt-2 font-mono">Capture a clear neural profile of the subject</p>
                    </div>
                  )}
                </div>

                <div className="pt-4 flex justify-end">
                  <button type="submit" disabled={loading || classes.length === 0} className="px-8 py-3 bg-white text-black rounded-xl font-bold hover:bg-cyan-400 shadow-[0_0_15px_rgba(255,255,255,0.2)] hover:shadow-[0_0_20px_rgba(6,182,212,0.6)] flex items-center disabled:opacity-50 transition-all clickable">
                    {loading ? <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin mr-2"></div> : <UserPlus size={20} className="mr-2" />}
                    Register Entity
                  </button>
                </div>
              </motion.form>
            ) : (
              <motion.form 
                key="bulk"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.3 }}
                onSubmit={handleBulkSubmit} 
                className="space-y-6"
              >
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Class Assignment</label>
                  <select required value={bulkClassId} onChange={e => setBulkClassId(e.target.value)} disabled={classesLoading} className="w-full bg-black/50 border border-gray-700 rounded-xl px-4 py-3 text-sm text-white focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 focus:outline-none transition-all mb-4">
                    {classes.map(cls => <option key={cls.id} value={cls.id}>{cls.name}</option>)}
                    {classes.length === 0 && !classesLoading && <option value="" disabled>No classes found. Create one first.</option>}
                    {classesLoading && <option value="" disabled>Loading classes...</option>}
                  </select>
                </div>

                <div className="border-2 border-dashed border-gray-700 rounded-xl p-10 bg-black/20 hover:bg-white/5 transition-colors text-center relative group clickable">
                  <input type="file" accept=".csv" onChange={(e) => setCsvFile(e.target.files[0])} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" required />
                  <UploadCloud size={48} className="mx-auto text-cyan-400 mb-4 group-hover:scale-110 group-hover:drop-shadow-[0_0_10px_rgba(6,182,212,0.8)] transition-all" />
                  <p className="font-bold text-white uppercase tracking-wider text-sm">
                    {csvFile ? csvFile.name : 'Inject CSV File'}
                  </p>
                  <p className="text-xs text-gray-500 mt-2 font-mono">Format required: name, rollNo, email, password</p>
                </div>

                <div className="pt-4 flex justify-end">
                  <button type="submit" disabled={loading || !csvFile || classes.length === 0} className="px-8 py-3 bg-transparent border border-cyan-400 text-cyan-400 rounded-xl font-bold hover:bg-cyan-400 hover:text-black shadow-[0_0_15px_rgba(6,182,212,0.2)] hover:shadow-[0_0_20px_rgba(6,182,212,0.6)] flex items-center disabled:opacity-50 transition-all clickable">
                    {loading ? <div className="w-5 h-5 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin mr-2"></div> : <UploadCloud size={20} className="mr-2" />}
                    Execute Batch
                  </button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
};

export default RegisterStudent;
