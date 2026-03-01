const mongoose = require('mongoose');
const env = require('./env');
const logger = require('./logger');

const connectDb = async () => {
  await mongoose.connect(env.mongodbUri);
  logger.info('MongoDB connected');
};

module.exports = { connectDb };
