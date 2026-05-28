import React, { useRef } from 'react';
import { motion, useMotionValue, useTransform, useSpring } from 'framer-motion';
import { Link } from 'react-router-dom';
import { User, Activity, Monitor, Shield, Zap, Cpu, ScanFace, Database, Clock, Building2 } from 'lucide-react';
import AIGeometry from '../components/AIGlobe';
import Cursor from '../components/Cursor';

// Reusable 3D Tilt Card Component for Pricing
const TiltCard = ({ children }) => {
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const mouseXSpring = useSpring(x);
  const mouseYSpring = useSpring(y);

  const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ["17.5deg", "-17.5deg"]);
  const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ["-17.5deg", "17.5deg"]);

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    const xPct = mouseX / width - 0.5;
    const yPct = mouseY / height - 0.5;
    x.set(xPct);
    y.set(yPct);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        rotateY,
        rotateX,
        transformStyle: "preserve-3d",
      }}
      className="relative w-full max-w-lg mx-auto transition-transform duration-200 ease-linear clickable"
    >
      <div
        style={{ transform: "translateZ(75px)", transformStyle: "preserve-3d" }}
        className="bg-[#161b22]/60 backdrop-blur-3xl border border-cyan-500/30 p-10 rounded-3xl shadow-[0_0_50px_rgba(6,182,212,0.2)]"
      >
        {children}
      </div>
    </motion.div>
  );
};

