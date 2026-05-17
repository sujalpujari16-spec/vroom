import { Room, StudentCredentials } from "../types";

export const roomService = {
  async getRooms(): Promise<Room[]> {
    const res = await fetch('/api/rooms');
    if (!res.ok) throw new Error('Failed to fetch rooms');
    return res.json();
  },

  async initRooms(rooms: Room[]): Promise<void> {
    const res = await fetch('/api/rooms/init', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rooms })
    });
    if (!res.ok) throw new Error('Failed to initialize rooms');
  },

  async getStudents(): Promise<StudentCredentials[]> {
    const res = await fetch('/api/students');
    if (!res.ok) throw new Error('Failed to fetch students');
    return res.json();
  },

  async updateStudents(students: StudentCredentials[]): Promise<void> {
    const res = await fetch('/api/students', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ students })
    });
    if (!res.ok) throw new Error('Failed to update students');
  },

  async reserveRoom(roomId: string, userId: string, role: string, startTime: string, endTime: string, purpose: string): Promise<void> {
    const res = await fetch('/api/rooms/reserve', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ roomId, userId, role, startTime, endTime, purpose })
    });
    if (!res.ok) throw new Error('Failed to reserve room');
  },

  async freeRoom(roomId: string, role: string): Promise<void> {
    const res = await fetch('/api/rooms/free', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ roomId, role })
    });
    if (!res.ok) throw new Error('Failed to free room');
  },

  async reportIssue(roomId: string, description: string, reportedBy: string): Promise<void> {
    const res = await fetch('/api/rooms/report-issue', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ roomId, description, reportedBy })
    });
    if (!res.ok) throw new Error('Failed to report issue');
  },

  async resolveIssue(roomId: string, role: string): Promise<void> {
    const res = await fetch('/api/rooms/resolve-issue', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ roomId, role })
    });
    if (!res.ok) throw new Error('Failed to resolve issue');
  },

  async setMaintenance(roomId: string, role: string): Promise<void> {
    const res = await fetch('/api/rooms/set-maintenance', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ roomId, role })
    });
    if (!res.ok) throw new Error('Failed to set maintenance');
  },

  async occupyRoom(roomId: string, role: string): Promise<void> {
    const res = await fetch('/api/rooms/occupy', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ roomId, role })
    });
    if (!res.ok) throw new Error('Failed to occupy room');
  }
};
