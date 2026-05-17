import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Check, X, Clock, User, DoorOpen, ShieldAlert, Activity, Zap, Shield, Cpu } from 'lucide-react';
import { cn } from '../lib/utils';

interface Booking {
  id: number;
  roomId: string;
  roomName: string;
  userId: string;
  startTime: string;
  endTime: string;
  purpose: string;
  status: 'pending' | 'confirmed' | 'rejected' | 'completed';
}

interface BookingApprovalsProps {
  isDarkMode: boolean;
  onUpdate: () => void;
}

export default function BookingApprovals({ isDarkMode, onUpdate }: BookingApprovalsProps) {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchBookings = async () => {
    try {
      const res = await fetch('/api/bookings');
      const data = await res.json();
      setBookings(data);
    } catch (error) {
      console.error('Error fetching bookings:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleAction = async (bookingId: number, action: 'approve' | 'reject') => {
    try {
      const res = await fetch(`/api/bookings/${action}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bookingId, role: 'admin' })
      });
      if (res.ok) {
        fetchBookings();
        onUpdate();
      }
    } catch (error) {
      console.error(`Error ${action}ing booking:`, error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="flex flex-col items-center gap-4">
          <div className="w-8 h-8 border-4 border-emerald-500/20 border-t-emerald-500 rounded-full animate-spin" />
          <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Loading Requests...</p>
        </div>
      </div>
    );
  }

  const pendingBookings = bookings.filter(b => b.status === 'pending');
  const otherBookings = bookings.filter(b => b.status !== 'pending');

  return (
    <div className="space-y-10">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Booking Approvals</h2>
          <p className="text-slate-500 text-sm mt-1">Review and manage room reservation requests</p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500/10 text-amber-500 text-xs font-bold border border-amber-500/20 tracking-wider">
          <Clock className="w-4 h-4" />
          {pendingBookings.length} PENDING REQUESTS
        </div>
      </div>

      {pendingBookings.length > 0 ? (
        <div className="grid grid-cols-1 gap-6">
          {pendingBookings.map((booking, i) => (
            <motion.div
              key={booking.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.1 }}
              className={cn(
                "p-6 rounded-3xl border flex items-center justify-between transition-all relative overflow-hidden group",
                isDarkMode ? "bg-[#111111] border-white/10 hover:border-emerald-500/20" : "bg-white border-slate-200 shadow-sm hover:shadow-md"
              )}
            >
              <div className="flex items-center gap-6 relative z-10">
                <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20">
                  <DoorOpen className="w-7 h-7 text-emerald-500" />
                </div>
                <div>
                  <span className="text-[10px] text-emerald-500 font-bold uppercase tracking-wider mb-1 block">Request Origin</span>
                  <h3 className="text-xl font-bold tracking-tight mb-2">{booking.roomName}</h3>
                  <div className="flex items-center gap-8">
                    <div className="flex flex-col">
                      <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">User ID</span>
                      <span className="text-xs font-bold">{booking.userId}</span>
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Start Time</span>
                      <div className="flex items-center gap-1.5 text-xs font-bold text-slate-500">
                        <Clock className="w-3.5 h-3.5" />
                        {new Date(booking.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">End Time</span>
                      <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-600">
                        <Clock className="w-3.5 h-3.5" />
                        {new Date(booking.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </div>
                  </div>
                  <div className="mt-4 p-3 rounded-xl bg-white/5 border border-white/5">
                    <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block mb-1">Purpose</span>
                    <p className="text-xs font-medium text-slate-400 italic">"{booking.purpose}"</p>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 relative z-10">
                <button
                  onClick={() => handleAction(booking.id, 'reject')}
                  className="p-3 rounded-xl bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white transition-all border border-red-500/20"
                >
                  <X className="w-5 h-5" />
                </button>
                <button
                  onClick={() => handleAction(booking.id, 'approve')}
                  className="px-6 py-3 rounded-xl bg-emerald-500 text-black font-bold text-sm uppercase tracking-widest shadow-lg shadow-emerald-500/20 hover:scale-105 transition-all flex items-center gap-2"
                >
                  <Check className="w-4 h-4" />
                  Authorize
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className={cn(
          "p-16 rounded-[3rem] border border-dashed flex flex-col items-center justify-center text-center",
          isDarkMode ? "border-white/10 bg-white/5" : "border-slate-200 bg-slate-50"
        )}>
          <div className="w-20 h-20 rounded-3xl bg-slate-500/10 flex items-center justify-center mb-6 border border-slate-500/20">
            <ShieldAlert className="w-10 h-10 text-slate-500" />
          </div>
          <h3 className="text-xl font-bold mb-2">No Pending Requests</h3>
          <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">Monitoring system for new requests...</p>
        </div>
      )}

      <div className="mt-12">
        <div className="px-2 mb-6">
          <h3 className="text-xl font-bold tracking-tight">Recent History</h3>
          <p className="text-slate-500 text-xs mt-1">Log of processed reservation requests</p>
        </div>
        <div className="space-y-3">
          {otherBookings.slice(0, 5).map((booking) => (
            <div
              key={booking.id}
              className={cn(
                "p-4 rounded-2xl border flex items-center justify-between transition-all",
                isDarkMode ? "bg-white/5 border-white/5" : "bg-white border-slate-100 shadow-sm"
              )}
            >
              <div className="flex items-center gap-4">
                <div className={cn(
                  "w-10 h-10 rounded-xl flex items-center justify-center border",
                  booking.status === 'confirmed' ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20" : "bg-red-500/10 text-red-500 border-red-500/20"
                )}>
                  {booking.status === 'confirmed' ? <Check className="w-5 h-5" /> : <X className="w-5 h-5" />}
                </div>
                <div>
                  <h4 className="font-bold text-sm tracking-tight">{booking.roomName}</h4>
                  <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">{booking.userId}</span>
                </div>
              </div>
              <div className="text-right flex flex-col items-end">
                <span className={cn(
                  "text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-lg border",
                  booking.status === 'confirmed' ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20" : "bg-red-500/10 text-red-500 border-red-500/20"
                )}>
                  {booking.status}
                </span>
                <span className="text-[10px] text-slate-500 mt-1 font-bold uppercase tracking-widest">
                  {new Date(booking.startTime).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).toUpperCase()}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
