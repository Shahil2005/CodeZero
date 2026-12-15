const mongoose = require('mongoose');
const request = require('supertest');
const { MongoMemoryServer } = require('mongodb-memory-server');

let mongo;
let userSeq = 0;

// Registers a fresh user and returns the token, user and a ready auth header.
async function registerUser(app, overrides = {}) {
  userSeq += 1;
  const payload = {
    name: `User ${userSeq}`,
    email: `user${userSeq}@example.com`,
    password: 'secret123',
    ...overrides,
  };
  const res = await request(app).post('/api/auth/register').send(payload);
  const { token, user } = res.body.data;
  return { token, user, authHeader: { Authorization: `Bearer ${token}` } };
}

async function connect() {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
}

async function clearDatabase() {
  const { collections } = mongoose.connection;
  for (const key of Object.keys(collections)) {
    await collections[key].deleteMany({});
  }
}

async function closeDatabase() {
  await mongoose.connection.dropDatabase();
  await mongoose.connection.close();
  if (mongo) await mongo.stop();
}

module.exports = { connect, clearDatabase, closeDatabase, registerUser };