const Landing = () => {
  return (
    <div className="relative min-h-screen w-full bg-[#0d1117] text-white font-sans selection:bg-cyan-500/30">
      <Cursor />

      {/* 3D Background - Fixed Fullscreen */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <AIGeometry />
      </div>

      {/* Foreground Content Container */}
      <div className="relative z-10 w-full flex flex-col pointer-events-none">
        
        {/* Navigation */}
        <nav className="w-full flex justify-between items-center p-6 lg:px-12 pointer-events-auto">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-cyan-500 to-blue-500 flex items-center justify-center shadow-[0_0_15px_rgba(6,182,212,0.5)]">
              <span className="font-bold text-lg leading-none">A</span>
            </div>
            <span className="text-xl font-bold tracking-wide">Atten<span className="text-cyan-400">Sys</span></span>
          </div>
          <div className="hidden md:flex items-center space-x-8 text-sm font-medium text-gray-300">
            <a href="#features" className="hover:text-cyan-400 transition-colors clickable">Features</a>
            <a href="#how-it-works" className="hover:text-cyan-400 transition-colors clickable">How it Works</a>
            <a href="#pricing" className="hover:text-cyan-400 transition-colors clickable">Pricing</a>
          </div>
          <div className="flex space-x-4">
            <Link to="/login">
              <button className="px-5 py-2 text-sm font-medium text-gray-300 hover:text-white transition-colors clickable">
                Sign In
              </button>
            </Link>
            <Link to="/login">
              <button className="px-5 py-2 text-sm font-semibold bg-cyan-500/10 border border-cyan-500/50 text-cyan-400 rounded-full hover:bg-cyan-500 hover:text-white hover:shadow-[0_0_20px_rgba(6,182,212,0.4)] transition-all duration-300 clickable">
                Get Started
              </button>
            </Link>
          </div>
        </nav>

        {/* HERO SECTION */}
        <section className="min-h-[90vh] flex flex-col items-center justify-center p-6 text-center relative">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="pointer-events-auto max-w-3xl"
          >
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs font-medium mb-6">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-500"></span>
              </span>
              <span>Next-Gen Facial Recognition</span>
            </div>
            
            <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-6 leading-tight drop-shadow-2xl">
              Automate Attendance with <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-green-400">Core AI</span>
            </h1>
            
            <p className="text-lg md:text-xl text-gray-300 mb-10 max-w-2xl mx-auto font-light drop-shadow-lg">
              Eliminate manual roll calls. Our Sci-Fi neural engine instantly recognizes faces, processes real-time analytics, and integrates seamlessly into your smart campus.
            </p>
            
            <div className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-6">
              <Link to="/login" className="pointer-events-auto">
                <button className="px-8 py-4 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-full font-semibold text-white shadow-[0_0_30px_rgba(6,182,212,0.3)] hover:shadow-[0_0_40px_rgba(6,182,212,0.5)] transform hover:-translate-y-1 transition-all duration-300 clickable">
                  Launch Dashboard
                </button>
              </Link>
              <button className="px-8 py-4 bg-white/5 border border-white/10 rounded-full font-semibold text-gray-300 hover:bg-white/10 transition-all duration-300 flex items-center space-x-2 pointer-events-auto clickable">
                <Monitor size={18} />
                <span>Watch Demo</span>
              </button>
            </div>
          </motion.div>

          {/* Floating Glassmorphism Metric Cards */}
          <motion.div initial={{ opacity: 0, x: -50 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.5, duration: 0.8 }} className="absolute top-32 left-10 lg:left-20 bg-[#161b22]/70 backdrop-blur-xl border border-gray-700 p-5 rounded-2xl shadow-[0_0_30px_rgba(0,0,0,0.5)] hidden md:block">
            <div className="text-xs text-gray-400 mb-1 font-medium uppercase tracking-wider">Live Accuracy</div>
            <div className="text-4xl font-bold text-white flex items-baseline space-x-1">
              <span>99.8</span><span className="text-cyan-400 text-xl">%</span>
            </div>
          </motion.div>
          
          <motion.div initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.7, duration: 0.8 }} className="absolute top-40 right-10 lg:right-20 flex flex-col items-end hidden md:flex">
            <div className="text-lg font-bold text-cyan-400 mb-3 text-right leading-tight drop-shadow-md">Neural<br/>Processing</div>
            <div className="flex items-end space-x-1.5 p-3 bg-[#161b22]/70 backdrop-blur-xl border border-gray-700 rounded-xl shadow-[0_0_30px_rgba(0,0,0,0.5)]">
              {[40, 24, 48, 32, 56].map((h, i) => (
                <motion.div key={i} animate={{ height: [h/2, h, h/2] }} transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.2 }} className="w-2 bg-green-400 rounded-sm" style={{ height: h }} />
              ))}
            </div>
          </motion.div>
        </section>

        {/* FEATURES SECTION */}
        <section id="features" className="py-24 px-6 lg:px-12 pointer-events-auto">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-4xl font-bold mb-4">Powered by <span className="text-cyan-400">Deep Learning</span></h2>
              <p className="text-gray-400 max-w-2xl mx-auto">Our infrastructure is built for speed, accuracy, and absolute security.</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[
                { icon: ScanFace, title: "Biometric AI Scanning", desc: "Instantly recognize multiple faces in a fraction of a second with enterprise-grade accuracy." },
                { icon: Zap, title: "Real-Time Tracking", desc: "Live dashboard updates and automated alert triggers the moment attendance drops." },
                { icon: Shield, title: "Military-Grade Security", desc: "End-to-end encryption ensures biometric data never leaves your secure localized environment." }
              ].map((item, idx) => (
                <motion.div 
                  key={idx}
                  initial={{ opacity: 0, y: 50 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-100px" }}
                  transition={{ delay: idx * 0.2, duration: 0.6 }}
                  className="bg-[#161b22]/60 backdrop-blur-lg border border-gray-700/50 p-8 rounded-2xl hover:border-cyan-500/50 transition-colors group clickable"
                >
                  <div className="w-14 h-14 bg-cyan-500/10 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                    <item.icon className="text-cyan-400" size={28} />
                  </div>
                  <h3 className="text-2xl font-bold mb-3">{item.title}</h3>
                  <p className="text-gray-400 leading-relaxed">{item.desc}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* HOW IT WORKS SECTION */}
        <section id="how-it-works" className="py-24 px-6 lg:px-12 relative pointer-events-auto">
          {/* Subtle gradient separator */}
          <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-cyan-500/20 to-transparent"></div>
          
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-4xl font-bold mb-4">How It <span className="text-green-400">Works</span></h2>
            </div>

            <div className="space-y-12 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-cyan-500 before:via-green-500 before:to-transparent">
              {[
                { step: "01", icon: Cpu, title: "Install the Node", desc: "Set up the camera module in the classroom or office entry." },
                { step: "02", icon: Database, title: "Sync Roster", desc: "Connect the system to your existing employee or student database via API." },
                { step: "03", icon: Clock, title: "Automate", desc: "The system runs passively in the background, logging entries and exits with zero friction." }
              ].map((item, idx) => (
                <motion.div 
                  key={idx}
                  initial={{ opacity: 0, x: idx % 2 === 0 ? -50 : 50 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, margin: "-100px" }}
                  transition={{ duration: 0.6 }}
                  className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active"
                >
                  {/* Icon point */}
                  <div className="flex items-center justify-center w-10 h-10 rounded-full border-4 border-[#0d1117] bg-cyan-500 text-white shadow shadow-cyan-500 shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2">
                    <item.icon size={16} />
                  </div>
                  
                  {/* Content Card */}
                  <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] bg-[#161b22]/80 backdrop-blur-md border border-gray-700 p-6 rounded-2xl hover:border-green-500/50 transition-colors clickable">
                    <div className="text-green-400 font-bold mb-1">Step {item.step}</div>
                    <h3 className="text-xl font-bold mb-2">{item.title}</h3>
                    <p className="text-gray-400">{item.desc}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* ENTERPRISE PRICING SECTION */}
        <section id="pricing" className="py-32 px-6 lg:px-12 pointer-events-auto relative">
          <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center gap-16">
            
            <div className="flex-1 text-center lg:text-left">
              <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-medium mb-6">
                <Building2 size={14} />
                <span>Enterprise Exclusive</span>
              </div>
              <h2 className="text-4xl md:text-5xl font-bold mb-6 leading-tight">
                Built Strictly for <br/><span className="text-cyan-400">Organizations</span>
              </h2>
              <p className="text-lg text-gray-400 mb-8 max-w-lg mx-auto lg:mx-0">
                Our heavy compute 3D neural networks require dedicated cloud infrastructure. We do not offer personal or individual tier plans. 
              </p>
              <ul className="space-y-4 mb-10 text-gray-300 max-w-md mx-auto lg:mx-0 text-left">
                <li className="flex items-center space-x-3"><span className="text-cyan-400">✔</span> <span>Unlimited Hardware Nodes</span></li>
                <li className="flex items-center space-x-3"><span className="text-cyan-400">✔</span> <span>Dedicated AI Processing Core</span></li>
                <li className="flex items-center space-x-3"><span className="text-cyan-400">✔</span> <span>On-Premise Deployment Options</span></li>
              </ul>
            </div>

            <div className="flex-1 w-full perspective-1000">
              <TiltCard>
                <div className="text-center" style={{ transform: "translateZ(50px)" }}>
                  <h3 className="text-3xl font-bold text-white mb-2">Enterprise Plan</h3>
                  <div className="text-cyan-400 font-medium mb-8">Custom Licensing</div>
                  
                  <div className="text-5xl font-extrabold mb-8">
                    Let's Talk
                  </div>

                  <button className="w-full py-4 bg-white text-black font-bold rounded-xl hover:bg-cyan-400 transition-colors duration-300 clickable">
                    Contact Sales
                  </button>
                  <p className="text-xs text-gray-500 mt-4">Requires minimum 500-seat organization.</p>
                </div>
              </TiltCard>
            </div>

          </div>
        </section>

        {/* Footer */}
        <footer className="py-8 text-center text-gray-600 border-t border-white/5 pointer-events-auto bg-[#0d1117]/80 backdrop-blur-md">
          <p>© 2026 AttenSys Core AI. Enterprise Licensing Only.</p>
        </footer>

      </div>
    </div>
  );
};

export default Landing;
