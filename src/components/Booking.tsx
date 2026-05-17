import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Room } from '../types';
import { 
  Calendar as CalendarIcon, 
  Clock, 
  Users, 
  MapPin, 
  CheckCircle2, 
  ChevronRight, 
  FileText, 
  Upload, 
  ShieldCheck,
  AlertCircle,
  Activity,
  Zap,
  Cpu,
  Shield
} from 'lucide-react';
import { cn } from '../lib/utils';

interface BookingProps {
  rooms: Room[];
  isDarkMode: boolean;
  currentUser: any;
  onReserve?: (roomId: string) => void;
  onFreeRoom?: (roomId: string) => void;
  preSelectedRoomId?: string | null;
  onClearPreSelectedRoom?: () => void;
}

export default function Booking({ rooms, isDarkMode, currentUser, onReserve, onFreeRoom, preSelectedRoomId, onClearPreSelectedRoom }: BookingProps) {
  const [selectedRoom, setSelectedRoom] = useState<string | null>(preSelectedRoomId || null);
  const [selectedBlock, setSelectedBlock] = useState<'D' | 'E' | 'F' | 'Main'>('D');

  React.useEffect(() => {
    if (preSelectedRoomId) {
      setSelectedRoom(preSelectedRoomId);
      const room = rooms.find(r => r.id === preSelectedRoomId);
      if (room) {
        setSelectedBlock(room.block as any);
      }
    }
  }, [preSelectedRoomId, rooms]);

  React.useEffect(() => {
    return () => {
      onClearPreSelectedRoom?.();
    };
  }, []);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [startTime, setStartTime] = useState('10:00');
  const [endTime, setEndTime] = useState('11:00');
  const [hasApproval, setHasApproval] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [bookingStatus, setBookingStatus] = useState<'idle' | 'verifying' | 'success'>('idle');

  const availableRooms = rooms.filter(r => r.status === 'free' && r.block === selectedBlock);
  const occupiedRooms = rooms.filter(r => r.status === 'occupied' && r.block === selectedBlock);

  const handleUpload = () => {
    setIsUploading(true);
    setTimeout(() => {
      setIsUploading(false);
      setHasApproval(true);
    }, 2000);
  };

  const handleBooking = async () => {
    if (!hasApproval || !selectedRoom) return;
    setBookingStatus('verifying');
    
    if (onReserve) {
      await onReserve(selectedRoom);
    }
    
    setTimeout(() => {
      setBookingStatus('success');
    }, 1500);
  };

  if (bookingStatus === 'success') {
    return (
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex flex-col items-center justify-center h-[60vh] text-center"
      >
        <div className="w-20 h-20 bg-emerald-500 rounded-3xl flex items-center justify-center mb-8 shadow-lg shadow-emerald-500/20">
          <CheckCircle2 className="w-10 h-10 text-black" />
        </div>
        <h2 className="text-4xl font-bold mb-4 tracking-tight">Booking Confirmed</h2>
        <p className="text-slate-500 max-w-md font-medium leading-relaxed">
          Your reservation request has been successfully submitted. System administrators will review your request and the uploaded approval letter shortly.
        </p>
        <button 
          onClick={() => setBookingStatus('idle')}
          className="mt-10 px-10 py-4 bg-emerald-500 text-black rounded-xl font-bold text-sm uppercase tracking-widest shadow-lg transition-all hover:scale-105"
        >
          Return to Dashboard
        </button>
      </motion.div>
    );
  }

  return (
    <div className="space-y-10">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Space Reservation</h2>
          <p className="text-slate-500 text-sm mt-1">Book and manage campus room availability</p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-orange-500/10 text-orange-500 text-xs font-bold border border-orange-500/20 tracking-wider">
          <ShieldCheck className="w-4 h-4" />
          APPROVAL REQUIRED
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Booking Form */}
        <div className={cn(
          "lg:col-span-1 p-10 rounded-[2.5rem] border relative overflow-hidden flex flex-col gap-8",
          isDarkMode ? "bg-[#111111] border-white/10" : "bg-white border-slate-200 shadow-xl shadow-slate-200/40"
        )}>
          {/* Decorative element */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full blur-3xl -mr-16 -mt-16" />

          <div className="relative z-10">
            <h3 className="text-2xl font-bold tracking-tight">Reservation Details</h3>
            <p className="text-slate-500 text-sm mt-1">Configure your campus space request</p>
          </div>
          
          <div className="space-y-8 relative z-10">
            <div className="space-y-3">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] block ml-1">Target Space</label>
              <div className={cn(
                "group flex items-center gap-4 px-5 py-4 rounded-2xl border transition-all duration-300",
                isDarkMode 
                  ? "bg-white/5 border-white/10 focus-within:border-emerald-500/50 focus-within:bg-white/[0.07]" 
                  : "bg-slate-50 border-slate-200 focus-within:border-emerald-500/50 focus-within:bg-white focus-within:shadow-lg focus-within:shadow-emerald-500/5"
              )}>
                <MapPin className="w-5 h-5 text-emerald-500 group-focus-within:scale-110 transition-transform" />
                <select 
                  value={selectedRoom || ''}
                  onChange={(e) => setSelectedRoom(e.target.value)}
                  className="bg-transparent border-none outline-none text-sm font-bold w-full appearance-none cursor-pointer"
                >
                  <option value="" disabled>Select a room</option>
                  {rooms.filter(r => r.status === 'free').map(room => (
                    <option key={room.id} value={room.id} className="text-slate-900">
                      {room.name} • Block {room.block}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-3">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] block ml-1">Schedule</label>
              <div className="grid grid-cols-1 gap-4">
                <div className={cn(
                  "group flex items-center gap-4 px-5 py-4 rounded-2xl border transition-all duration-300",
                  isDarkMode 
                    ? "bg-white/5 border-white/10 focus-within:border-emerald-500/50" 
                    : "bg-slate-50 border-slate-200 focus-within:border-emerald-500/50 focus-within:bg-white focus-within:shadow-lg focus-within:shadow-emerald-500/5"
                )}>
                  <CalendarIcon className="w-5 h-5 text-emerald-500" />
                  <input 
                    type="date" 
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="bg-transparent border-none outline-none text-sm font-bold w-full"
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className={cn(
                    "group flex items-center gap-4 px-5 py-4 rounded-2xl border transition-all duration-300",
                    isDarkMode 
                      ? "bg-white/5 border-white/10 focus-within:border-emerald-500/50" 
                      : "bg-slate-50 border-slate-200 focus-within:border-emerald-500/50 focus-within:bg-white focus-within:shadow-lg focus-within:shadow-emerald-500/5"
                  )}>
                    <Clock className="w-5 h-5 text-emerald-500" />
                    <input 
                      type="time" 
                      value={startTime}
                      onChange={(e) => setStartTime(e.target.value)}
                      className="bg-transparent border-none outline-none text-sm font-bold w-full"
                    />
                  </div>
                  <div className={cn(
                    "group flex items-center gap-4 px-5 py-4 rounded-2xl border transition-all duration-300",
                    isDarkMode 
                      ? "bg-white/5 border-white/10 focus-within:border-emerald-500/50" 
                      : "bg-slate-50 border-slate-200 focus-within:border-emerald-500/50 focus-within:bg-white focus-within:shadow-lg focus-within:shadow-emerald-500/5"
                  )}>
                    <Clock className="w-5 h-5 text-emerald-500" />
                    <input 
                      type="time" 
                      value={endTime}
                      onChange={(e) => setEndTime(e.target.value)}
                      className="bg-transparent border-none outline-none text-sm font-bold w-full"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Admin Approval Step */}
            <div className={cn(
              "p-8 rounded-[2rem] border-2 border-dashed transition-all duration-500",
              hasApproval 
                ? 'bg-emerald-500/5 border-emerald-500/40' 
                : isDarkMode ? 'bg-white/5 border-white/10' : 'bg-slate-50 border-slate-200'
            )}>
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className={cn(
                    "w-8 h-8 rounded-lg flex items-center justify-center",
                    hasApproval ? "bg-emerald-500 text-black" : "bg-slate-200 text-slate-500"
                  )}>
                    <FileText className="w-4 h-4" />
                  </div>
                  <span className="text-xs font-bold uppercase tracking-widest">Approval Letter</span>
                </div>
                {hasApproval && (
                  <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}>
                    <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                  </motion.div>
                )}
              </div>

              {!hasApproval ? (
                <button 
                  onClick={handleUpload}
                  disabled={isUploading}
                  className="w-full py-4 rounded-xl bg-emerald-500 text-black text-xs font-bold flex items-center justify-center gap-3 transition-all hover:shadow-lg hover:shadow-emerald-500/20 active:scale-95 uppercase tracking-widest"
                >
                  {isUploading ? (
                    <>
                      <motion.div 
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                      >
                        <Zap className="w-4 h-4" />
                      </motion.div>
                      Verifying...
                    </>
                  ) : (
                    <>
                      <Upload className="w-4 h-4" />
                      Upload Document
                    </>
                  )}
                </button>
              ) : (
                <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center gap-3">
                  <ShieldCheck className="w-4 h-4 text-emerald-500" />
                  <p className="text-[10px] font-bold text-emerald-500 uppercase tracking-[0.2em]">
                    Verified: AUTH-2026-X9
                  </p>
                </div>
              )}
            </div>

            {!hasApproval && (
              <div className="flex items-start gap-3 p-4 rounded-2xl bg-orange-500/5 border border-orange-500/10">
                <AlertCircle className="w-5 h-5 text-orange-500 shrink-0" />
                <p className="text-[11px] font-medium text-orange-600/80 leading-relaxed">
                  A scanned approval letter from the department head is required to confirm this reservation.
                </p>
              </div>
            )}

            <button 
              onClick={handleBooking}
              disabled={!hasApproval || !selectedRoom || bookingStatus === 'verifying'}
              className={cn(
                "w-full py-5 rounded-2xl font-bold text-sm tracking-[0.2em] uppercase transition-all duration-300 flex items-center justify-center gap-3 group",
                hasApproval && selectedRoom
                  ? 'bg-slate-900 text-white hover:bg-black shadow-xl shadow-slate-900/20 active:scale-[0.98]'
                  : 'bg-slate-100 text-slate-400 cursor-not-allowed'
              )}
            >
              {bookingStatus === 'verifying' ? (
                <>
                  <motion.div 
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                  >
                    <ShieldCheck className="w-5 h-5" />
                  </motion.div>
                  Securing Space...
                </>
              ) : (
                <>
                  Confirm Booking
                  <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>
          </div>
        </div>

        {/* Room Selection */}
        <div className="lg:col-span-2 space-y-8">
          <div className="flex items-center justify-between px-2">
            <div>
              <h3 className="text-xl font-bold tracking-tight">Select Campus Space</h3>
              <p className="text-slate-500 text-xs mt-1">Choose an available room from the list</p>
            </div>
            <div className={cn(
              "flex p-1 rounded-xl border",
              isDarkMode ? "bg-white/5 border-white/10" : "bg-slate-100 border-slate-200"
            )}>
              {['D', 'E', 'F', 'Main'].map(block => (
                <button
                  key={block}
                  onClick={() => setSelectedBlock(block as any)}
                  className={cn(
                    "px-4 py-1.5 rounded-lg text-xs font-bold transition-all uppercase tracking-wider",
                    selectedBlock === block 
                      ? 'bg-emerald-500 text-black shadow-sm' 
                      : 'text-slate-500 hover:text-slate-900'
                  )}
                >
                  {block}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {availableRooms.map(room => (
              <motion.div
                key={room.id}
                whileHover={{ y: -4 }}
                onClick={() => setSelectedRoom(room.id)}
                className={cn(
                  "p-6 rounded-3xl border cursor-pointer transition-all relative overflow-hidden group",
                  selectedRoom === room.id 
                    ? 'border-emerald-500 bg-emerald-500/5 shadow-lg shadow-emerald-500/10' 
                    : isDarkMode ? 'bg-[#111111] border-white/5 hover:border-emerald-500/20' : 'bg-white border-slate-200 shadow-sm hover:shadow-md'
                )}
              >
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <div className={cn(
                      "w-10 h-10 rounded-xl flex items-center justify-center transition-all",
                      selectedRoom === room.id ? "bg-emerald-500 text-black" : "bg-emerald-500/10 text-emerald-500"
                    )}>
                      <Cpu className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Block {room.block}</span>
                      <h4 className="font-bold text-lg tracking-tight">{room.name}</h4>
                    </div>
                  </div>
                  {selectedRoom === room.id && <CheckCircle2 className="w-5 h-5 text-emerald-500" />}
                </div>

                <div className="grid grid-cols-2 gap-3 mb-6">
                  <div className={cn(
                    "p-3 rounded-xl border",
                    isDarkMode ? "bg-white/5 border-white/5" : "bg-slate-50 border-slate-100"
                  )}>
                    <div className="flex items-center gap-2 mb-1">
                      <Users className="w-3 h-3 text-emerald-500" />
                      <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Capacity</span>
                    </div>
                    <p className="text-sm font-bold">{room.capacity} Units</p>
                  </div>
                  <div className={cn(
                    "p-3 rounded-xl border",
                    isDarkMode ? "bg-white/5 border-white/5" : "bg-slate-50 border-slate-100"
                  )}>
                    <div className="flex items-center gap-2 mb-1">
                      <Activity className="w-3 h-3 text-emerald-500" />
                      <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Status</span>
                    </div>
                    <p className="text-sm font-bold text-emerald-500 uppercase">Ready</p>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-white/5">
                  <div className="flex gap-2">
                    {room.facilities.slice(0, 2).map(f => (
                      <span key={f} className={cn(
                        "px-2 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider",
                        isDarkMode ? "bg-white/5 text-slate-500" : "bg-slate-100 text-slate-500"
                      )}>
                        {f}
                      </span>
                    ))}
                  </div>
                  <ChevronRight className={cn(
                    "w-4 h-4 transition-transform group-hover:translate-x-1",
                    selectedRoom === room.id ? "text-emerald-500" : "text-slate-500"
                  )} />
                </div>
              </motion.div>
            ))}
          </div>

          {occupiedRooms.length > 0 && (
            <div className="mt-12 space-y-6">
              <div className="px-2">
                <h3 className="text-xl font-bold tracking-tight">Occupied Spaces</h3>
                <p className="text-slate-500 text-xs mt-1">Rooms currently in use</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {occupiedRooms.map(room => (
                  <div
                    key={room.id}
                    className={cn(
                      "p-6 rounded-3xl border transition-all",
                      isDarkMode ? "bg-[#111111] border-white/5" : "bg-white border-slate-200 shadow-sm"
                    )}
                  >
                    <div className="flex items-center justify-between mb-6">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-orange-500/10 flex items-center justify-center">
                          <Shield className="w-5 h-5 text-orange-500" />
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Block {room.block}</span>
                          <h4 className="font-bold text-lg tracking-tight">{room.name}</h4>
                        </div>
                      </div>
                      <span className="px-2 py-1 rounded-lg bg-orange-500/10 text-orange-500 text-[10px] font-bold uppercase tracking-wider">Occupied</span>
                    </div>
                    
                    {currentUser?.role === 'admin' && (
                      <button
                        onClick={() => onFreeRoom?.(room.id)}
                        className="w-full py-2.5 rounded-lg border border-emerald-500/20 text-emerald-500 text-xs font-bold uppercase tracking-wider transition-all hover:bg-emerald-500/5"
                      >
                        Override Session
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
