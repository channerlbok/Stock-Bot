import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { UserState } from './UserContext.ts';
//import emptyUserImage from '../../frontend/src/media/no-profile-picture-15257_128.png';

const databasePath =
  process.env.DATABASE_PATH ?? path.join(__dirname, '../data/users.sqlite');

//const defaultImage : Uint8Array = readFileSync(emptyUserImage);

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
    profile_pic BLOB,
    portfolio BLOB
  );
`);

export const getUser = (username: string, password: string) => {
  const stmt = db.prepare(
    'SELECT username, email, profile_pic, portfolio FROM users WHERE username = ? AND password = ?'
  );
  return stmt.get(username, password);
};

export const createUser = (username: string, password: string, email:string,profile_pic:any) => {
  const stmt = db.prepare(
    'INSERT INTO users (username, password, email, profile_pic) VALUES (?,?,?,?)',
  );
  return stmt.run(username,password,email,profile_pic);
}

export const updateUser = (username: string, password: string, email:string,profile_pic:any) => {
  const stmt = db.prepare('UPDATE users SET password = ?, email =?, profile_pic = ?) WHERE username = ? AND password = ?',);
  return stmt.run(password,email,profile_pic,username,password);
}

export const deleteUser = (username: string, password: string) => {
  const stmt = db.prepare('DELETE FROM users WHERE username = ? AND password = ?',);
  return stmt.run(username,password);
}