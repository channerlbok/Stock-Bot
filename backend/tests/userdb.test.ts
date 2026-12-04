import assert from 'node:assert/strict';
import { test ,describe, it } from 'node:test';
import {  type StatementResultingChanges } from 'node:sqlite'
import {db,getUser,createUser,updateUser,deleteUser} from '../src/userdb.ts'

//prep database statements
const createTestUser= db.prepare('INSERT INTO users (username, password, email, profile_pic) VALUES (?,?,?,?)'); 
const deleteTestUser= db.prepare('DELETE FROM users WHERE username IN (?,?,?)');
const listUsers= db.prepare('SELECT * FROM users');
//prep useful constants
const cutePuppyPic = 'https://picsum.photos/id/237/250';
const emptyResult: StatementResultingChanges = {
  changes: 0,
  lastInsertRowid: 0,
};
const testuser= {
    __proto__: null,
    username: 'testuser',
    email: 'testuser@email.com',
    profile_pic: cutePuppyPic,
    portfolio: null
}


describe('confirm Getting User', () => {
  it('returns error when no username is provided', (t) => {
     t.diagnostic('cleaning any test user from the DB');
     deleteTestUser.run('', 'username', 'testuser');
     t.diagnostic('complete');
    assert.equal(getUser('','aPassword') , undefined);
  });

  it('returns error when no password is provided', (t) => {
    t.diagnostic('cleaning any test user from the DB');
     deleteTestUser.run('', 'username', 'testuser');
     t.diagnostic('complete');
    assert.equal(getUser('testuser','') , undefined);
  });

  it('returns error when getting a user that does not exist', (t) => {
    t.diagnostic('cleaning any test user from the DB');
     deleteTestUser.run('', 'username', 'testuser');
     t.diagnostic('complete');
    assert.equal(getUser('testuser','aPassword') , undefined);
  });

  it('succeeds when provided all key information', (t) => {
    t.diagnostic('creating test user');
     createTestUser.run('testuser', 'aPassword','testuser@email.com',cutePuppyPic);
     t.diagnostic('complete');
    assert.deepStrictEqual(getUser('testuser','aPassword') , testuser);
    t.diagnostic('cleaning up after testing');
     deleteTestUser.run('', 'username', 'testuser');
     t.diagnostic('complete');
  });
});

describe('confirm User Creation', () => {
   
  it('returns error when no username is provided', (t) => {
     t.diagnostic('cleaning any test user from the DB');
     deleteTestUser.run('', 'username', 'testuser');
     t.diagnostic('complete');
    assert.equal(createUser('','aPassword','anEmail@email.com','') , undefined);
    assert.equal(createUser('','aPassword','','') , undefined);
    assert.equal(createUser('','','anEmail@email.com','') , undefined);
  });

  it('returns error when no password is provided', (t) => {
    t.diagnostic('cleaning any test user from the DB');
     deleteTestUser.run('', 'username', 'testuser');
     t.diagnostic('complete');
    assert.equal(createUser('testuser','','anEmail@email.com','') , undefined);
    assert.equal(createUser('testuser','','','') , undefined);
    assert.equal(createUser('','','anEmail@email.com','') , undefined);
  });

  it('returns error when no email is provided', (t) => {
    t.diagnostic('cleaning any test user from the DB');
     deleteTestUser.run('', 'username', 'testuser');
     t.diagnostic('complete');
    assert.equal(createUser('testuser','aPassword','','') , undefined);
    assert.equal(createUser('','aPassword','','') , undefined);
    assert.equal(createUser('testuser','','','') , undefined);
  });

  it('succeeds when provided all key information', (t) => {
    t.diagnostic('cleaning any test user from the DB');
     deleteTestUser.run('', 'username', 'testuser');
     t.diagnostic('complete');
    assert.equal(createUser('testuser','aPassword','anEmail@email.com','').changes , 1);
    t.diagnostic('cleaning up after testing');
     deleteTestUser.run('', 'username', 'testuser');
     t.diagnostic('complete');
  });

  it('succeeds when provided all key information plus a profile pic', (t) => {
    t.diagnostic('cleaning any test user from the DB');
     deleteTestUser.run('', 'username', 'testuser');
     t.diagnostic('complete');
    assert.equal(createUser('testuser','aPassword','anEmail@email.com','https://picsum.photos/id/237/250').changes , 1);
    t.diagnostic('cleaning up after testing');
     deleteTestUser.run('', 'username', 'testuser');
     t.diagnostic('complete');
  });
});

describe('confirm Updating User', () => {
  it('returns error when no username is provided', (t) => {
     t.diagnostic('cleaning any test user from the DB');
     deleteTestUser.run('', 'username', 'testuser');
     t.diagnostic('complete');
    assert.equal(updateUser('','aPassword','testuser@email.com',cutePuppyPic,null) , undefined);
  });

  it('returns error when no password is provided', (t) => {
    t.diagnostic('cleaning any test user from the DB');
     deleteTestUser.run('', 'username', 'testuser');
     t.diagnostic('complete');
    assert.equal(updateUser('testuser','','testuser@email.com',cutePuppyPic,null) , undefined);
  });

  it('returns error when no email is provided', (t) => {
    t.diagnostic('cleaning any test user from the DB');
     deleteTestUser.run('', 'username', 'testuser');
     t.diagnostic('complete');
    assert.equal(updateUser('testuser','aPassword','',cutePuppyPic,null) , undefined);
  });

  it('returns error when updating a user that does not exist', (t) => {
    t.diagnostic('cleaning any test user from the DB');
     deleteTestUser.run('', 'username', 'testuser');
     t.diagnostic('complete');
    assert.equal(updateUser('testuser','aPassword','testuser@email.com',cutePuppyPic,null).changes , 0);
  });

  it('succeeds when provided all key information', (t) => {
    t.diagnostic('creating test user');
     createTestUser.run('testuser', 'aPassword','testuser@email.com',cutePuppyPic);
     t.diagnostic('complete');
    assert.equal(updateUser('testuser','aPassword','testuser@email.com',cutePuppyPic,null).changes , 1);
    t.diagnostic('cleaning up after testing');
     deleteTestUser.run('', 'username', 'testuser');
     t.diagnostic('complete');
  });
});

describe('confirm Deleting User', () => {
  it('returns error when no username is provided', (t) => {
     t.diagnostic('cleaning any test user from the DB');
     deleteTestUser.run('', 'username', 'testuser');
     t.diagnostic('complete');
    assert.equal(deleteUser('','aPassword') , undefined);
  });

  it('returns error when no password is provided', (t) => {
    t.diagnostic('cleaning any test user from the DB');
     deleteTestUser.run('', 'username', 'testuser');
     t.diagnostic('complete');
    assert.equal(deleteUser('testuser','') , undefined);
  });

  it('returns error when deleting a user that does not exist', (t) => {
    t.diagnostic('cleaning any test user from the DB');
     deleteTestUser.run('', 'username', 'testuser');
     t.diagnostic('complete');
    assert.equal(deleteUser('testuser','aPassword').changes , 0);
  });

  it('succeeds when provided all key information', (t) => {
    t.diagnostic('creating test user');
     createTestUser.run('testuser', 'aPassword','testuser@email.com',cutePuppyPic);
     t.diagnostic('complete');
    assert.equal(deleteUser('testuser','aPassword','testuser@email.com',cutePuppyPic,null).changes , 1);
    t.diagnostic('cleaning up after testing');
     deleteTestUser.run('', 'username', 'testuser');
     t.diagnostic('complete');
  });
});