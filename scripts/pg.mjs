// Runs PostgreSQL from node_modules, so a laptop needs no database install.
import EmbeddedPostgres from 'embedded-postgres';
import pg from 'pg';
import fs from 'node:fs';
import path from 'node:path';

export async function startPostgres({ dir, port, password, throwaway = false }) {
  const log = [];
  const server = new EmbeddedPostgres({
    databaseDir: dir, port, user: 'postgres', password, persistent: true,
    initdbFlags: ['--encoding=UTF8', '--locale=C', ...(throwaway ? ['--no-sync'] : [])],
    postgresFlags: ['-c', 'listen_addresses=localhost', ...(throwaway ? ['-c', 'fsync=off'] : [])],
    onLog: (m) => log.push(String(m)), onError: (m) => log.push(String(m)),
  });
  try {
    if (!fs.existsSync(path.join(dir, 'PG_VERSION'))) await server.initialise();
    await server.start();
  } catch (e) {
    throw new Error(`PostgreSQL did not start: ${e ?? ''}\n${log.slice(-8).join('\n')}`);
  }
  return server;
}

const lit = (s) => `'${s.replaceAll("'", "''")}'`;

// Safe to run on every start: creates what is missing and applies new migrations.
export async function migrate({ adminUrl, database, appPassword, authPassword }) {
  const root = new pg.Client({ connectionString: `${adminUrl}/postgres` });
  await root.connect();
  for (const [role, pw] of [['tillnext_app', appPassword], ['tillnext_auth', authPassword]]) {
    const has = await root.query('select 1 from pg_roles where rolname = $1', [role]);
    await root.query(`${has.rowCount ? 'alter' : 'create'} role ${role} login nosuperuser nobypassrls password ${lit(pw)}`);
  }
  if (!(await root.query('select 1 from pg_database where datname = $1', [database])).rowCount)
    await root.query(`create database ${database}`);
  await root.end();

  const db = new pg.Client({ connectionString: `${adminUrl}/${database}` });
  await db.connect();
  await db.query('create schema if not exists auth authorization tillnext_auth');
  await db.query('create table if not exists public.migrations (name text primary key, applied_at timestamptz default now())');
  const dir = path.resolve('db/migrations');
  for (const name of fs.readdirSync(dir).sort()) {
    if ((await db.query('select 1 from migrations where name = $1', [name])).rowCount) continue;
    await db.query('begin');
    try {
      await db.query(fs.readFileSync(path.join(dir, name), 'utf8'));
      await db.query('insert into migrations (name) values ($1)', [name]);
      await db.query('commit');
    } catch (e) { await db.query('rollback'); throw new Error(`${name}: ${e.message}`); }
  }
  return db;
}
