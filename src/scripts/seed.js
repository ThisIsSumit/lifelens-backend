const bcrypt = require('bcryptjs');
const { connectDb } = require('../config/db');
const env = require('../config/env');
const User = require('../modules/users/user.model');
const MedicalProfile = require('../modules/users/medicalProfile.model');
const ResponderProfile = require('../modules/responders/responderProfile.model');
const Chat = require('../modules/chats/chat.model');
const Message = require('../modules/chats/message.model');

const run = async () => {
  await connectDb();
  await Promise.all([
    User.deleteMany({}),
    MedicalProfile.deleteMany({}),
    ResponderProfile.deleteMany({}),
    Chat.deleteMany({}),
    Message.deleteMany({}),
  ]);

  const passwordHash = await bcrypt.hash('Password@123', env.bcryptSaltRounds);

  const [user, responder] = await User.insertMany([
      {
        fullName: 'Test User',
        email: 'user@lifelens.app',
        passwordHash,
        role: 'user',
        location: { type: 'Point', coordinates: [77.5946, 12.9716] },
      },
      {
        fullName: 'Test Responder',
        email: 'responder@lifelens.app',
        passwordHash,
        role: 'responder',
        isVerified: true,
        location: { type: 'Point', coordinates: [77.6001, 12.9722] },
      },
      {
        fullName: 'Test Admin',
        email: 'admin@lifelens.app',
        passwordHash,
        role: 'admin',
        isVerified: true,
      },
    ]);

  await MedicalProfile.create({
    userId: user._id,
    bloodGroup: 'O+',
    allergies: ['peanuts'],
    medications: ['aspirin'],
    conditions: ['asthma'],
    emergencyContacts: [{ name: 'Jane Doe', relation: 'Sister', phone: '+1000000001' }],
  });

  await ResponderProfile.create({
    userId: responder._id,
    verificationStatus: 'approved',
    currentAvailability: 'online',
    referralCode: 'RSEED001',
    ethicsAccepted: true,
  });

  const chat = await Chat.create({
    participants: [user._id, responder._id],
    participantsKey: [user._id.toString(), responder._id.toString()]
      .sort((a, b) => a.localeCompare(b))
      .join(':'),
    unreadCountMap: {},
  });

  await Message.create({
    chatId: chat._id,
    senderId: user._id,
    text: 'Need help now!',
    readBy: [{ userId: user._id }],
  });
};

(async () => {
  try {
    await run();
    console.log('Seed completed.');
    process.exit(0);
  } catch (error) {
    console.error('Seed failed', error);
    process.exit(1);
  }
})();
