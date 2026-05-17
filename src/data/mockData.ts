import { Room } from '../types';
import { addMinutes, formatISO, subMinutes } from 'date-fns';

const now = new Date();

export const INITIAL_ROOMS: Room[] = [
  // D Block
  { id: 'd105', name: 'D-105', block: 'D', floor: 1, capacity: 60, currentOccupancy: 0, status: 'free', facilities: ['AC', 'Projector'], coordinates: { x: 40, y: 40, width: 120, height: 100 } },
  { id: 'd201', name: 'D-201', block: 'D', floor: 2, capacity: 60, currentOccupancy: 0, status: 'free', facilities: ['AC', 'Projector'], coordinates: { x: 180, y: 40, width: 120, height: 100 } },
  { id: 'd202', name: 'D-202', block: 'D', floor: 2, capacity: 60, currentOccupancy: 30, status: 'occupied', facilities: ['AC', 'Projector'], coordinates: { x: 320, y: 40, width: 120, height: 100 } },
  { id: 'd204', name: 'D-204', block: 'D', floor: 2, capacity: 60, currentOccupancy: 0, status: 'free', facilities: ['AC', 'Projector'], coordinates: { x: 40, y: 240, width: 120, height: 100 } },
  { id: 'd301', name: 'D-301', block: 'D', floor: 3, capacity: 60, currentOccupancy: 0, status: 'free', facilities: ['AC', 'Projector'], coordinates: { x: 180, y: 240, width: 120, height: 100 } },
  { id: 'd302', name: 'D-302', block: 'D', floor: 3, capacity: 60, currentOccupancy: 0, status: 'free', facilities: ['AC', 'Projector'], coordinates: { x: 320, y: 240, width: 120, height: 100 } },
  { id: 'd304', name: 'D-304', block: 'D', floor: 3, capacity: 60, currentOccupancy: 0, status: 'free', facilities: ['AC', 'Projector'], coordinates: { x: 40, y: 440, width: 120, height: 100 } },

  // E Block
  { id: 'e101', name: 'E-101', block: 'E', floor: 1, capacity: 60, currentOccupancy: 40, status: 'occupied', facilities: ['AC', 'Projector'], coordinates: { x: 60, y: 60, width: 180, height: 120 } },
  { id: 'e201', name: 'E-201', block: 'E', floor: 2, capacity: 60, currentOccupancy: 0, status: 'free', facilities: ['AC', 'Projector'], coordinates: { x: 260, y: 60, width: 180, height: 120 } },
  { id: 'e204', name: 'E-204', block: 'E', floor: 2, capacity: 60, currentOccupancy: 10, status: 'occupied', facilities: ['AC', 'Projector'], coordinates: { x: 60, y: 220, width: 180, height: 120 } },
  { id: 'e301', name: 'E-301', block: 'E', floor: 3, capacity: 60, currentOccupancy: 0, status: 'free', facilities: ['AC', 'Projector'], coordinates: { x: 260, y: 220, width: 180, height: 120 } },
  { id: 'e303', name: 'E-303', block: 'E', floor: 3, capacity: 60, currentOccupancy: 0, status: 'free', facilities: ['AC', 'Projector'], coordinates: { x: 60, y: 380, width: 180, height: 120 } },

  // F Block
  { id: 'f201', name: 'F-201', block: 'F', floor: 2, capacity: 60, currentOccupancy: 0, status: 'free', facilities: ['AC', 'Projector'], coordinates: { x: 100, y: 40, width: 300, height: 140 } },
  { id: 'f205', name: 'F-205', block: 'F', floor: 2, capacity: 60, currentOccupancy: 35, status: 'occupied', facilities: ['AC', 'Projector'], coordinates: { x: 100, y: 220, width: 300, height: 140 } },
  { id: 'f301', name: 'F-301', block: 'F', floor: 3, capacity: 60, currentOccupancy: 0, status: 'free', facilities: ['AC', 'Projector'], coordinates: { x: 100, y: 400, width: 300, height: 140 } },
  { id: 'f302', name: 'F-302', block: 'F', floor: 3, capacity: 60, currentOccupancy: 0, status: 'free', facilities: ['AC', 'Projector'], coordinates: { x: 100, y: 580, width: 300, height: 140 } },
  { id: 'f305', name: 'F-305', block: 'F', floor: 3, capacity: 60, currentOccupancy: 0, status: 'free', facilities: ['AC', 'Projector'], coordinates: { x: 100, y: 760, width: 300, height: 140 } },

  // Main Block
  { id: 'mac-lab', name: 'Mac Lab', block: 'Main', floor: 1, capacity: 30, currentOccupancy: 10, status: 'occupied', facilities: ['Macs', 'AC'], coordinates: { x: 40, y: 40, width: 200, height: 150 } },
  { id: 'aud1', name: 'Main Auditorium', block: 'Main', floor: 0, capacity: 500, currentOccupancy: 0, status: 'free', facilities: ['Audio System', 'Stage', 'AC'], coordinates: { x: 40, y: 40, width: 420, height: 320 } }
];
