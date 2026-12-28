// npm run demo: database, demo salon and app on this laptop. No cloud, no cost.
import { spawn } from 'node:child_process';
import crypto from 'node:crypto';
import dgram from 'node:dgram';
import fs from 'node:fs';
import path from 'node:path';
import pg from 'pg';
import * as webpush from 'web-push';
import { startPostgres, migrate } from './pg.mjs';

const dev = process.argv.includes('--dev'), port = Number(process.env.PORT || 3000), dbPort = Number(process.env.DB_PORT || 5433);
const secret = () => crypto.randomBytes(24).toString('base64url');

// Secrets are made once, on this machine, and never committed.
if (!fs.existsSync('.env.local')) {
  const v = webpush.generateVAPIDKeys();
  fs.writeFileSync('.env.local', Object.entries({ DB_ADMIN_PASSWORD: secret(), DB_APP_PASSWORD: secret(), DB_AUTH_PASSWORD: secret(), BETTER_AUTH_SECRET: secret() + secret(), VAPID_PUBLIC_KEY: v.publicKey, VAPID_PRIVATE_KEY: v.privateKey }).map(([k, x]) => `${k}=${x}`).join('\n') + '\n');
}
process.loadEnvFile('.env.local');
const e = process.env;

// The address phones on the same Wi-Fi can reach. Asking which adapter leads to
// the internet skips VirtualBox and VPN adapters. Nothing is sent.
const lan = await new Promise((done) => {
  const s = dgram.createSocket('udp4');
  s.on('error', () => done(null));
  s.connect(53, '1.1.1.1', () => { const a = s.address().address; s.close(); done(a); });
});
e.APP_URL = (e.APP_URL || `http://${lan ?? 'localhost'}:${port}`).replace(/\/$/, '');
e.EXTRA_ORIGINS = `http://localhost:${port}`;
e.DATABASE_URL = `postgres://tillnext_app:${e.DB_APP_PASSWORD}@localhost:${dbPort}/tillnext`;
e.AUTH_DATABASE_URL = `postgres://tillnext_auth:${e.DB_AUTH_PASSWORD}@localhost:${dbPort}/tillnext`;

const server = await startPostgres({ dir: path.resolve(process.env.DB_DIR || '.data/pg'), port: dbPort, password: e.DB_ADMIN_PASSWORD });
const adminUrl = `postgres://postgres:${e.DB_ADMIN_PASSWORD}@localhost:${dbPort}`;
if (process.argv.includes('--reset')) {
  const root = new pg.Client({ connectionString: `${adminUrl}/postgres` });
  await root.connect();
  await root.query('drop database if exists tillnext with (force)');
  await root.end();
}
const db = await migrate({ adminUrl, database: 'tillnext', appPassword: e.DB_APP_PASSWORD, authPassword: e.DB_AUTH_PASSWORD });
const { authOptions } = await import('../lib/auth.js');
const { getMigrations } = await import('better-auth/db/migration');
await (await getMigrations(authOptions())).runMigrations();
if (!(await db.query('select 1 from shops limit 1')).rowCount) await (await import('./seed.mjs')).seed(db);
await db.end();
delete e.DB_ADMIN_PASSWORD;

const next = (...a) => spawn(process.execPath, ['node_modules/next/dist/bin/next', ...a], { stdio: 'inherit', env: e });
const newest = (d) => Math.max(...fs.readdirSync(d, { withFileTypes: true }).map((f) => (f.isDirectory() ? newest(path.join(d, f.name)) : fs.statSync(path.join(d, f.name)).mtimeMs)));
const built = fs.existsSync('.next/BUILD_ID') ? fs.statSync('.next/BUILD_ID').mtimeMs : 0;
if (!dev && built < Math.max(newest('app'), newest('lib'), newest('components'), fs.statSync('next.config.js').mtimeMs)) {
  const code = await new Promise((r) => next('build').on('exit', r));
  if (code) { await server.stop(); process.exit(code); }
}
console.log(`\n  This laptop:    http://localhost:${port}/login\n  Phones, same Wi-Fi: ${e.APP_URL}\n  Logins:         DEMO-LOGINS.txt\n`);
const app = next(dev ? 'dev' : 'start', '-p', String(port));
let closing = false;
const close = async () => { if (closing) return; closing = true; app.kill(); await server.stop().catch(() => {}); process.exit(0); };
process.on('SIGINT', close); process.on('SIGTERM', close); app.on('exit', close);
