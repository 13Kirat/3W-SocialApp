const bcrypt = require('bcryptjs');
const crypto = require('node:crypto');
const User = require('../models/User');
const { signToken } = require('../middleware/auth');
const HttpError = require('../utils/HttpError');
const { readString } = require('../utils/validate');

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function readEmail(value) {
  const email = readString(value, 'Email', { min: 1, max: 100 }).toLowerCase();
  if (!EMAIL_PATTERN.test(email)) throw new HttpError(400, 'Enter a valid email address');
  return email;
}

/** Builds a unique handle such as "priyash4f2a" from the display name. */
async function generateUsername(name) {
  const base = name.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 12) || 'user';
  let username;
  do {
    username = `${base}${crypto.randomBytes(2).toString('hex')}`;
  } while (await User.exists({ username }));
  return username;
}

async function signup(req, res) {
  const body = req.body ?? {};
  const name = readString(body.name, 'Name', { min: 2, max: 50 });
  const email = readEmail(body.email);
  // bcrypt only reads the first 72 bytes of a password.
  const password = readString(body.password, 'Password', { min: 6, max: 72, trim: false });

  if (await User.exists({ email })) throw new HttpError(409, 'An account with this email already exists');

  let user;
  try {
    user = await User.create({
      name,
      email,
      username: await generateUsername(name),
      passwordHash: await bcrypt.hash(password, 10),
    });
  } catch (error) {
    // Two signups with the same email racing each other hit the unique index.
    if (error.code === 11000) throw new HttpError(409, 'An account with this email already exists');
    throw error;
  }

  res.status(201).json({ token: signToken(user), user: user.toPublic() });
}

async function login(req, res) {
  const body = req.body ?? {};
  const email = readEmail(body.email);
  const password = readString(body.password, 'Password', { min: 1, max: 72, trim: false });

  const user = await User.findOne({ email }).select('+passwordHash');
  // Same message for both cases so the API does not reveal which emails exist.
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    throw new HttpError(401, 'Incorrect email or password');
  }

  res.json({ token: signToken(user), user: user.toPublic() });
}

function me(req, res) {
  res.json({ user: req.user.toPublic() });
}

module.exports = { signup, login, me };
