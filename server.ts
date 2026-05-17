import express from "express";
import { createServer as createViteServer } from "vite";
import { WebSocketServer, WebSocket } from "ws";
import mysql from "mysql2/promise";
import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface DB {
  query: (sql: string, params?: any[]) => Promise<any[]>;
  execute: (sql: string, params?: any[]) => Promise<any>;
  beginTransaction: () => Promise<any>;
  commit: (connection: any) => Promise<void>;
  rollback: (connection: any) => Promise<void>;
  release: (connection: any) => Promise<void>;
  getConnection: () => Promise<any>;
  type: "mysql" | "sqlite";
}

let db: DB;

async function initDatabase() {
  const useMySQL = process.env.DB_HOST && process.env.DB_HOST !== "localhost";
  
  if (useMySQL) {
    try {
      const pool = mysql.createPool({
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME,
        port: parseInt(process.env.DB_PORT || "3306"),
        waitForConnections: true,
        connectionLimit: 10,
        queueLimit: 0,
      });

      // Test connection
      await pool.getConnection();
      console.log("Connected to MySQL successfully");

      db = {
        type: "mysql",
        query: async (sql, params) => {
          const [rows] = await pool.query(sql, params);
          return rows as any[];
        },
        execute: async (sql, params) => {
          const [result] = await pool.execute(sql, params);
          return result;
        },
        getConnection: async () => await pool.getConnection(),
        beginTransaction: async () => {
          const conn = await pool.getConnection();
          await conn.beginTransaction();
          return conn;
        },
        commit: async (conn) => {
          await conn.commit();
        },
        rollback: async (conn) => {
          await conn.rollback();
        },
        release: async (conn) => {
          conn.release();
        }
      };
    } catch (error) {
      console.error("MySQL connection failed, falling back to SQLite:", error);
      setupSQLite();
    }
  } else {
    console.log("No remote MySQL host configured, using SQLite");
    setupSQLite();
  }

  // Common Initialization
  await db.execute(`
    CREATE TABLE IF NOT EXISTS rooms (
      id VARCHAR(50) PRIMARY KEY,
      name VARCHAR(100),
      block VARCHAR(50),
      floor INT,
      capacity INT,
      currentOccupancy INT,
      status VARCHAR(50),
      facilities TEXT,
      coordinates TEXT,
      nextEvent TEXT,
      issueDescription TEXT,
      reportedBy VARCHAR(100)
    );
  `);

  // Ensure columns exist for existing tables
  try {
    await db.execute("ALTER TABLE rooms ADD COLUMN issueDescription TEXT");
  } catch (e) {}
  try {
    await db.execute("ALTER TABLE rooms ADD COLUMN reportedBy VARCHAR(100)");
  } catch (e) {}

  await db.execute(`
    CREATE TABLE IF NOT EXISTS students (
      username VARCHAR(50) PRIMARY KEY,
      password VARCHAR(100),
      name VARCHAR(100),
      role VARCHAR(20) DEFAULT 'student'
    );
  `);

  await db.execute(`
    CREATE TABLE IF NOT EXISTS timetable (
      id ${db.type === 'mysql' ? 'INT AUTO_INCREMENT' : 'INTEGER'} PRIMARY KEY ${db.type === 'sqlite' ? 'AUTOINCREMENT' : ''},
      roomId VARCHAR(50),
      day VARCHAR(20),
      startTime VARCHAR(10),
      endTime VARCHAR(10),
      subject VARCHAR(100),
      teacher VARCHAR(100),
      FOREIGN KEY(roomId) REFERENCES rooms(id)
    );
  `);

  await db.execute(`
    CREATE TABLE IF NOT EXISTS bookings (
      id ${db.type === 'mysql' ? 'INT AUTO_INCREMENT' : 'INTEGER'} PRIMARY KEY ${db.type === 'sqlite' ? 'AUTOINCREMENT' : ''},
      roomId VARCHAR(50),
      userId VARCHAR(50),
      startTime VARCHAR(20),
      endTime VARCHAR(20),
      purpose TEXT,
      status VARCHAR(20) DEFAULT 'confirmed',
      FOREIGN KEY(roomId) REFERENCES rooms(id)
    );
  `);

  await db.execute(`
    CREATE TABLE IF NOT EXISTS notices (
      id ${db.type === 'mysql' ? 'INT AUTO_INCREMENT' : 'INTEGER'} PRIMARY KEY ${db.type === 'sqlite' ? 'AUTOINCREMENT' : ''},
      title VARCHAR(255),
      content TEXT,
      author VARCHAR(100),
      createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // Insert default principal
  if (db.type === 'mysql') {
    await db.execute(`
      INSERT INTO students (username, password, name, role) 
      VALUES ('admin', 'admin123', 'System Administrator', 'admin')
      ON DUPLICATE KEY UPDATE username=username;
    `);
  } else {
    await db.execute(`
      INSERT OR REPLACE INTO students (username, password, name, role) 
      VALUES ('admin', 'admin123', 'System Administrator', 'admin');
    `);
  }

  console.log(`Database initialization complete (${db.type})`);
}

function setupSQLite() {
  const sqlite = new Database("campus_pulse.db");
  db = {
    type: "sqlite",
    query: async (sql, params = []) => {
      return sqlite.prepare(sql).all(...params);
    },
    execute: async (sql, params = []) => {
      return sqlite.prepare(sql).run(...params);
    },
    getConnection: async () => sqlite, // SQLite doesn't need pools in this simple usage
    beginTransaction: async () => {
      sqlite.prepare("BEGIN TRANSACTION").run();
      return sqlite;
    },
    commit: async () => {
      sqlite.prepare("COMMIT").run();
    },
    rollback: async () => {
      sqlite.prepare("ROLLBACK").run();
    },
    release: async () => {
      // No-op for sqlite
    }
  };
}

async function startServer() {
  await initDatabase();
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.get("/api/health", async (req, res) => {
    try {
      const rows = await db.query("SELECT COUNT(*) as count FROM students");
      res.json({ status: "ok", database: db.type, userCount: rows[0].count });
    } catch (error) {
      res.status(500).json({ status: "error", message: "Database connection failed" });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    const { username, password } = req.body;
    console.log(`Login attempt for: ${username}`);
    try {
      const rows = await db.query("SELECT * FROM students WHERE username = ? AND password = ?", [username, password]);
      const user = rows[0];
      if (user) {
        console.log(`Login successful for: ${username}, role: ${user.role}`);
        res.json({ success: true, user: { name: user.name || user.username, role: user.role } });
      } else {
        console.log(`Login failed for: ${username} - Invalid credentials`);
        res.status(401).json({ success: false, message: "Invalid credentials" });
      }
    } catch (error) {
      console.error(`Login error for ${username}:`, error);
      res.status(500).json({ error: "Login failed" });
    }
  });

  app.get("/api/rooms", async (req, res) => {
    try {
      const rooms = await db.query("SELECT * FROM rooms");
      const parsedRooms = rooms.map((room: any) => {
        try {
          return {
            ...room,
            facilities: room.facilities ? JSON.parse(room.facilities) : [],
            coordinates: room.coordinates ? JSON.parse(room.coordinates) : { x: 0, y: 0, width: 0, height: 0 },
            nextEvent: room.nextEvent ? JSON.parse(room.nextEvent) : undefined,
            issueDescription: room.issueDescription,
            reportedBy: room.reportedBy
          };
        } catch (e) {
          console.error(`Error parsing room data for ${room.id}:`, e);
          return {
            ...room,
            facilities: [],
            coordinates: { x: 0, y: 0, width: 0, height: 0 },
            nextEvent: undefined
          };
        }
      });
      res.json(parsedRooms);
    } catch (error) {
      console.error("Failed to fetch rooms:", error);
      res.status(500).json({ error: "Failed to fetch rooms" });
    }
  });

  app.post("/api/rooms/init", async (req, res) => {
    const { rooms } = req.body;
    const connection = await db.beginTransaction();
    try {
      for (const room of rooms) {
        if (db.type === 'mysql') {
          await connection.execute(`
            INSERT INTO rooms (id, name, block, floor, capacity, currentOccupancy, status, facilities, coordinates, nextEvent)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON DUPLICATE KEY UPDATE 
              name=VALUES(name), block=VALUES(block), floor=VALUES(floor), 
              capacity=VALUES(capacity), currentOccupancy=VALUES(currentOccupancy), 
              status=VALUES(status), facilities=VALUES(facilities), 
              coordinates=VALUES(coordinates), nextEvent=VALUES(nextEvent)
          `, [
            room.id,
            room.name,
            room.block,
            room.floor,
            room.capacity,
            room.currentOccupancy,
            room.status,
            JSON.stringify(room.facilities),
            JSON.stringify(room.coordinates),
            room.nextEvent ? JSON.stringify(room.nextEvent) : null
          ]);
        } else {
          await connection.prepare(`
            INSERT OR REPLACE INTO rooms (id, name, block, floor, capacity, currentOccupancy, status, facilities, coordinates, nextEvent)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          `).run(
            room.id,
            room.name,
            room.block,
            room.floor,
            room.capacity,
            room.currentOccupancy,
            room.status,
            JSON.stringify(room.facilities),
            JSON.stringify(room.coordinates),
            room.nextEvent ? JSON.stringify(room.nextEvent) : null
          );
        }
      }
      await db.commit(connection);
      res.json({ success: true });
      broadcastRoomUpdate();
    } catch (error) {
      await db.rollback(connection);
      console.error("Init error:", error);
      res.status(500).json({ error: "Failed to initialize rooms" });
    } finally {
      await db.release(connection);
    }
  });

  app.post("/api/rooms/reserve", async (req, res) => {
    const { roomId, userId, startTime, endTime, purpose, role } = req.body;
    const connection = await db.beginTransaction();
    try {
      const status = role === 'admin' ? 'confirmed' : 'pending';
      if (db.type === 'mysql') {
        await connection.execute(`
          INSERT INTO bookings (roomId, userId, startTime, endTime, purpose, status)
          VALUES (?, ?, ?, ?, ?, ?)
        `, [roomId, userId, startTime, endTime, purpose, status]);
        if (status === 'confirmed') {
          await connection.execute("UPDATE rooms SET status = 'occupied' WHERE id = ?", [roomId]);
        }
      } else {
        await connection.prepare(`
          INSERT INTO bookings (roomId, userId, startTime, endTime, purpose, status)
          VALUES (?, ?, ?, ?, ?, ?)
        `).run(roomId, userId, startTime, endTime, purpose, status);
        if (status === 'confirmed') {
          await connection.prepare("UPDATE rooms SET status = 'occupied' WHERE id = ?").run(roomId);
        }
      }

      await db.commit(connection);
      res.json({ success: true, status });
      broadcastRoomUpdate();
    } catch (error) {
      await db.rollback(connection);
      res.status(500).json({ error: "Failed to reserve room" });
    } finally {
      await db.release(connection);
    }
  });

  app.post("/api/rooms/free", async (req, res) => {
    const { roomId, role } = req.body;
    
    if (role !== 'admin') {
      return res.status(403).json({ error: "Unauthorized: Only admins can free rooms" });
    }

    try {
      await db.execute("UPDATE rooms SET status = 'free', currentOccupancy = 0 WHERE id = ?", [roomId]);
      // Also mark any active bookings as completed/cancelled if needed
      if (db.type === 'mysql') {
        await db.execute("UPDATE bookings SET status = 'completed' WHERE roomId = ? AND status = 'confirmed'", [roomId]);
      } else {
        await db.execute("UPDATE bookings SET status = 'completed' WHERE roomId = ? AND status = 'confirmed'", [roomId]);
      }
      res.json({ success: true });
      broadcastRoomUpdate();
    } catch (error) {
      res.status(500).json({ error: "Failed to free room" });
    }
  });

  app.get("/api/timetable", async (req, res) => {
    try {
      const timetable = await db.query("SELECT * FROM timetable");
      res.json(timetable);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch timetable" });
    }
  });

  app.post("/api/timetable", async (req, res) => {
    const { entries } = req.body;
    const connection = await db.beginTransaction();
    try {
      if (db.type === 'mysql') {
        await connection.execute("DELETE FROM timetable");
        for (const entry of entries) {
          await connection.execute(
            "INSERT INTO timetable (roomId, day, startTime, endTime, subject, teacher) VALUES (?, ?, ?, ?, ?, ?)",
            [entry.roomId, entry.day, entry.startTime, entry.endTime, entry.subject, entry.teacher]
          );
        }
      } else {
        await connection.prepare("DELETE FROM timetable").run();
        const insert = connection.prepare("INSERT INTO timetable (roomId, day, startTime, endTime, subject, teacher) VALUES (?, ?, ?, ?, ?, ?)");
        for (const entry of entries) {
          insert.run(entry.roomId, entry.day, entry.startTime, entry.endTime, entry.subject, entry.teacher);
        }
      }
      await db.commit(connection);
      res.json({ success: true });
    } catch (error) {
      await db.rollback(connection);
      res.status(500).json({ error: "Failed to update timetable" });
    } finally {
      await db.release(connection);
    }
  });

  app.get("/api/students", async (req, res) => {
    try {
      const students = await db.query("SELECT * FROM students WHERE role = 'student'");
      res.json(students);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch students" });
    }
  });

  app.post("/api/students", async (req, res) => {
    const { students } = req.body;
    const connection = await db.beginTransaction();
    try {
      if (db.type === 'mysql') {
        await connection.execute("DELETE FROM students WHERE role = 'student'");
        for (const student of students) {
          await connection.execute(
            "INSERT INTO students (username, password, name, role) VALUES (?, ?, ?, 'student')",
            [student.username, student.password, student.name || student.username]
          );
        }
      } else {
        await connection.prepare("DELETE FROM students WHERE role = 'student'").run();
        const insert = connection.prepare("INSERT INTO students (username, password, name, role) VALUES (?, ?, ?, 'student')");
        for (const student of students) {
          insert.run(student.username, student.password, student.name || student.username);
        }
      }
      await db.commit(connection);
      res.json({ success: true });
    } catch (error) {
      await db.rollback(connection);
      res.status(500).json({ error: "Failed to update students" });
    } finally {
      await db.release(connection);
    }
  });

  app.post("/api/students/add", async (req, res) => {
    const { username, password, name } = req.body;
    try {
      if (db.type === 'mysql') {
        await db.execute(
          "INSERT INTO students (username, password, name, role) VALUES (?, ?, ?, 'student') ON DUPLICATE KEY UPDATE password=VALUES(password), name=VALUES(name)",
          [username, password, name || username]
        );
      } else {
        await db.execute(
          "INSERT OR REPLACE INTO students (username, password, name, role) VALUES (?, ?, ?, 'student')",
          [username, password, name || username]
        );
      }
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to add student" });
    }
  });

  app.delete("/api/students/:username", async (req, res) => {
    const { username } = req.params;
    try {
      await db.execute("DELETE FROM students WHERE username = ? AND role = 'student'", [username]);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete student" });
    }
  });

  app.get("/api/bookings", async (req, res) => {
    try {
      const bookings = await db.query("SELECT b.*, r.name as roomName FROM bookings b JOIN rooms r ON b.roomId = r.id ORDER BY b.id DESC");
      res.json(bookings);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch bookings" });
    }
  });

  app.post("/api/bookings/approve", async (req, res) => {
    const { bookingId, role } = req.body;
    if (role !== 'admin') return res.status(403).json({ error: "Unauthorized" });

    const connection = await db.beginTransaction();
    try {
      const bookings = await connection.query("SELECT * FROM bookings WHERE id = ?", [bookingId]);
      const booking = bookings[0];
      if (!booking) throw new Error("Booking not found");

      if (db.type === 'mysql') {
        await connection.execute("UPDATE bookings SET status = 'confirmed' WHERE id = ?", [bookingId]);
        await connection.execute("UPDATE rooms SET status = 'occupied' WHERE id = ?", [booking.roomId]);
      } else {
        await connection.prepare("UPDATE bookings SET status = 'confirmed' WHERE id = ?").run(bookingId);
        await connection.prepare("UPDATE rooms SET status = 'occupied' WHERE id = ?").run(booking.roomId);
      }
      await db.commit(connection);
      res.json({ success: true });
    } catch (error) {
      await db.rollback(connection);
      res.status(500).json({ error: "Failed to approve booking" });
    } finally {
      await db.release(connection);
    }
  });

  app.post("/api/bookings/reject", async (req, res) => {
    const { bookingId, role } = req.body;
    if (role !== 'admin') return res.status(403).json({ error: "Unauthorized" });

    try {
      await db.execute("UPDATE bookings SET status = 'rejected' WHERE id = ?", [bookingId]);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to reject booking" });
    }
  });

  app.get("/api/notices", async (req, res) => {
    try {
      const notices = await db.query("SELECT * FROM notices ORDER BY createdAt DESC");
      res.json(notices);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch notices" });
    }
  });

  app.post("/api/rooms/report-issue", async (req, res) => {
    const { roomId, description, reportedBy } = req.body;
    try {
      await db.execute(
        "UPDATE rooms SET issueDescription = ?, reportedBy = ? WHERE id = ?",
        [description, reportedBy, roomId]
      );
      res.json({ success: true });
      broadcastRoomUpdate();
    } catch (error) {
      res.status(500).json({ error: "Failed to report issue" });
    }
  });

  app.post("/api/rooms/set-maintenance", async (req, res) => {
    const { roomId, role } = req.body;
    if (role !== 'admin') return res.status(403).json({ error: "Unauthorized" });
    try {
      await db.execute(
        "UPDATE rooms SET status = 'maintenance' WHERE id = ?",
        [roomId]
      );
      res.json({ success: true });
      broadcastRoomUpdate();
    } catch (error) {
      res.status(500).json({ error: "Failed to set maintenance" });
    }
  });

  app.post("/api/rooms/resolve-issue", async (req, res) => {
    const { roomId, role } = req.body;
    if (role !== 'admin') return res.status(403).json({ error: "Unauthorized" });
    try {
      await db.execute(
        "UPDATE rooms SET status = 'free', issueDescription = NULL, reportedBy = NULL WHERE id = ?",
        [roomId]
      );
      res.json({ success: true });
      broadcastRoomUpdate();
    } catch (error) {
      res.status(500).json({ error: "Failed to resolve issue" });
    }
  });

  app.post("/api/rooms/occupy", async (req, res) => {
    const { roomId, role } = req.body;
    if (role !== 'admin') return res.status(403).json({ error: "Unauthorized" });
    try {
      await db.execute(
        "UPDATE rooms SET status = 'occupied' WHERE id = ?",
        [roomId]
      );
      res.json({ success: true });
      broadcastRoomUpdate();
    } catch (error) {
      res.status(500).json({ error: "Failed to occupy room" });
    }
  });

  app.post("/api/notices", async (req, res) => {
    const { title, content, author, role } = req.body;
    if (role !== 'admin') return res.status(403).json({ error: "Unauthorized" });

    try {
      if (db.type === 'mysql') {
        await db.execute(
          "INSERT INTO notices (title, content, author) VALUES (?, ?, ?)",
          [title, content, author]
        );
      } else {
        await db.execute(
          "INSERT INTO notices (title, content, author) VALUES (?, ?, ?)",
          [title, content, author]
        );
      }
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to create notice" });
    }
  });

  app.delete("/api/notices/:id", async (req, res) => {
    const { id } = req.params;
    const { role } = req.body;
    if (role !== 'admin') return res.status(403).json({ error: "Unauthorized" });

    try {
      await db.execute("DELETE FROM notices WHERE id = ?", [id]);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete notice" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  const server = app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });

  const wss = new WebSocketServer({ server });

  const broadcast = (data: any) => {
    wss.clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(JSON.stringify(data));
      }
    });
  };

  // Helper to broadcast room updates
  const broadcastRoomUpdate = async () => {
    try {
      const rooms = await db.query("SELECT * FROM rooms");
      const parsedRooms = rooms.map((room: any) => ({
        ...room,
        facilities: room.facilities ? JSON.parse(room.facilities) : [],
        coordinates: room.coordinates ? JSON.parse(room.coordinates) : { x: 0, y: 0, width: 0, height: 0 },
        nextEvent: room.nextEvent ? JSON.parse(room.nextEvent) : undefined,
        issueDescription: room.issueDescription,
        reportedBy: room.reportedBy
      }));
      broadcast({ type: 'ROOMS_UPDATE', rooms: parsedRooms });
    } catch (error) {
      console.error("Failed to broadcast room update:", error);
    }
  };
}

startServer();
