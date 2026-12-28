// Runs the tests on their own PostgreSQL, never the demo data. The cluster is
// kept between runs because creating it is slow; the database is new every time.
import { spawn } from 'node:child_process';
import path from 'node:path';
import pg from 'pg';
import { startPostgres, migrate } from './pg.mjs';

const dir = path.resolve('.data/pg-test');
const port = 5600 + Math.floor(Math.random() * 300);
const server = await startPostgres({ dir, port, password: 'test', throwaway: true });
let code = 1;
try {
  const root = new pg.Client({ connectionString: `postgres://postgres:test@localhost:${port}/postgres` });
  await root.connect();
  await root.query('drop database if exists tillnext_test with (force)');
  await root.end();
  const db = await migrate({ adminUrl: `postgres://postgres:test@localhost:${port}`, database: 'tillnext_test', appPassword: 'app', authPassword: 'auth' });
  await db.query("insert into platform_admins values ('test-admin')");
  await db.end();
  code = await new Promise((done) => spawn(process.execPath, ['--test', 'test/shop.test.mjs'], {
    stdio: 'inherit', env: { ...process.env, DATABASE_URL: `postgres://tillnext_app:app@localhost:${port}/tillnext_test` },
  }).on('exit', done));
} finally {
  await server.stop();
}
process.exit(code);
