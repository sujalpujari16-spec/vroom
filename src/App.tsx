import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  LayoutDashboard, 
  Map as MapIcon, 
  BarChart3, 
  Calendar, 
  Settings as SettingsIcon, 
  Bell, 
  Search, 
  LogOut,
  User as UserIcon,
  ShieldAlert,
  Moon,
  Sun
} from 'lucide-react';

import Logo from './components/Logo';

import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

import { INITIAL_ROOMS } from './data/mockData';
import { Room, User, StudentCredentials } from './types';

import Dashboard from './components/Dashboard';
import FloorMap from './components/FloorMap';
import Analytics from './components/Analytics';
import Booking from './components/Booking';
import IoTControl from './components/IoTControl';
import TimetableManager from './components/TimetableManager';
import StudentManager from './components/StudentManager';
import Settings from './components/Settings';
import BookingApprovals from './components/BookingApprovals';
import NoticeBoard from './components/NoticeBoard';
import Reports from './components/Reports';
import { LoginPage } from './components/LoginPage';
import { cn } from './lib/utils';
import { roomService } from './services/roomService';

export default function App() {

  const [rooms, setRooms] = useState<Room[]>(INITIAL_ROOMS);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'map' | 'analytics' | 'booking' | 'timetable' | 'students' | 'settings' | 'notices' | 'approvals' | 'reports'>('dashboard');
  const [preSelectedRoomId, setPreSelectedRoomId] = useState<string | null>(null);

  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [allowedStudents, setAllowedStudents] = useState<StudentCredentials[]>([]);

  const [iotMode, setIotMode] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const [notifications] = useState([
    'Auditorium Reserved Today for Annual Fest.'
  ]);

  const handleLogin = (name: string, role: 'student' | 'admin') => {
    setCurrentUser({ name, role });
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setActiveTab('dashboard');
  };

  const handleUpdateStudents = async (students: StudentCredentials[]) => {
    try {
      await roomService.updateStudents(students);
      setAllowedStudents(students);
    } catch (error) {
      console.error('Error updating students:', error);
    }
  };

  const handleUpdateRooms = async (updatedRooms: Room[]) => {
    setRooms(updatedRooms);
    try {
      await roomService.initRooms(updatedRooms);
    } catch (error) {
      console.error('Error persisting room updates:', error);
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const roomsData = await roomService.getRooms();
        
        // Force update if room count is significantly different or Main block is missing
        const hasMain = roomsData.some((r: any) => r.block === 'Main');
        if (roomsData.length === 0 || !hasMain || roomsData.length !== INITIAL_ROOMS.length) {
          console.log("Re-initializing rooms to match updated list...");
          await roomService.initRooms(INITIAL_ROOMS);
          setRooms(INITIAL_ROOMS);
        } else {
          setRooms(roomsData);
        }

        const studentsData = await roomService.getStudents();
        setAllowedStudents(studentsData);
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  useEffect(() => {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.host}`;
    const socket = new WebSocket(wsUrl);

    socket.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === 'ROOMS_UPDATE') {
          setRooms(data.rooms);
        }
      } catch (e) {
        console.error("Error parsing WebSocket message:", e);
      }
    };

    return () => {
      socket.close();
    };
  }, []);

  // Simulate IoT Data
  useEffect(() => {
    if (!iotMode) return;
    const interval = setInterval(() => {
      setRooms(prev => prev.map(room => {
        if (Math.random() > 0.8) {
          const newOccupancy = Math.floor(Math.random() * room.capacity);
          return {
            ...room,
            currentOccupancy: newOccupancy,
            status: newOccupancy > 0 ? 'occupied' : 'free'
          };
        }
        return room;
      }));
    }, 5000);
    return () => clearInterval(interval);
  }, [iotMode]);

  const handleReserve = async (roomId: string) => {
    if (!currentUser) return;
    try {
      await roomService.reserveRoom(
        roomId, 
        currentUser.name, 
        currentUser.role,
        new Date().toISOString(),
        new Date(Date.now() + 3600000).toISOString(),
        'Quick Reservation'
      );
      const roomsData = await roomService.getRooms();
      setRooms(roomsData);
    } catch (error) {
      console.error('Error reserving room:', error);
    }
  };

  const handleFreeRoom = async (roomId: string) => {
    if (!currentUser) return;
    try {
      await roomService.freeRoom(roomId, currentUser.role);
      const roomsData = await roomService.getRooms();
      setRooms(roomsData);
    } catch (error) {
      console.error('Error freeing room:', error);
    }
  };

  const handleReportIssue = async (roomId: string, description: string) => {
    if (!currentUser) return;
    try {
      await roomService.reportIssue(roomId, description, currentUser.name);
      const roomsData = await roomService.getRooms();
      setRooms(roomsData);
    } catch (error) {
      console.error('Error reporting issue:', error);
    }
  };

  const handleResolveIssue = async (roomId: string) => {
    if (!currentUser || currentUser.role !== 'admin') return;
    try {
      await roomService.resolveIssue(roomId, currentUser.role);
      const roomsData = await roomService.getRooms();
      setRooms(roomsData);
    } catch (error) {
      console.error('Error resolving issue:', error);
    }
  };

  const handleSetMaintenance = async (roomId: string) => {
    if (!currentUser || currentUser.role !== 'admin') return;
    try {
      await roomService.setMaintenance(roomId, currentUser.role);
      const roomsData = await roomService.getRooms();
      setRooms(roomsData);
    } catch (error) {
      console.error('Error setting maintenance:', error);
    }
  };

  const handleOccupyRoom = async (roomId: string) => {
    if (!currentUser || currentUser.role !== 'admin') return;
    try {
      await roomService.occupyRoom(roomId, currentUser.role);
      const roomsData = await roomService.getRooms();
      setRooms(roomsData);
    } catch (error) {
      console.error('Error occupying room:', error);
    }
  };

  if (isLoading) {
    return (
      <div className={cn(
        "min-h-screen flex flex-col items-center justify-center gap-4",
        isDarkMode ? "bg-[#050505] text-white" : "bg-slate-50 text-slate-900"
      )}>
        <Logo size={80} className="animate-bounce" />
        <div className="flex flex-col items-center gap-1">
          <p className="text-xs font-bold uppercase tracking-[0.2em] animate-pulse">Initializing vRoom</p>
          <div className="w-32 h-[2px] bg-slate-200 dark:bg-white/10 rounded-full overflow-hidden">
            <div className="h-full bg-emerald-500 animate-loading-bar" />
          </div>
        </div>
      </div>
    );
  }

  if (!currentUser) {
    return <LoginPage onLogin={handleLogin} allowedStudents={allowedStudents} />;
  }

  const toggleDarkMode = () => setIsDarkMode(!isDarkMode);

  const navigateToBooking = (roomId: string) => {
    setPreSelectedRoomId(roomId);
    setActiveTab('booking');
  };

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'map', label: 'Floor Map', icon: MapIcon },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'booking', label: 'Booking', icon: Calendar },
    { id: 'notices', label: 'Notices', icon: Bell },

    ...(currentUser?.role === 'admin'
      ? [
          { id: 'approvals', label: 'Approvals', icon: ShieldAlert },
          { id: 'reports', label: 'Reports', icon: ShieldAlert },
          { id: 'timetable', label: 'Timetable', icon: Calendar },
          { id: 'students', label: 'Students', icon: UserIcon }
        ]
      : []),

    { id: 'settings', label: 'Settings', icon: SettingsIcon }
  ];

  return (

    <div className={cn(
      "min-h-screen transition-all duration-700",
      isDarkMode ? "bg-[#050505] text-white" : "bg-slate-50 text-slate-900"
    )}>

      {/* Sidebar */}
      <aside className={cn(
        "fixed left-0 top-0 h-full w-72 border-r z-50 transition-all duration-700",
        isDarkMode ? "bg-[#0A0A0A]/90 backdrop-blur-3xl border-white/5" : "bg-white/90 backdrop-blur-3xl border-slate-200 shadow-sm"
      )}>

        {/* Logo Section */}
        <div className="p-10 flex flex-col gap-6">
          <div className="flex items-center justify-center">
            <Logo size={64} />
          </div>
          
          <div className="h-[1px] w-full bg-slate-200 dark:bg-white/5" />
        </div>

        {/* Navigation */}
        <nav className="px-6 space-y-1">
          {navItems.map(item => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id as any)}
              className={cn(
                "w-full flex items-center gap-3 px-5 py-3 rounded-xl transition-all duration-200 group relative",
                activeTab === item.id 
                  ? (isDarkMode ? "bg-white/5 text-emerald-500" : "bg-emerald-50 text-emerald-600")
                  : (isDarkMode ? "text-slate-500 hover:text-white" : "text-slate-500 hover:text-slate-900")
              )}
            >
              <item.icon className={cn(
                "w-5 h-5 transition-colors",
                activeTab === item.id ? "text-emerald-500" : "opacity-70 group-hover:opacity-100"
              )} />
              <span className="text-xs font-bold uppercase tracking-wider">{item.label}</span>
              
              {activeTab === item.id && (
                <div className="ml-auto w-1 h-4 rounded-full bg-emerald-500" />
              )}
            </button>
          ))}
        </nav>

        {/* User Profile */}
        <div className="absolute bottom-8 left-0 w-full px-6 space-y-4">
          <div className={cn(
            "p-4 rounded-2xl border transition-all",
            isDarkMode ? "bg-white/[0.02] border-white/5" : "bg-slate-50 border-slate-200"
          )}>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-slate-800 flex items-center justify-center">
                <UserIcon className="w-5 h-5 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[10px] font-bold truncate uppercase tracking-wider">{currentUser.name}</p>
                <p className="text-[8px] text-slate-500 uppercase tracking-widest">{currentUser.role}</p>
              </div>
              <button 
                onClick={handleLogout}
                className="p-2 text-slate-500 hover:text-red-500 transition-colors"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
          
          <div className="flex items-center justify-between px-1">
             <button 
              onClick={toggleDarkMode}
              className={cn(
                "p-2.5 rounded-lg border transition-all",
                isDarkMode ? "bg-white/5 border-white/5 hover:bg-white/10" : "bg-white border-slate-200 hover:bg-slate-50"
              )}
             >
               {isDarkMode ? <Sun className="w-4 h-4 text-orange-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
             </button>
             <IoTControl enabled={iotMode} onToggle={() => setIotMode(!iotMode)} isDarkMode={isDarkMode} />
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="pl-72">

        <header className={cn(
          "h-20 flex items-center justify-between px-10 sticky top-0 z-40 backdrop-blur-md transition-all",
          isDarkMode ? "bg-[#050505]/80" : "bg-white/80"
        )}>

          <div className="flex items-center gap-4">
            <div className={cn(
              "flex items-center gap-3 px-4 py-2 rounded-xl border transition-all",
              isDarkMode ? "bg-white/5 border-white/5 focus-within:border-emerald-500/30" : "bg-slate-50 border-slate-200 focus-within:border-emerald-500/30"
            )}>
              <Search className="w-4 h-4 text-slate-500" />
              <input
                placeholder="Search rooms..."
                className="bg-transparent outline-none text-xs font-medium w-64 placeholder:text-slate-500"
              />
            </div>
          </div>

          <div className="flex items-center gap-6">
            <div className="flex flex-col items-end">
              <span className="text-[8px] font-bold text-slate-500 uppercase tracking-widest">Current Time</span>
              <span className="text-xs font-bold">{new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
            </div>

            <div className="h-6 w-[1px] bg-slate-200 dark:bg-slate-800" />

            <div className="flex items-center gap-4">
              <button className={cn(
                "relative p-2.5 rounded-lg border transition-all",
                isDarkMode ? "bg-white/5 border-white/5 hover:bg-white/10" : "bg-white border-slate-200 hover:bg-slate-50"
              )}>
                <Bell className="w-4 h-4 text-slate-500" />
                {notifications.length > 0 && (
                  <span className="absolute top-2.5 right-2.5 w-1.5 h-1.5 bg-emerald-500 rounded-full border-2 border-white dark:border-[#050505]" />
                )}
              </button>
            </div>
          </div>

        </header>

        <div className="p-8">

          {activeTab === 'dashboard' &&
            <Dashboard
              rooms={rooms}
              isDarkMode={isDarkMode}
              onReserve={handleReserve}
              onFreeRoom={handleFreeRoom}
              onResolveIssue={handleResolveIssue}
              onSetMaintenance={handleSetMaintenance}
              onOccupyRoom={handleOccupyRoom}
              currentUser={currentUser}
              onNavigateToBooking={navigateToBooking}
            />
          }

          {activeTab === 'map' &&
            <FloorMap
              rooms={rooms}
              isDarkMode={isDarkMode}
              onReserve={handleReserve}
              onFreeRoom={handleFreeRoom}
              onReportIssue={handleReportIssue}
              onResolveIssue={handleResolveIssue}
              onSetMaintenance={handleSetMaintenance}
              onOccupyRoom={handleOccupyRoom}
              currentUser={currentUser}
              onNavigateToBooking={navigateToBooking}
            />
          }

          {activeTab === 'analytics' &&
            <Analytics rooms={rooms} isDarkMode={isDarkMode} />
          }

          {activeTab === 'booking' &&
            <Booking
              rooms={rooms}
              isDarkMode={isDarkMode}
              onReserve={handleReserve}
              onFreeRoom={handleFreeRoom}
              currentUser={currentUser}
              preSelectedRoomId={preSelectedRoomId}
              onClearPreSelectedRoom={() => setPreSelectedRoomId(null)}
            />
          }

          {activeTab === 'notices' && (
            <NoticeBoard isDarkMode={isDarkMode} currentUser={currentUser} />
          )}

          {activeTab === 'reports' && currentUser?.role === 'admin' && (
            <Reports
              rooms={rooms}
              isDarkMode={isDarkMode}
              currentUser={currentUser}
              onResolveIssue={handleResolveIssue}
              onSetMaintenance={handleSetMaintenance}
            />
          )}

          {activeTab === 'timetable' && currentUser?.role === 'admin' && (
            <TimetableManager rooms={rooms} isDarkMode={isDarkMode} onUpdateRooms={handleUpdateRooms} />
          )}

          {activeTab === 'students' && currentUser?.role === 'admin' && (
            <StudentManager allowedStudents={allowedStudents} onUpdateStudents={handleUpdateStudents} isDarkMode={isDarkMode} />
          )}

          {activeTab === 'approvals' && currentUser?.role === 'admin' && (
            <BookingApprovals isDarkMode={isDarkMode} onUpdate={() => {
              // Refresh rooms after approval
              fetch('/api/rooms').then(res => res.json()).then(setRooms);
            }} />
          )}

          {activeTab === 'settings' &&
            <Settings
              isDarkMode={isDarkMode}
              onSortChange={() => {}}
            />
          }

        </div>

      </main>

    </div>

  );
}
