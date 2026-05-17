import React from "react";
import { motion } from "motion/react";
import {
  Building2,
  Users,
  CheckCircle2,
  AlertCircle,
  MapPin,
  TrendingUp,
  ArrowRight,
  Zap,
  Clock,
  Calendar as CalendarIcon,
} from "lucide-react";
import { Button } from "../components/ui/button";
import { Room } from "../types";
import { cn } from "../lib/utils";

interface DashboardProps {
  rooms: Room[];
  isDarkMode: boolean;
  currentUser: any;
  onReserve?: (roomId: string) => void;
  onFreeRoom?: (roomId: string) => void;
  onResolveIssue?: (roomId: string) => void;
  onSetMaintenance?: (roomId: string) => void;
  onOccupyRoom?: (roomId: string) => void;
  onNavigateToBooking?: (roomId: string) => void;
}

export default function Dashboard({ rooms, isDarkMode, currentUser, onReserve, onFreeRoom, onResolveIssue, onSetMaintenance, onOccupyRoom, onNavigateToBooking }: DashboardProps) {
  const [searchQuery, setSearchQuery] = React.useState("");
  const [filterStatus, setFilterStatus] = React.useState<string>("all");

  const filteredRooms = rooms.filter(room => {
    const matchesSearch = room.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         room.block.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = filterStatus === "all" || room.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const stats = [
    {
      label: "Total Rooms",
      value: rooms.length.toString(),
      icon: Building2,
      badge: "LIVE",
      badgeColor: "blue",
    },
    {
      label: "Occupied",
      value: rooms.filter(r => r.status === 'occupied').length.toString(),
      icon: Users,
      badge: "LIVE",
      badgeColor: "orange",
    },
    {
      label: "Available",
      value: rooms.filter(r => r.status === 'free').length.toString(),
      icon: CheckCircle2,
      badge: "LIVE",
      badgeColor: "emerald",
    },
    {
      label: "Maintenance",
      value: rooms.filter(r => r.status === 'maintenance').length.toString(),
      icon: AlertCircle,
      badge: "LIVE",
      badgeColor: "red",
    },
  ];

  const campusBlocks = [
    { name: "BLOCK D", rooms: rooms.filter(r => r.block === 'D').length, color: "emerald" },
    { name: "BLOCK E", rooms: rooms.filter(r => r.block === 'E').length, color: "emerald" },
    { name: "BLOCK F", rooms: rooms.filter(r => r.block === 'F').length, color: "emerald" },
    { name: "MAIN", rooms: rooms.filter(r => r.block === 'Main').length, color: "emerald" },
  ];

  const recommendedRoom = rooms
    .filter(r => r.status === 'free')
    .sort((a, b) => (b.capacity - a.capacity))[0];

  return (
    <div className="p-6 space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          const badgeColors = {
            blue: "text-blue-600",
            orange: "text-orange-600",
            emerald: "text-emerald-600",
            red: "text-red-600",
          };

          return (
            <div
              key={index}
              className="bg-white rounded-xl border border-gray-200 p-6"
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`${badgeColors[stat.badgeColor as keyof typeof badgeColors]}`}>
                  <Icon className="w-6 h-6" />
                </div>
                <span className={`text-xs font-bold ${badgeColors[stat.badgeColor as keyof typeof badgeColors]} flex items-center gap-1`}>
                  <span className="w-1.5 h-1.5 rounded-full bg-current"></span>
                  {stat.badge}
                </span>
              </div>
              <p className="text-sm font-medium text-gray-600 mb-1 uppercase tracking-wide">
                {stat.label}
              </p>
              <p className="text-4xl font-bold text-gray-900">{stat.value}</p>
            </div>
          );
        })}
      </div>

      {/* Search and Filter */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:w-96">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <TrendingUp className="w-4 h-4 text-slate-400 rotate-90" />
          </div>
          <input
            type="text"
            placeholder="Search by room name or block..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-white border border-gray-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all"
          />
        </div>
        <div className="flex items-center gap-2 w-full md:w-auto">
          {['all', 'free', 'occupied', 'maintenance'].map((status) => (
            <button
              key={status}
              onClick={() => setFilterStatus(status)}
              className={cn(
                "px-4 py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all border",
                filterStatus === status 
                  ? "bg-emerald-500 text-white border-emerald-500" 
                  : "bg-white text-slate-500 border-gray-200 hover:bg-slate-50"
              )}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recommended Space */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  Recommended Space
                </h2>
                <p className="text-sm text-gray-500 mt-1">
                  Best available room for your needs
                </p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                className="text-gray-600 hover:text-gray-900"
              >
                <ArrowRight className="w-5 h-5" />
              </Button>
            </div>

            {recommendedRoom && searchQuery === "" && filterStatus === "all" ? (
              <div className="border border-gray-200 rounded-lg p-6">
                <div className="flex items-start gap-3 mb-4">
                  <span className="px-3 py-1 bg-emerald-500 text-white text-xs font-bold rounded-full">
                    TOP PICK
                  </span>
                  <span className="px-3 py-1 bg-emerald-50 text-emerald-700 text-xs font-bold rounded-full flex items-center gap-1">
                    <Zap className="w-3 h-3" />
                    98% MATCH
                  </span>
                </div>

                <h3 className="text-3xl font-bold text-gray-900 mb-3">
                  {recommendedRoom.name}
                </h3>
                <p className="text-gray-600 leading-relaxed mb-6">
                  This room is currently empty and has no bookings for the next 3
                  hours. Perfect for focused work or meetings.
                </p>

                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-5 h-5 text-gray-400" />
                    <div>
                      <p className="text-xs text-gray-500 uppercase font-medium">Floor</p>
                      <p className="text-sm font-semibold text-gray-900">Level {recommendedRoom.floor}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Users className="w-5 h-5 text-gray-400" />
                    <div>
                      <p className="text-xs text-gray-500 uppercase font-medium">Capacity</p>
                      <p className="text-sm font-semibold text-gray-900">{recommendedRoom.capacity} People</p>
                    </div>
                  </div>
                </div>

                <Button 
                  onClick={() => onNavigateToBooking?.(recommendedRoom.id)}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-6 text-base"
                >
                  BOOK NOW
                </Button>
              </div>
            ) : (
              <div className="border border-gray-200 border-dashed rounded-lg p-12 text-center">
                <p className="text-gray-400 font-medium">No rooms available at the moment</p>
              </div>
            )}
          </div>

          {/* All Rooms Section */}
          <div className="bg-white rounded-xl border border-gray-200 p-6 mt-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-xl font-bold text-gray-900">All Rooms</h2>
                <p className="text-sm text-gray-500 mt-1">
                  Browse all available campus spaces
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredRooms.map((space, index) => (
                <div
                  key={index}
                  className={cn(
                    "group border rounded-[2rem] p-6 transition-all duration-300 hover:shadow-xl hover:shadow-slate-200/50",
                    space.status === 'occupied' ? "bg-orange-50/30 border-orange-100" : "bg-white border-slate-100"
                  )}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-xl font-bold text-slate-900 tracking-tight">
                        {space.name}
                      </h3>
                      <p className="text-xs text-slate-500 font-medium mt-0.5">Floor {space.floor} • Block {space.block}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      {space.status === 'occupied' && (
                        <motion.div 
                          animate={{ opacity: [1, 0.4, 1] }}
                          transition={{ duration: 2, repeat: Infinity }}
                          className="w-2 h-2 rounded-full bg-orange-500 shadow-[0_0_8px_rgba(249,115,22,0.6)]"
                        />
                      )}
                      <span
                        className={cn(
                          "px-3 py-1 text-[10px] font-bold rounded-full border uppercase tracking-widest",
                          space.status === "occupied"
                            ? "bg-orange-50 text-orange-600 border-orange-100"
                            : space.status === "maintenance"
                            ? "bg-red-50 text-red-600 border-red-100"
                            : "bg-emerald-50 text-emerald-600 border-emerald-100"
                        )}
                      >
                        {space.status}
                      </span>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-4 mb-6">
                    <div className="flex flex-col">
                      <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Capacity</span>
                      <span className="text-sm font-bold text-slate-700">{space.capacity} Units</span>
                    </div>
                    <div className="w-[1px] h-8 bg-slate-100" />
                    <div className="flex flex-col">
                      <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Current</span>
                      <span className="text-sm font-bold text-slate-700">{space.currentOccupancy} Units</span>
                    </div>
                  </div>

                  <div className="flex flex-col gap-3">
                    <div className={cn(
                      "p-3 rounded-2xl border flex flex-col gap-1",
                      space.nextEvent ? "bg-emerald-50/50 border-emerald-100" : "bg-slate-50 border-slate-100"
                    )}>
                      <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider flex items-center gap-2">
                        {space.nextEvent ? (
                          <>
                            <Clock className="w-3 h-3 text-emerald-500" />
                            Next: {space.nextEvent.title}
                          </>
                        ) : (
                          <>
                            <CalendarIcon className="w-3 h-3 text-slate-400" />
                            No Events Scheduled
                          </>
                        )}
                      </p>
                      {space.nextEvent && (
                        <p className="text-[10px] text-emerald-600 font-bold ml-5">
                          {new Date(space.nextEvent.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - 
                          {new Date(space.nextEvent.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      )}
                    </div>

                    {(space.issueDescription || space.status === 'maintenance') && (
                      <div className={cn(
                        "p-3 rounded-2xl border mb-3",
                        space.status === 'maintenance' ? "bg-red-50 border-red-100" : "bg-orange-50 border-orange-100"
                      )}>
                        <p className={cn(
                          "text-[10px] font-bold uppercase tracking-wider mb-1 flex items-center gap-1",
                          space.status === 'maintenance' ? "text-red-600" : "text-orange-600"
                        )}>
                          <AlertCircle className="w-3 h-3" />
                          {space.status === 'maintenance' ? 'Maintenance Mode' : 'Reported Issue'}
                        </p>
                        {space.issueDescription && (
                          <p className="text-xs text-slate-600 font-medium line-clamp-2">{space.issueDescription}</p>
                        )}
                        
                        {currentUser?.role === 'admin' && space.status !== 'maintenance' && (
                          <button 
                            onClick={(e) => {
                              e.stopPropagation();
                              onSetMaintenance?.(space.id);
                            }}
                            className="mt-2 w-full py-1.5 bg-orange-500 text-white text-[8px] font-bold uppercase tracking-widest rounded-lg hover:bg-orange-600 transition-all"
                          >
                            Move to Maintenance
                          </button>
                        )}
                      </div>
                    )}

                    {space.status === 'free' && currentUser?.role === 'admin' && onOccupyRoom && (
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          onOccupyRoom(space.id);
                        }}
                        className="w-full py-3 rounded-xl bg-slate-900 text-white text-[10px] font-bold uppercase tracking-widest hover:bg-slate-800 transition-all flex items-center justify-center gap-2"
                      >
                        <Zap className="w-3 h-3" />
                        Occupy Now
                      </button>
                    )}

                    {space.status === 'occupied' && currentUser?.role === 'admin' && onFreeRoom && (
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          onFreeRoom(space.id);
                        }}
                        className="w-full py-3 rounded-xl border border-emerald-100 text-emerald-500 text-[10px] font-bold uppercase tracking-widest hover:bg-emerald-500 hover:text-white transition-all flex items-center justify-center gap-2"
                      >
                        <CheckCircle2 className="w-3 h-3" />
                        Mark as Free
                      </button>
                    )}

                    {space.status === 'maintenance' && currentUser?.role === 'admin' && onResolveIssue && (
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          onResolveIssue(space.id);
                        }}
                        className="w-full py-3 rounded-xl bg-emerald-500 text-white text-[10px] font-bold uppercase tracking-widest hover:bg-emerald-600 transition-all flex items-center justify-center gap-2"
                      >
                        <CheckCircle2 className="w-3 h-3" />
                        Resolve Issue
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Sidebar */}
        <div className="space-y-6">
          {/* Campus Blocks */}
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-6">
              Campus Blocks
            </h2>
            <div className="space-y-3">
              {campusBlocks.map((block, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center">
                      <Building2 className="w-5 h-5 text-emerald-600" />
                    </div>
                    <span className="font-semibold text-gray-900">
                      {block.name}
                    </span>
                  </div>
                  <span className="text-2xl font-bold text-emerald-600">
                    {block.rooms}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Latest Notices */}
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-6">
              Latest Notices
            </h2>
            <div className="border-2 border-dashed border-gray-200 rounded-lg p-12 text-center">
              <p className="text-sm text-gray-400 font-medium uppercase">No Notices</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
