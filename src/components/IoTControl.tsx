import React from 'react';
import { Cpu, Zap, Activity } from 'lucide-react';
import { cn } from '../lib/utils';
import { motion } from 'motion/react';

interface IoTControlProps {
  enabled: boolean;
  onToggle: () => void;
  isDarkMode: boolean;
}

export default function IoTControl({ enabled, onToggle, isDarkMode }: IoTControlProps) {
  return (
    <button
      onClick={onToggle}
      className={cn(
        "group relative flex items-center gap-4 px-6 py-3 rounded-2xl border transition-all duration-500 overflow-hidden",
        enabled 
          ? "bg-emerald-500 border-emerald-400 text-black shadow-[0_0_30px_rgba(16,185,129,0.3)]" 
          : isDarkMode 
            ? "bg-white/[0.02] border-white/5 text-slate-500 hover:bg-white/[0.05] hover:border-white/10" 
            : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
      )}
    >
      {/* Background Scanning Effect when enabled */}
      {enabled && (
        <motion.div
          className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full"
          animate={{ translateX: ['100%', '-100%'] }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
        />
      )}

      <div className="relative z-10">
        <Cpu className={cn(
          "w-6 h-6 transition-all duration-700",
          enabled ? "rotate-180 scale-110" : "opacity-50"
        )} />
        {enabled && (
          <motion.div
            layoutId="iot-pulse"
            className="absolute -inset-2 bg-white/30 rounded-full blur-md"
            animate={{ scale: [1, 1.8, 1], opacity: [0.3, 0, 0.3] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          />
        )}
      </div>
      
      <div className="text-left relative z-10">
        <p className={cn(
          "text-[10px] font-bold uppercase tracking-wider leading-none mb-1.5",
          enabled ? "text-black/60" : "text-slate-500"
        )}>
          IoT Status
        </p>
        <div className="flex items-center gap-2">
          <p className="text-xs font-bold leading-none tracking-widest">
            {enabled ? 'SYSTEM ACTIVE' : 'STANDBY MODE'}
          </p>
          {enabled && (
            <motion.div 
              animate={{ opacity: [1, 0.3, 1] }}
              transition={{ duration: 0.5, repeat: Infinity }}
              className="w-1.5 h-1.5 rounded-full bg-black"
            />
          )}
        </div>
      </div>
      
      {/* Tooltip */}
      <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-3 px-4 py-2 rounded-xl bg-black text-white text-[10px] font-bold tracking-widest whitespace-nowrap opacity-0 group-hover:opacity-100 transition-all translate-y-2 group-hover:translate-y-0 pointer-events-none border border-white/10 uppercase">
        Toggle Real-Time Streaming
      </div>
    </button>
  );
}
