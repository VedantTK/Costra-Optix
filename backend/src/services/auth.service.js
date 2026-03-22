const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const db = require('../config/db');
const config = require('../config/env');
const { AppError } = require('../middleware/error.middleware');

const generateTokens = (user) => {
  const payload = { id: user.id, email: user.email, role: user.role };
  const accessToken = jwt.sign(payload, config.jwt.secret, { expiresIn: config.jwt.expiresIn });
  const refreshToken = jwt.sign(payload, config.jwt.refreshSecret, {
    expiresIn: config.jwt.refreshExpiresIn,
  });
  return { accessToken, refreshToken };
};

const register = async ({ email, password }) => {
  const existing = await db.query('SELECT id FROM users WHERE email = $1', [email]);
  if (existing.rows.length > 0) throw new AppError('Email already registered', 409);

  const password_hash = await bcrypt.hash(password, 12);
  const result = await db.query(
    'INSERT INTO users (email, password_hash) VALUES ($1, $2) RETURNING id, email, role, created_at',
    [email, password_hash]
  );
  const user = result.rows[0];
  const tokens = generateTokens(user);

  // Store refresh token
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  await db.query(
    'INSERT INTO refresh_tokens (id, user_id, token, expires_at) VALUES ($1, $2, $3, $4)',
    [uuidv4(), user.id, tokens.refreshToken, expiresAt]
  );

  return { user, ...tokens };
};

const login = async ({ email, password }) => {
  const result = await db.query('SELECT * FROM users WHERE email = $1', [email]);
  const user = result.rows[0];
  if (!user) throw new AppError('Invalid credentials', 401);

  const valid = await bcrypt.compare(password, user.password_hash);
  if (!valid) throw new AppError('Invalid credentials', 401);

  const tokens = generateTokens(user);
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  await db.query(
    'INSERT INTO refresh_tokens (id, user_id, token, expires_at) VALUES ($1, $2, $3, $4)',
    [uuidv4(), user.id, tokens.refreshToken, expiresAt]
  );

  return { user: { id: user.id, email: user.email, role: user.role }, ...tokens };
};

const refreshTokens = async (refreshToken) => {
  let decoded;
  try {
    decoded = jwt.verify(refreshToken, config.jwt.refreshSecret);
  } catch {
    throw new AppError('Invalid refresh token', 401);
  }

  const tokenResult = await db.query(
    'SELECT * FROM refresh_tokens WHERE token = $1 AND expires_at > NOW()',
    [refreshToken]
  );
  if (tokenResult.rows.length === 0) throw new AppError('Refresh token expired or invalid', 401);

  const userResult = await db.query('SELECT id, email, role FROM users WHERE id = $1', [decoded.id]);
  const user = userResult.rows[0];
  if (!user) throw new AppError('User not found', 404);

  // Rotate token
  await db.query('DELETE FROM refresh_tokens WHERE token = $1', [refreshToken]);
  const tokens = generateTokens(user);
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  await db.query(
    'INSERT INTO refresh_tokens (id, user_id, token, expires_at) VALUES ($1, $2, $3, $4)',
    [uuidv4(), user.id, tokens.refreshToken, expiresAt]
  );

  return tokens;
};

const logout = async (refreshToken) => {
  await db.query('DELETE FROM refresh_tokens WHERE token = $1', [refreshToken]);
};

module.exports = { register, login, refreshTokens, logout };
