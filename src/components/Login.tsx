import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Zap, ShieldCheck, User, Lock, ArrowRight, GraduationCap, Activity, Cpu, Shield } from 'lucide-react';
import { cn } from '../lib/utils';
import { StudentCredentials } from '../types';

interface LoginProps {
  onLogin: (username: string, role: 'student' | 'admin') => void;
  allowedStudents: StudentCredentials[];
}

export default function Login({ onLogin, allowedStudents }: LoginProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Principal credentials
    if (username === 'admin' && password === 'vit123') {
      onLogin('Admin VIT', 'admin');
    } 
    // Student credentials check
    else {
      const student = allowedStudents.find(s => s.username === username && s.password === password);
      if (student) {
        onLogin(student.username, 'student');
      } else {
        setError('Invalid credentials. Only authorized students can log in.');
      }
    }
  };

  return (
    <div className="min-h-screen relative flex items-center justify-center p-6 overflow-hidden bg-[#050505] font-sans">
      {/* Background HUD Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-20">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-emerald-500/10 blur-[120px] animate-pulse"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-blue-500/10 blur-[150px] animate-pulse" style={{ animationDelay: '2s' }}></div>
        
        {/* Grid Pattern */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:40px_40px]"></div>
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md relative z-20"
      >
        <div className="flex flex-col items-center mb-12">
          <motion.div 
            initial={{ scale: 0.8 }}
            animate={{ scale: 1 }}
            className="w-24 h-24 bg-emerald-500 rounded-[2.5rem] flex items-center justify-center shadow-[0_0_50px_rgba(16,185,129,0.3)] mb-8 relative group"
          >
            <Zap className="text-black w-14 h-14" />
            <motion.div 
              className="absolute -inset-4 border border-emerald-500/20 rounded-full"
              animate={{ rotate: 360 }}
              transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
            />
          </motion.div>
          <h1 className="text-6xl font-serif italic font-black text-white tracking-tighter mb-2">CampusPulse</h1>
          <div className="flex items-center gap-3">
            <GraduationCap className="w-4 h-4 text-emerald-500" />
            <p className="text-emerald-500 font-mono font-black tracking-[0.5em] uppercase text-[10px]">Vidyalankar_Institute</p>
          </div>
        </div>

        <div className="bg-[#0A0A0A] border border-white/10 rounded-[3.5rem] p-12 shadow-[0_0_100px_rgba(0,0,0,0.5)] relative overflow-hidden">
          {/* Scanning Line Effect */}
          <motion.div 
            className="absolute top-0 left-0 w-full h-[1px] bg-emerald-500/30"
            animate={{ top: ['0%', '100%'] }}
            transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
          />

          <div className="mb-10">
            <span className="text-[10px] font-mono text-emerald-500 font-bold tracking-[0.3em] uppercase mb-2 block">Authorization_Required</span>
            <h2 className="text-3xl font-serif italic font-black text-white mb-1 tracking-tight">Welcome Back</h2>
            <p className="text-slate-500 text-[10px] font-mono font-bold uppercase tracking-widest">Initialize_Secure_Session</p>
          </div>
          
          <form onSubmit={handleSubmit} className="space-y-8">
            <div>
              <label className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-[0.2em] mb-3 block">Identity_Token</label>
              <div className="relative group">
                <User className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 group-focus-within:text-emerald-500 transition-colors" />
                <input 
                  type="text" 
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="ENTER_USERNAME"
                  className="w-full bg-white/[0.02] border border-white/5 rounded-2xl py-5 pl-14 pr-6 text-white text-[10px] font-mono font-bold tracking-widest uppercase outline-none focus:border-emerald-500/50 transition-all placeholder:text-slate-700"
                />
              </div>
            </div>

            <div>
              <label className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-[0.2em] mb-3 block">Access_Cipher</label>
              <div className="relative group">
                <Lock className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 group-focus-within:text-emerald-500 transition-colors" />
                <input 
                  type="password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-white/[0.02] border border-white/5 rounded-2xl py-5 pl-14 pr-6 text-white text-[10px] font-mono font-bold tracking-widest uppercase outline-none focus:border-emerald-500/50 transition-all placeholder:text-slate-700"
                />
              </div>
            </div>

            {error && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 text-[10px] font-mono font-bold text-center uppercase tracking-widest"
              >
                {error.replace(' ', '_')}
              </motion.div>
            )}

            <button 
              type="submit"
              className="w-full py-5 bg-emerald-500 text-black rounded-2xl font-mono font-black text-sm tracking-[0.3em] uppercase shadow-[0_0_30px_rgba(16,185,129,0.3)] hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-3"
            >
              Initialize_Access <ArrowRight className="w-5 h-5" />
            </button>
          </form>

          <div className="mt-12 pt-8 border-t border-white/5 flex items-center justify-center gap-4">
            <ShieldCheck className="w-4 h-4 text-emerald-500/50" />
            <span className="text-[8px] font-mono text-slate-600 font-bold uppercase tracking-[0.4em]">VIT_Enterprise_Security_v2.6</span>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
