export type RoomStatus = 'occupied' | 'free' | 'maintenance' | 'reserved';

export interface RoomEvent {
  id: string;
  title: string;
  startTime: string; // ISO string
  endTime: string;   // ISO string
  type: 'lecture' | 'seminar' | 'event' | 'maintenance';
  organizer?: string;
}

export interface Room {
  id: string;
  name: string;
  block: 'D' | 'E' | 'F' | 'Main';
  floor: number;
  capacity: number;
  currentOccupancy: number;
  status: RoomStatus;
  facilities: string[];
  nextEvent?: RoomEvent;
  issueDescription?: string;
  reportedBy?: string;
  coordinates: { x: number; y: number; width: number; height: number }; // For the map
}

export interface StudentCredentials {
  username: string;
  password: string;
  name?: string;
}

export interface User {
  role: 'student' | 'faculty' | 'admin';
  name: string;
}

export interface TimetableEntry {
  id: string;
  roomId: string;
  title: string;
  startTime: string; // ISO string
  endTime: string;   // ISO string
  organizer: string;
}
