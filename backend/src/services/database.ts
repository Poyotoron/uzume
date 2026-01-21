import Database, { Database as DatabaseType } from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import { Device, CreateDeviceDto, UpdateDeviceDto, WolLog } from '../types/device';

const DB_PATH = process.env.DB_PATH || path.join(__dirname, '../../data/wol.db');

// Ensure database directory exists
const dbDir = path.dirname(DB_PATH);
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

const db: DatabaseType = new Database(DB_PATH);

// Enable foreign keys
db.pragma('foreign_keys = ON');

// Initialize database schema
export function initDatabase(): void {
  db.exec(`
    -- devicesテーブル
    CREATE TABLE IF NOT EXISTS devices (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      ip_address TEXT,
      mac_address TEXT NOT NULL UNIQUE,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    -- MACアドレス検索用インデックス
    CREATE INDEX IF NOT EXISTS idx_devices_mac ON devices(mac_address);

    -- wol_logsテーブル
    CREATE TABLE IF NOT EXISTS wol_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      device_id INTEGER NOT NULL,
      sent_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      success BOOLEAN NOT NULL DEFAULT 1,
      FOREIGN KEY (device_id) REFERENCES devices(id) ON DELETE CASCADE
    );
  `);

  console.log('Database initialized successfully');
}

// Device CRUD operations
export function getAllDevices(): Device[] {
  const stmt = db.prepare('SELECT * FROM devices ORDER BY created_at DESC');
  return stmt.all() as Device[];
}

export function getDeviceById(id: number): Device | undefined {
  const stmt = db.prepare('SELECT * FROM devices WHERE id = ?');
  return stmt.get(id) as Device | undefined;
}

export function getDeviceByMac(mac_address: string): Device | undefined {
  const stmt = db.prepare('SELECT * FROM devices WHERE mac_address = ?');
  return stmt.get(mac_address) as Device | undefined;
}

export function createDevice(data: CreateDeviceDto): Device {
  const stmt = db.prepare(`
    INSERT INTO devices (name, ip_address, mac_address)
    VALUES (?, ?, ?)
  `);

  const normalizedMac = data.mac_address.toUpperCase();
  const result = stmt.run(data.name.trim(), data.ip_address || null, normalizedMac);

  return getDeviceById(result.lastInsertRowid as number) as Device;
}

export function updateDevice(id: number, data: UpdateDeviceDto): Device | undefined {
  const device = getDeviceById(id);
  if (!device) return undefined;

  const updates: string[] = [];
  const values: (string | null)[] = [];

  if (data.name !== undefined) {
    updates.push('name = ?');
    values.push(data.name.trim());
  }
  if (data.ip_address !== undefined) {
    updates.push('ip_address = ?');
    values.push(data.ip_address || null);
  }
  if (data.mac_address !== undefined) {
    updates.push('mac_address = ?');
    values.push(data.mac_address.toUpperCase());
  }

  if (updates.length === 0) return device;

  updates.push('updated_at = CURRENT_TIMESTAMP');
  values.push(id.toString());

  const stmt = db.prepare(`
    UPDATE devices SET ${updates.join(', ')} WHERE id = ?
  `);

  stmt.run(...values.slice(0, -1), id);
  return getDeviceById(id);
}

export function deleteDevice(id: number): boolean {
  const stmt = db.prepare('DELETE FROM devices WHERE id = ?');
  const result = stmt.run(id);
  return result.changes > 0;
}

// WOL Log operations
export function createWolLog(device_id: number, success: boolean): WolLog {
  const stmt = db.prepare(`
    INSERT INTO wol_logs (device_id, success)
    VALUES (?, ?)
  `);

  const result = stmt.run(device_id, success ? 1 : 0);

  const logStmt = db.prepare('SELECT * FROM wol_logs WHERE id = ?');
  return logStmt.get(result.lastInsertRowid) as WolLog;
}

export function getWolLogsByDevice(device_id: number, limit: number = 10): WolLog[] {
  const stmt = db.prepare(`
    SELECT * FROM wol_logs
    WHERE device_id = ?
    ORDER BY sent_at DESC
    LIMIT ?
  `);
  return stmt.all(device_id, limit) as WolLog[];
}

export { db };
