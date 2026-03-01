process.env.NODE_ENV = 'test';
process.env.JWT_ACCESS_SECRET = 'test_access_secret';
process.env.JWT_REFRESH_SECRET = 'test_refresh_secret';
process.env.JWT_ACCESS_TTL = '15m';
process.env.JWT_REFRESH_TTL = '7d';
process.env.REDIS_URL = 'redis://localhost:6390';

const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

let mongoServer;

jest.mock('../src/jobs/queue.js', () => ({
  notificationQueue: { add: jest.fn().mockResolvedValue(null) },
  notificationQueueEvents: {},
  registerNotificationWorker: jest.fn(),
  addNotificationJob: jest.fn().mockResolvedValue(null),
}));

jest.mock('../src/realtime/socket.js', () => ({
  initSocket: jest.fn(),
  getIo: jest.fn().mockReturnValue({
    to: jest.fn().mockReturnValue({ emit: jest.fn() }),
  }),
}));

jest.mock('../src/config/firebase.js', () => ({
  initFirebase: jest.fn(),
  sendNotification: jest.fn().mockResolvedValue(null),
}));

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  process.env.MONGODB_URI = mongoServer.getUri();
  await mongoose.connect(process.env.MONGODB_URI);
}, 30000);

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
  if (mongoServer) await mongoServer.stop();
});
