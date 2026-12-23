import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import type { DB } from "./types.ts";

// Simple JSON-file store for the MVP. Swap for Postgres/Supabase before launch:
// every read/write goes through load()/save(), so only this file needs to change.
const DATA_DIR = process.env.DATA_DIR ?? path.join(process.cwd(), "data");
const DB_FILE = path.join(DATA_DIR, "db.json");
export const UPLOAD_DIR = path.join(DATA_DIR, "uploads");

function ensure() {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  if (!fs.existsSync(DB_FILE)) {
    const empty: DB = { posts: [], circleMessages: [] };
    fs.writeFileSync(DB_FILE, JSON.stringify(empty, null, 2));
  }
}

export function load(): DB {
  ensure();
  return JSON.parse(fs.readFileSync(DB_FILE, "utf8")) as DB;
}

export function save(db: DB) {
  ensure();
  const tmp = DB_FILE + ".tmp";
  fs.writeFileSync(tmp, JSON.stringify(db, null, 2));
  fs.renameSync(tmp, DB_FILE);
}

export function update<T>(fn: (db: DB) => T): T {
  const db = load();
  const result = fn(db);
  save(db);
  return result;
}

export function newId() {
  return crypto.randomBytes(8).toString("hex");
}
