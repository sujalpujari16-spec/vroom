import React from "react";
import { Room } from "../types";
import { AlertCircle, CheckCircle2, User, Clock, MapPin, ShieldAlert } from "lucide-react";
import { cn } from "../lib/utils";

interface ReportsProps {
  rooms: Room[];
  isDarkMode: boolean;
  currentUser: any;
  onResolveIssue: (roomId: string) => void;
  onSetMaintenance: (roomId: string) => void;
}

export default function Reports({ rooms, isDarkMode, currentUser, onResolveIssue, onSetMaintenance }: ReportsProps) {
  const roomsWithIssues = rooms.filter(r => r.issueDescription || r.status === 'maintenance');

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-2">
        <h2 className="text-3xl font-bold tracking-tight">Issue Reports</h2>
        <p className="text-slate-500 font-medium">Manage all reported issues and maintenance status across campus.</p>
      </div>

      {roomsWithIssues.length === 0 ? (
        <div className={cn(
          "flex flex-col items-center justify-center p-20 rounded-[2.5rem] border-2 border-dashed transition-all",
          isDarkMode ? "bg-white/[0.02] border-white/5" : "bg-slate-50 border-slate-200"
        )}>
          <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 flex items-center justify-center mb-4">
            <CheckCircle2 className="w-8 h-8 text-emerald-500" />
          </div>
          <h3 className="text-xl font-bold mb-2">All Clear!</h3>
          <p className="text-slate-500 font-medium">No issues reported at the moment.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {roomsWithIssues.map((room) => (
            <div
              key={room.id}
              className={cn(
                "group p-6 rounded-[2rem] border transition-all duration-300 hover:shadow-xl",
                room.status === 'maintenance' 
                  ? (isDarkMode ? "bg-red-500/5 border-red-500/10" : "bg-red-50 border-red-100")
                  : (isDarkMode ? "bg-orange-500/5 border-orange-500/10" : "bg-orange-50 border-orange-100")
              )}
            >
              <div className="flex items-start justify-between mb-6">
                <div>
                  <h3 className="text-xl font-bold tracking-tight">{room.name}</h3>
                  <div className="flex items-center gap-2 mt-1">
                    <MapPin className="w-3 h-3 text-slate-400" />
                    <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Floor {room.floor} • Block {room.block}</span>
                  </div>
                </div>
                <span className={cn(
                  "px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest border",
                  room.status === 'maintenance' 
                    ? "bg-red-500/10 text-red-500 border-red-500/20" 
                    : "bg-orange-500/10 text-orange-500 border-orange-500/20"
                )}>
                  {room.status}
                </span>
              </div>

              <div className={cn(
                "p-4 rounded-2xl mb-6",
                isDarkMode ? "bg-black/20" : "bg-white/50"
              )}>
                <div className="flex items-center gap-2 mb-2">
                  <AlertCircle className={cn(
                    "w-4 h-4",
                    room.status === 'maintenance' ? "text-red-500" : "text-orange-500"
                  )} />
                  <span className="text-[10px] font-bold uppercase tracking-widest">Description</span>
                </div>
                <p className="text-xs font-medium text-slate-700 dark:text-slate-300 leading-relaxed">
                  {room.issueDescription || "No description provided."}
                </p>
                <div className="flex items-center gap-2 mt-4 pt-4 border-t border-black/5 dark:border-white/5">
                  <User className="w-3 h-3 text-slate-400" />
                  <span className="text-[10px] text-slate-500 font-medium">Reported by: {room.reportedBy || "Unknown"}</span>
                </div>
              </div>

              <div className="space-y-3">
                {room.status !== 'maintenance' && (
                  <button
                    onClick={() => onSetMaintenance(room.id)}
                    className="w-full py-3 bg-orange-500 text-white rounded-xl font-bold text-[10px] uppercase tracking-widest hover:bg-orange-600 transition-all flex items-center justify-center gap-2"
                  >
                    <ShieldAlert className="w-3.5 h-3.5" />
                    Move to Maintenance
                  </button>
                )}
                <button
                  onClick={() => onResolveIssue(room.id)}
                  className="w-full py-3 bg-emerald-500 text-white rounded-xl font-bold text-[10px] uppercase tracking-widest hover:bg-emerald-600 transition-all flex items-center justify-center gap-2"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Resolve & Clear
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
