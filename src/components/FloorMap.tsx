import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Room } from '../types';
import { Info, Users, Clock, Wind, Monitor, Compass, Map as MapIcon, Navigation, Shield, Zap, Activity, Target, Radio, Cpu, Layers, Calendar as CalendarIcon, AlertCircle, CheckCircle2 } from 'lucide-react';
import { cn } from '../lib/utils';

interface FloorMapProps {
  rooms: Room[];
  isDarkMode: boolean;
  currentUser: any;
  onReserve?: (roomId: string) => void;
  onFreeRoom?: (roomId: string) => void;
  onReportIssue?: (roomId: string, description: string) => void;
  onResolveIssue?: (roomId: string) => void;
  onSetMaintenance?: (roomId: string) => void;
  onOccupyRoom?: (roomId: string) => void;
  onNavigateToBooking?: (roomId: string) => void;
}

export default function FloorMap({ rooms, isDarkMode, currentUser, onReserve, onFreeRoom, onReportIssue, onResolveIssue, onSetMaintenance, onOccupyRoom, onNavigateToBooking }: FloorMapProps) {
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  const [isReporting, setIsReporting] = useState(false);
  const [issueDescription, setIssueDescription] = useState('');
  const [currentFloor, setCurrentFloor] = useState(2);
  const [currentBlock, setCurrentBlock] = useState<'D' | 'E' | 'F' | 'Main'>('D');

  React.useEffect(() => {
    const availableFloors = Array.from(new Set(rooms.filter(r => r.block === currentBlock).map(r => r.floor))).sort((a, b) => a - b);
    if (availableFloors.length > 0 && !availableFloors.includes(currentFloor)) {
      setCurrentFloor(availableFloors[0]);
    }
  }, [currentBlock, rooms, currentFloor]);

  const floorRooms = rooms.filter(r => r.floor === currentFloor && r.block === currentBlock);

  const handleReserve = () => {
    if (selectedRoom) {
      onNavigateToBooking?.(selectedRoom.id);
    }
  };

  const handleFreeRoom = () => {
    if (selectedRoom && onFreeRoom) {
      onFreeRoom(selectedRoom.id);
    }
  };

  const handleReportIssue = () => {
    if (selectedRoom && onReportIssue && issueDescription.trim()) {
      onReportIssue(selectedRoom.id, issueDescription);
      setIsReporting(false);
      setIssueDescription('');
    }
  };

  const handleResolveIssue = () => {
    if (selectedRoom && onResolveIssue) {
      onResolveIssue(selectedRoom.id);
    }
  };

  const handleSetMaintenance = () => {
    if (selectedRoom && onSetMaintenance) {
      onSetMaintenance(selectedRoom.id);
    }
  };

  const handleOccupyRoom = () => {
    if (selectedRoom && onOccupyRoom) {
      onOccupyRoom(selectedRoom.id);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Interactive Floor Map</h2>
          <p className="text-slate-500 text-sm mt-1">Select a room to view details and book</p>
        </div>
        
        <div className="flex flex-col gap-3">
          <div className={cn(
            "flex p-1 rounded-xl border",
            isDarkMode ? "bg-white/5 border-white/10" : "bg-slate-100 border-slate-200"
          )}>
            {['D', 'E', 'F', 'Main'].map(block => (
              <button
                key={block}
                onClick={() => setCurrentBlock(block as any)}
                className={cn(
                  "px-4 py-1.5 rounded-lg text-xs font-bold transition-all uppercase tracking-wider",
                  currentBlock === block 
                    ? "bg-white text-slate-900 shadow-sm" 
                    : "text-slate-500 hover:text-slate-900"
                )}
              >
                Block {block}
              </button>
            ))}
          </div>
          <div className={cn(
            "flex p-1 rounded-xl border",
            isDarkMode ? "bg-white/5 border-white/10" : "bg-slate-100 border-slate-200"
          )}>
            {Array.from(new Set(rooms.filter(r => r.block === currentBlock).map(r => r.floor))).sort((a, b) => a - b).map(floor => (
              <button
                key={floor}
                onClick={() => setCurrentFloor(floor)}
                className={cn(
                  "px-4 py-1.5 rounded-lg text-xs font-bold transition-all uppercase tracking-wider",
                  currentFloor === floor 
                    ? "bg-white text-slate-900 shadow-sm" 
                    : "text-slate-500 hover:text-slate-900"
                )}
              >
                Floor {floor}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Main Map Area */}
        <div className={cn(
          "lg:col-span-3 min-h-[600px] rounded-3xl border relative overflow-hidden transition-all",
          isDarkMode ? "bg-[#050505] border-white/10" : "bg-slate-50 border-slate-200 shadow-sm"
        )}>
          {/* Simple Grid Background */}
          <div className="absolute inset-0 opacity-[0.03]" 
               style={{ backgroundImage: 'radial-gradient(#000 1px, transparent 1px)', backgroundSize: '20px 20px' }} />
          
          <div className="absolute inset-0 flex items-center justify-center p-8">
            <div className="relative w-full h-full max-w-4xl bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-200 dark:border-white/5 overflow-hidden">
              {/* Rooms Layer */}
              <div className="absolute inset-0 p-6 grid grid-cols-4 grid-rows-3 gap-4">
                {floorRooms.length > 0 ? (
                  floorRooms.map((room) => (
                    <motion.button
                      key={room.id}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => setSelectedRoom(room)}
                      className={cn(
                        "relative rounded-xl border-2 transition-all flex flex-col items-center justify-center gap-2 p-4",
                        room.status === 'occupied' 
                          ? "bg-red-50 border-red-200 text-red-700 dark:bg-red-500/10 dark:border-red-500/20 dark:text-red-400" 
                          : room.status === 'maintenance'
                          ? "bg-orange-50 border-orange-200 text-orange-700 dark:bg-orange-500/10 dark:border-orange-500/20 dark:text-orange-400"
                          : "bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-emerald-500/10 dark:border-emerald-500/20 dark:text-emerald-400",
                        selectedRoom?.id === room.id && "ring-4 ring-blue-500/20 border-blue-500"
                      )}
                    >
                      <span className="text-[10px] font-bold uppercase tracking-wider">{room.name}</span>
                      <div className="flex items-center gap-1.5">
                        <div className={cn(
                          "w-2 h-2 rounded-full",
                          room.status === 'occupied' ? "bg-red-500" : room.status === 'maintenance' ? "bg-orange-500" : "bg-emerald-500"
                        )} />
                        <span className="text-[10px] font-medium opacity-70">
                          {room.currentOccupancy}/{room.capacity}
                        </span>
                      </div>
                    </motion.button>
                  ))
                ) : (
                  <div className="col-span-4 row-span-3 flex flex-col items-center justify-center text-slate-400">
                    <MapIcon className="w-12 h-12 mb-4 opacity-20" />
                    <p className="text-sm font-medium">No rooms found on this floor</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Room Details Sidebar */}
        <AnimatePresence mode="wait">
          {selectedRoom ? (
            <motion.div
              key={selectedRoom.id}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className={cn(
                "p-10 rounded-[2.5rem] border flex flex-col gap-8 relative overflow-hidden",
                isDarkMode ? "bg-white/5 border-white/10 backdrop-blur-xl" : "bg-white border-slate-200 shadow-xl shadow-slate-200/50"
              )}
            >
              {/* Decorative background element */}
              <div className={cn(
                "absolute -top-24 -right-24 w-48 h-48 rounded-full blur-3xl opacity-20",
                selectedRoom.status === 'free' ? "bg-emerald-500" : "bg-orange-500"
              )} />

              <div className="relative z-10">
                <div className="flex items-center justify-between mb-2">
                  <span className={cn(
                    "px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest border",
                    selectedRoom.status === 'free' 
                      ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20" 
                      : selectedRoom.status === 'maintenance'
                      ? "bg-orange-500/10 text-orange-500 border-orange-500/20"
                      : "bg-red-500/10 text-red-500 border-red-500/20"
                  )}>
                    {selectedRoom.status}
                  </span>
                  <div className="flex gap-1">
                    <div className="w-1.5 h-1.5 rounded-full bg-slate-300" />
                    <div className="w-1.5 h-1.5 rounded-full bg-slate-300" />
                    <div className="w-1.5 h-1.5 rounded-full bg-slate-300" />
                  </div>
                </div>
                <h3 className="text-4xl font-bold tracking-tight mb-1">{selectedRoom.name}</h3>
                <p className="text-slate-500 text-sm font-medium">Block {selectedRoom.block} • Floor {selectedRoom.floor}</p>
              </div>

              <div className="grid grid-cols-2 gap-4 relative z-10">
                <div className={cn(
                  "p-6 rounded-3xl border flex flex-col gap-2 transition-all hover:scale-[1.02]",
                  isDarkMode ? "bg-white/5 border-white/5" : "bg-slate-50 border-slate-100"
                )}>
                  <Users className="w-5 h-5 text-emerald-500 mb-1" />
                  <span className="text-[10px] text-slate-500 uppercase tracking-wider font-bold">Occupancy</span>
                  <div className="flex items-end gap-1">
                    <span className="text-2xl font-bold leading-none">{selectedRoom.currentOccupancy}</span>
                    <span className="text-sm text-slate-400 font-medium leading-none mb-0.5">/ {selectedRoom.capacity}</span>
                  </div>
                </div>

                <div className={cn(
                  "p-6 rounded-3xl border flex flex-col gap-2 transition-all hover:scale-[1.02]",
                  isDarkMode ? "bg-white/5 border-white/5" : "bg-slate-50 border-slate-100"
                )}>
                  <MapIcon className="w-5 h-5 text-emerald-500 mb-1" />
                  <span className="text-[10px] text-slate-500 uppercase tracking-wider font-bold">Location</span>
                  <span className="text-lg font-bold leading-none">Level {selectedRoom.floor}</span>
                </div>
              </div>

              <div className="space-y-4 relative z-10">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-slate-500 uppercase tracking-wider font-bold">Equipped With</span>
                  <span className="text-[10px] text-emerald-500 font-bold">{selectedRoom.facilities.length} items</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {selectedRoom.facilities.map(f => (
                    <span key={f} className={cn(
                      "px-4 py-2 rounded-xl text-[10px] font-bold border flex items-center gap-2 transition-all hover:bg-emerald-500/5",
                      isDarkMode ? "bg-white/5 border-white/10 text-slate-400" : "bg-white border-slate-200 text-slate-600 shadow-sm"
                    )}>
                      {f === 'AC' ? <Wind className="w-3.5 h-3.5" /> : <Monitor className="w-3.5 h-3.5" />}
                      {f}
                    </span>
                  ))}
                </div>
              </div>

              {(selectedRoom.issueDescription || selectedRoom.status === 'maintenance') && (
                <div className={cn(
                  "p-5 rounded-3xl border relative z-10",
                  selectedRoom.status === 'maintenance' 
                    ? (isDarkMode ? "bg-red-500/5 border-red-500/10" : "bg-red-50 border-red-100")
                    : (isDarkMode ? "bg-orange-500/5 border-orange-500/10" : "bg-orange-50 border-orange-100")
                )}>
                  <div className="flex items-center gap-2 mb-3">
                    <AlertCircle className={cn(
                      "w-4 h-4",
                      selectedRoom.status === 'maintenance' ? "text-red-500" : "text-orange-500"
                    )} />
                    <span className={cn(
                      "text-[10px] font-bold uppercase tracking-widest",
                      selectedRoom.status === 'maintenance' ? "text-red-600" : "text-orange-600"
                    )}>
                      {selectedRoom.status === 'maintenance' ? 'Maintenance Mode' : 'Reported Issue'}
                    </span>
                  </div>
                  {selectedRoom.issueDescription && (
                    <>
                      <p className="text-xs font-medium text-slate-700 dark:text-slate-300 mb-2">{selectedRoom.issueDescription}</p>
                      <p className="text-[10px] text-slate-500 font-medium italic">Reported by: {selectedRoom.reportedBy}</p>
                    </>
                  )}
                  
                  {currentUser?.role === 'admin' && selectedRoom.status !== 'maintenance' && (
                    <button 
                      onClick={handleSetMaintenance}
                      className="mt-3 w-full py-2 bg-orange-500 text-white rounded-lg font-bold text-[10px] uppercase tracking-widest hover:bg-orange-600 transition-all"
                    >
                      Move to Maintenance
                    </button>
                  )}
                </div>
              )}

              {selectedRoom.nextEvent && (
                <div className={cn(
                  "p-5 rounded-3xl border relative z-10",
                  isDarkMode ? "bg-emerald-500/5 border-emerald-500/10" : "bg-emerald-50 border-emerald-100"
                )}>
                  <div className="flex items-center gap-2 mb-3">
                    <Clock className="w-4 h-4 text-emerald-500" />
                    <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest">Next Scheduled</span>
                  </div>
                  <h4 className="font-bold text-sm mb-1">{selectedRoom.nextEvent.title}</h4>
                  <p className="text-[10px] text-slate-500 font-medium">
                    {new Date(selectedRoom.nextEvent.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - 
                    {new Date(selectedRoom.nextEvent.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              )}

              <div className="mt-auto pt-8 space-y-4 relative z-10">
                {selectedRoom.status !== 'maintenance' ? (
                  <>
                    <button 
                      onClick={handleReserve}
                      className="w-full py-5 bg-slate-900 dark:bg-white dark:text-slate-900 text-white rounded-[1.25rem] font-bold text-sm uppercase tracking-widest hover:opacity-90 transition-all flex items-center justify-center gap-3 shadow-xl shadow-slate-900/20 dark:shadow-white/10 active:scale-[0.98]"
                    >
                      <CalendarIcon className="w-4 h-4" />
                      Reserve Space
                    </button>

                    {!isReporting ? (
                      <button 
                        onClick={() => setIsReporting(true)}
                        className="w-full py-4 border-2 border-slate-200 dark:border-white/10 text-slate-500 rounded-[1.25rem] font-bold text-[10px] uppercase tracking-widest hover:bg-orange-50 hover:border-orange-100 hover:text-orange-500 dark:hover:bg-orange-500/10 dark:hover:border-orange-500/20 transition-all flex items-center justify-center gap-2"
                      >
                        <AlertCircle className="w-3.5 h-3.5" />
                        Report Issue
                      </button>
                    ) : (
                      <div className="space-y-3 p-4 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10">
                        <textarea
                          placeholder="Describe the issue (e.g., AC not working, broken chair)..."
                          value={issueDescription}
                          onChange={(e) => setIssueDescription(e.target.value)}
                          className="w-full bg-transparent border-none outline-none text-xs font-medium resize-none h-20 placeholder:text-slate-400"
                        />
                        <div className="flex gap-2">
                          <button 
                            onClick={handleReportIssue}
                            className="flex-1 py-2 bg-orange-500 text-white rounded-lg font-bold text-[10px] uppercase tracking-widest hover:bg-orange-600 transition-all"
                          >
                            Submit Report
                          </button>
                          <button 
                            onClick={() => setIsReporting(false)}
                            className="px-4 py-2 border border-slate-200 dark:border-white/10 text-slate-500 rounded-lg font-bold text-[10px] uppercase tracking-widest hover:bg-slate-100 dark:hover:bg-white/5 transition-all"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    )}
                  </>
                ) : (
                  currentUser?.role === 'admin' && (
                    <button 
                      onClick={handleResolveIssue}
                      className="w-full py-5 bg-emerald-500 text-white rounded-[1.25rem] font-bold text-sm uppercase tracking-widest hover:bg-emerald-600 transition-all flex items-center justify-center gap-3 shadow-xl shadow-emerald-500/20 active:scale-[0.98]"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      Resolve & Free Room
                    </button>
                  )
                )}

                {selectedRoom.status === 'free' && currentUser?.role === 'admin' && onOccupyRoom && (
                  <button 
                    onClick={handleOccupyRoom}
                    className="w-full py-5 bg-slate-900 dark:bg-white dark:text-slate-900 text-white rounded-[1.25rem] font-bold text-sm uppercase tracking-widest hover:opacity-90 transition-all flex items-center justify-center gap-3 shadow-xl shadow-slate-900/20 dark:shadow-white/10 active:scale-[0.98]"
                  >
                    <Zap className="w-4 h-4" />
                    Occupy Now
                  </button>
                )}

                {selectedRoom.status === 'occupied' && currentUser?.role === 'admin' && onFreeRoom && (
                  <button 
                    onClick={handleFreeRoom}
                    className="w-full py-4 border-2 border-slate-200 dark:border-white/10 text-slate-500 rounded-[1.25rem] font-bold text-[10px] uppercase tracking-widest hover:bg-emerald-50 hover:border-emerald-100 hover:text-emerald-500 dark:hover:bg-emerald-500/10 dark:hover:border-emerald-500/20 transition-all flex items-center justify-center gap-2"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Mark as Free
                  </button>
                )}
              </div>
            </motion.div>
          ) : (
            <div className={cn(
              "p-8 rounded-3xl border flex flex-col items-center justify-center text-center",
              isDarkMode ? "bg-white/5 border-white/10" : "bg-white border-slate-200 shadow-sm"
            )}>
              <Info className="w-12 h-12 text-slate-300 mb-4" />
              <h3 className="text-xl font-bold mb-2">No Room Selected</h3>
              <p className="text-xs text-slate-500 leading-relaxed max-w-[180px]">
                Select a room from the map to view its details and availability.
              </p>
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
