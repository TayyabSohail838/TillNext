import { betterAuth } from 'better-auth';
import { username } from 'better-auth/plugins/username';
import { nextCookies } from 'better-auth/next-js';
import pg from 'pg';
import { AppError } from './db.js';

const g = globalThis;
// Logins live in their own schema with their own database user, so shop code
// cannot read password hashes and login code cannot read customers.
export const authOptions = () => ({
  database: (g.__tillnextAuthPool ??= new pg.Pool({ connectionString: process.env.AUTH_DATABASE_URL, options: '-c search_path=auth', max: 5 })),
  secret: process.env.BETTER_AUTH_SECRET,
  baseURL: process.env.APP_URL,
  trustedOrigins: [process.env.APP_URL, ...(process.env.EXTRA_ORIGINS ?? '').split(',')].filter(Boolean),
  emailAndPassword: { enabled: true, disableSignUp: true, minPasswordLength: 8 },
  rateLimit: { enabled: true, customRules: { '/sign-in/username': { window: 60, max: 8 } } },
  telemetry: { enabled: false },
  plugins: [username(), nextCookies()],
});
export const auth = () => (g.__tillnextAuth ??= betterAuth(authOptions()));

export function checkLogin({ username, password }) {
  if (!/^[a-z0-9_.]{3,30}$/.test(username ?? '')) throw new AppError('bad_username', 'Usernames use 3 to 30 small letters, numbers, dots or underscores.');
  checkPassword(password);
}
export function checkPassword(password) {
  if (typeof password !== 'string' || password.length < 8 || password.length > 128) throw new AppError('bad_password', 'Use a password of at least 8 characters.');
}

export async function createLogin({ username, password, name }) {
  checkLogin({ username, password });
  const ctx = await auth().$context;
  try {
    // Staff sign in by username; the library still needs a unique email value.
    const user = await ctx.internalAdapter.createUser({ email: `${username}@staff.invalid`, emailVerified: true, name, username, displayUsername: username });
    await ctx.internalAdapter.linkAccount({ userId: user.id, accountId: user.id, providerId: 'credential', password: await ctx.password.hash(password) });
    return user.id;
  } catch (e) {
    if (String(e?.code ?? e?.cause?.code) === '23505' || /unique|already taken/i.test(e?.message)) throw new AppError('username_taken', 'That username is taken. Try another.', 409);
    throw e;
  }
}
export async function deleteLogin(userId) {
  const ctx = await auth().$context;
  await ctx.internalAdapter.deleteUser(userId);
}
export async function setPassword(userId, password) {
  checkPassword(password);
  const ctx = await auth().$context;
  await ctx.internalAdapter.updatePassword(userId, await ctx.password.hash(password));
  await ctx.internalAdapter.deleteUserSessions(userId);
}
export async function endSessions(userId) {
  await (await auth().$context).internalAdapter.deleteUserSessions(userId);
}
