const Redis = require('ioredis');
const config = require('./env');
const logger = require('../utils/logger');

let client = null;

const getRedis = () => {
  if (!client) {
    client = new Redis(config.redis.url, {
      lazyConnect: true,
      retryStrategy: (times) => Math.min(times * 50, 2000),
    });
    client.on('connect', () => logger.info('Redis connected'));
    client.on('error', (err) => logger.error('Redis error', { error: err.message }));
  }
  return client;
};

const setCache = async (key, value, ttlSeconds = 300) => {
  const r = getRedis();
  await r.setex(key, ttlSeconds, JSON.stringify(value));
};

const getCache = async (key) => {
  const r = getRedis();
  const data = await r.get(key);
  return data ? JSON.parse(data) : null;
};

const delCache = async (key) => {
  const r = getRedis();
  await r.del(key);
};

module.exports = { getRedis, setCache, getCache, delCache };
