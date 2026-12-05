import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { DatabaseSync, StatementSync, type StatementResultingChanges } from 'node:sqlite';
const dataDirectory = process.env.DATA_DIRECTORY ?? path.join(__dirname, '../data');
const databasePath =
  process.env.USERS_DATABASE_PATH ?? path.join(dataDirectory, 'users.sqlite');
const emptyResult: StatementResultingChanges = {
  changes: 0,
  lastInsertRowid: 0,
};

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
  if (username === '' || password === '') {
    return undefined;
  }
  const stmt = db.prepare(
    'SELECT username, email, profile_pic, portfolio FROM users WHERE username = ? AND password = ?'
  );
  return stmt.get(username, password);
};

export const createUser = (username: string, password: string, email:string,profile_pic:string) => {
  if (username === '' || password === '' ||  email === '') {
    return undefined;
  }
  const stmt = db.prepare(
    'INSERT INTO users (username, password, email, profile_pic) VALUES (?,?,?,?)',
  );
  return stmt.run(username,password,email,profile_pic);
}

export const updateUser = (username: string, password: string, email:string,profile_pic:string,portfolio:any) => {
  if (username === '' || password === '' || email === '') {
    return undefined;
  }
  const stmt = db.prepare('UPDATE users SET password = ?, email =?, profile_pic = ?,portfolio=? WHERE username = ? AND password = ?');
  return stmt.run(password,email,profile_pic,portfolio,username,password);
}

export const deleteUser = (username: string, password: string) => {
  if (username === '' || password === '' ) {
    return undefined;
  }
  const stmt = db.prepare('DELETE FROM users WHERE username = ? AND password = ?',);
  return stmt.run(username,password);
}