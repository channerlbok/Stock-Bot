import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import emptyUserImage from '../../frontend/src/media/no-profile-picture-15257_128.png';

const databasePath =
  process.env.DATABASE_PATH ?? path.join(__dirname, '../data/users.sqlite');

const defaultImage : Uint8Array = readFileSync(emptyUserImage);

mkdirSync(path.dirname(databasePath), { recursive: true });

export const db = new DatabaseSync(databasePath);
db.exec(`
  PRAGMA foreign_keys = ON;
  PRAGMA busy_timeout = 5000;
-- Table of stock symbols
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY,
    username TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    profile_pic BLOB DEFAULT defaultImage,
    portfolio BLOB
  );
`);

export const getUser = db.prepare(
  'SELECT * FROM users WHERE username = ? AND password = ?',
);
export const createUser = db.prepare(
  'INSERT INTO users (username, password, email, profile_pic) VALUES (?,?,?,?) ON CONFLICT(username) DO ABORT',
);
//TODO: update this 
export const updateUser = db.prepare(
  'INSERT INTO users (username, password, email, profile_pic) VALUES (?,?,?,?) ON CONFLICT(username) DO ABORT',
);

