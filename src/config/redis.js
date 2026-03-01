const IORedis = require('ioredis');
const env = require('./env');

const redis = new IORedis(env.redisUrl, { maxRetriesPerRequest: null, lazyConnect: true, enableOfflineQueue: true });

module.exports = { redis };
