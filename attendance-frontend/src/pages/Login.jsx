import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';
import { toast } from 'react-hot-toast';
import { Mail, Lock, LogIn } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion } from 'framer-motion';
import Login3D from '../components/Login3D';
import Cursor from '../components/Cursor';

const loginSchema = z.object({
  email: z.string().email({ message: "Please enter a valid email address" }),
  password: z.string().min(6, { message: "Password must be at least 6 characters" }),
});

const Login = () => {
  const [roleSelection, setRoleSelection] = useState('teacher'); // 'teacher', 'student', 'admin'
  const [isLoading, setIsLoading] = useState(false);
  
  const { login } = useAuth();
  const { settings } = useSettings();
  const navigate = useNavigate();

  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' }
  });

  const onSubmit = async (data) => {
    setIsLoading(true);
    const result = await login(data.email, data.password, roleSelection);
    
    if (result.success) {
      toast.success(`Welcome back!`);
      if (roleSelection === 'admin') navigate('/admin/dashboard');
      else navigate(`/${roleSelection}/dashboard`);
    } else {
      toast.error(result.error || 'Invalid credentials');
    }
    setIsLoading(false);
  };

  return (
    <div className="relative min-h-screen w-full bg-[#0d1117] text-white font-sans overflow-hidden flex items-center justify-center selection:bg-cyan-500/30">
      <Cursor variant="login" />

      {/* 3D Background - The Data Vortex */}
      <Login3D />

      {/* Foreground Login Card */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="relative z-10 w-full max-w-md p-8 sm:p-10 bg-[#161b22]/70 backdrop-blur-2xl border border-gray-700 rounded-3xl shadow-[0_0_50px_rgba(0,0,0,0.5)]"
      >
        <div className="text-center mb-8">
          {settings?.app_logo_url ? (
            <img src={settings.app_logo_url} alt="Logo" className="mx-auto h-12 object-contain mb-4" />
          ) : (
            <div className="mx-auto w-12 h-12 rounded-xl bg-gradient-to-tr from-cyan-500 to-green-500 flex items-center justify-center shadow-[0_0_20px_rgba(6,182,212,0.5)] mb-4">
              <span className="font-bold text-2xl leading-none">
                {settings?.app_name ? settings.app_name.charAt(0) : 'A'}
              </span>
            </div>
          )}
          <h2 className="text-3xl font-extrabold tracking-tight">{settings?.app_name || 'System Access'}</h2>
          <p className="text-gray-400 mt-2 text-sm font-light">Enter the neural pipeline</p>
        </div>

        {/* Role Toggle */}
        <div className="flex p-1 bg-black/40 rounded-xl mb-8 border border-white/5 text-xs">
          <button
            type="button"
            onClick={() => setRoleSelection('admin')}
            className={`flex-1 py-2 font-bold rounded-lg transition-all duration-300 clickable ${
              roleSelection === 'admin' 
                ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-[0_0_15px_rgba(168,85,247,0.4)]' 
                : 'text-gray-400 hover:text-white'
            }`}
          >
            Admin
          </button>
          <button
            type="button"
            onClick={() => setRoleSelection('teacher')}
            className={`flex-1 py-2 font-bold rounded-lg transition-all duration-300 clickable ${
              roleSelection === 'teacher' 
                ? 'bg-gradient-to-r from-cyan-500 to-blue-500 text-white shadow-[0_0_15px_rgba(6,182,212,0.4)]' 
                : 'text-gray-400 hover:text-white'
            }`}
          >
            Teacher
          </button>
          <button
            type="button"
            onClick={() => setRoleSelection('student')}
            className={`flex-1 py-2 font-bold rounded-lg transition-all duration-300 clickable ${
              roleSelection === 'student'
                ? 'bg-gradient-to-r from-green-500 to-emerald-500 text-white shadow-[0_0_15px_rgba(34,197,94,0.4)]' 
                : 'text-gray-400 hover:text-white'
            }`}
          >
            Student
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 relative z-20">
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Email Address</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Mail size={18} className="text-gray-500" />
                </div>
                <input
                  type="email"
                  {...register('email')}
                  className={`block w-full pl-12 pr-4 py-3 bg-black/50 border ${errors.email ? 'border-red-500 focus:ring-red-500' : 'border-gray-700 focus:border-cyan-400 focus:ring-cyan-400'} rounded-xl focus:ring-1 focus:outline-none transition-all text-white placeholder-gray-600 text-sm`}
                  placeholder="Enter your email"
                />
              </div>
              {errors.email && <p className="mt-2 text-xs text-red-400 font-medium">{errors.email.message}</p>}
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Password</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Lock size={18} className="text-gray-500" />
                </div>
                <input
                  type="password"
                  {...register('password')}
                  className={`block w-full pl-12 pr-4 py-3 bg-black/50 border ${errors.password ? 'border-red-500 focus:ring-red-500' : 'border-gray-700 focus:border-cyan-400 focus:ring-cyan-400'} rounded-xl focus:ring-1 focus:outline-none transition-all text-white placeholder-gray-600 text-sm`}
                  placeholder="Enter your password"
                />
              </div>
              {errors.password && <p className="mt-2 text-xs text-red-400 font-medium">{errors.password.message}</p>}
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full flex justify-center items-center py-4 px-4 rounded-xl text-sm font-bold text-black bg-white hover:bg-cyan-400 hover:shadow-[0_0_20px_rgba(6,182,212,0.6)] focus:outline-none transition-all disabled:opacity-70 clickable"
          >
            {isLoading ? (
              <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin"></div>
            ) : (
              <>
                <LogIn size={18} className="mr-2" />
                Initialize Session
              </>
            )}
          </button>
        </form>
        
        <p className="text-center text-xs text-gray-500 mt-8 font-light">
          Secure connection established.
        </p>
      </motion.div>
    </div>
  );
};

export default Login;
