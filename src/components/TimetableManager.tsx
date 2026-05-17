import React, { useState } from "react";
import {
  Calendar,
  Clock,
  Plus,
  Trash2,
  Upload,
  Sparkles,
  Loader2,
  MapPin,
  ChevronRight,
} from "lucide-react";
import { Button } from "../components/ui/button";
import { Room } from "../types";
import { GoogleGenAI, Type } from "@google/genai";

interface TimetableManagerProps {
  rooms: Room[];
  isDarkMode: boolean;
  onUpdateRooms: (updatedRooms: Room[]) => void;
}

export default function TimetableManager({ rooms, isDarkMode, onUpdateRooms }: TimetableManagerProps) {
  const [selectedRoomId, setSelectedRoomId] = useState<string>(rooms[0]?.id || '');
  const [eventTitle, setEventTitle] = useState('');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('10:00');
  const [isProcessing, setIsProcessing] = useState(false);

  const handleAddEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRoomId || !eventTitle || !selectedDate || !startTime || !endTime) return;

    const startDateTime = new Date(`${selectedDate}T${startTime}:00`).toISOString();
    const endDateTime = new Date(`${selectedDate}T${endTime}:00`).toISOString();

    const updatedRooms = rooms.map(room => {
      if (room.id === selectedRoomId) {
        return {
          ...room,
          status: 'occupied' as const,
          nextEvent: {
            id: Math.random().toString(36).substr(2, 9),
            title: eventTitle,
            startTime: startDateTime,
            endTime: endDateTime,
            type: 'lecture' as const,
            organizer: 'Admin Assigned'
          }
        };
      }
      return room;
    });

    // Save to timetable database (append)
    fetch('/api/timetable').then(res => res.json()).then(existing => {
      const newEntry = {
        roomId: selectedRoomId,
        day: new Date(selectedDate).toLocaleDateString('en-US', { weekday: 'long' }),
        startTime: startTime,
        endTime: endTime,
        subject: eventTitle,
        teacher: 'Admin Assigned'
      };
      fetch('/api/timetable', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ entries: [...existing, newEntry] })
      });
    });

    onUpdateRooms(updatedRooms);
    setEventTitle('');
  };

  const handleClearRoom = (roomId: string) => {
    const updatedRooms = rooms.map(room => {
      if (room.id === roomId) {
        return {
          ...room,
          status: 'free' as const,
          nextEvent: undefined
        };
      }
      return room;
    });
    onUpdateRooms(updatedRooms);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsProcessing(true);
    try {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64Data = (reader.result as string).split(',')[1];
        
        const apiKey = process.env.GEMINI_API_KEY;
        if (!apiKey) {
          alert('Gemini API Key is missing. Please configure it in the environment.');
          setIsProcessing(false);
          return;
        }

        const ai = new GoogleGenAI({ apiKey });
        const response = await ai.models.generateContent({
          model: "gemini-3-flash-preview",
          contents: [
            {
              inlineData: {
                mimeType: file.type,
                data: base64Data
              }
            },
            {
              text: "Analyze this timetable image and extract the schedule. Return a JSON array of objects with: { roomName: string, title: string, startTime: string (HH:mm), endTime: string (HH:mm) }. Match room names as closely as possible to existing campus rooms."
            }
          ],
          config: {
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  roomName: { type: Type.STRING },
                  title: { type: Type.STRING },
                  startTime: { type: Type.STRING },
                  endTime: { type: Type.STRING }
                },
                required: ["roomName", "title", "startTime", "endTime"]
              }
            }
          }
        });

        const parsedData = JSON.parse(response.text || "[]");
        
        // Save to timetable database
        await fetch('/api/timetable', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ entries: parsedData.map((e: any) => ({
            roomId: rooms.find(r => r.name.toLowerCase().includes(e.roomName.toLowerCase()))?.id || e.roomName,
            day: 'Monday', // Default for now
            startTime: e.startTime,
            endTime: e.endTime,
            subject: e.title,
            teacher: 'Faculty'
          })) })
        });

        const updatedRooms = [...rooms];
        const now = new Date();
        const dateStr = now.toISOString().split('T')[0];

        parsedData.forEach((entry: any) => {
          const roomIndex = updatedRooms.findIndex(r => 
            r.name.toLowerCase().includes(entry.roomName.toLowerCase()) || 
            entry.roomName.toLowerCase().includes(r.name.toLowerCase())
          );

          if (roomIndex !== -1) {
            updatedRooms[roomIndex] = {
              ...updatedRooms[roomIndex],
              status: 'occupied',
              nextEvent: {
                id: Math.random().toString(36).substr(2, 9),
                title: entry.title,
                startTime: `${dateStr}T${entry.startTime}:00Z`,
                endTime: `${dateStr}T${entry.endTime}:00Z`,
                type: 'lecture',
                organizer: 'AI Parsed'
              }
            };
          }
        });

        onUpdateRooms(updatedRooms);
        setIsProcessing(false);
      };
      reader.readAsDataURL(file);
    } catch (error) {
      console.error('AI Processing Error:', error);
      setIsProcessing(false);
      alert('Failed to process timetable image. Please try again.');
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Timetable Manager</h1>
          <p className="text-gray-500 mt-1">
            Assign lectures and manage campus room schedules
          </p>
        </div>
        <div className="flex items-center gap-3">
          <label className="cursor-pointer">
            <Button variant="outline" className="gap-2 pointer-events-none">
              {isProcessing ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Upload className="w-4 h-4" />
              )}
              {isProcessing ? "Processing..." : "Upload Timetable"}
            </Button>
            <input
              type="file"
              className="hidden"
              accept="image/*"
              onChange={handleFileUpload}
              disabled={isProcessing}
            />
          </label>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Assignment Form */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-violet-100 rounded-lg flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-violet-600" />
            </div>
            <h2 className="text-xl font-bold text-gray-900">Assign Lecture</h2>
          </div>

          <form onSubmit={handleAddEvent} className="space-y-4">
            <div>
              <label className="text-sm font-bold text-gray-700 block mb-1">
                Select Room
              </label>
              <select 
                value={selectedRoomId}
                onChange={(e) => setSelectedRoomId(e.target.value)}
                className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
              >
                {rooms.map(room => (
                  <option key={room.id} value={room.id}>{room.name} ({room.block} Block)</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-sm font-bold text-gray-700 block mb-1">
                Lecture Title
              </label>
              <input
                type="text"
                value={eventTitle}
                onChange={(e) => setEventTitle(e.target.value)}
                placeholder="e.g. Data Structures"
                className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
              />
            </div>
            <div>
              <label className="text-sm font-bold text-gray-700 block mb-1">
                Lecture Date
              </label>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
              />
            </div>
            <div>
              <label className="text-sm font-bold text-gray-700 block mb-1">
                Time Duration
              </label>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block mb-1">Start Time</label>
                  <input
                    type="time"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block mb-1">End Time</label>
                  <input
                    type="time"
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                  />
                </div>
              </div>
            </div>
            <Button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-6 mt-2">
              ASSIGN SCHEDULE
            </Button>
          </form>
        </div>

        {/* Active Schedules */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="p-6 border-b border-gray-100 bg-gray-50/50">
            <h2 className="text-xl font-bold text-gray-900">Active Schedules</h2>
            <p className="text-sm text-gray-500 mt-1">
              Currently active sessions across campus
            </p>
          </div>

          <div className="divide-y divide-gray-100">
            {rooms.filter(r => r.nextEvent).map((room, index) => (
              <div
                key={index}
                className="p-6 flex items-center justify-between hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center border border-gray-200">
                    <MapPin className="w-6 h-6 text-gray-500" />
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900">{room.name}</h3>
                    <p className="text-xs text-gray-500 font-medium">
                      Block {room.block} • Floor {room.floor}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-12">
                  <div className="grid grid-cols-2 gap-8">
                    <div className="text-right">
                      <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-1">Start Time</p>
                      <p className="text-sm font-bold text-gray-900">
                        {new Date(room.nextEvent?.startTime || '').toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-1">End Time</p>
                      <p className="text-sm font-bold text-emerald-600">
                        {new Date(room.nextEvent?.endTime || '').toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  </div>
                  <div className="text-right min-w-[120px]">
                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-1">Lecture</p>
                    <p className="text-sm font-bold text-gray-900 truncate max-w-[150px]">
                      {room.nextEvent?.title}
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleClearRoom(room.id)}
                    className="text-gray-400 hover:text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))}
            {rooms.filter(r => r.nextEvent).length === 0 && (
              <div className="p-12 text-center">
                <Calendar className="w-12 h-12 text-gray-200 mx-auto mb-4" />
                <p className="text-gray-500 font-medium">No active schedules assigned</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
