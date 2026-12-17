import mysql from 'mysql2/promise';
import { loadEnvFile } from './load-env.mjs';

await loadEnvFile();

if (!process.argv.includes('--confirm')) {
  console.error(
    'This permanently deletes all employees and attendance records.',
  );
  console.error('Run again with: node scripts/reset-demo-db.mjs --confirm');
  process.exit(1);
}

const pool = mysql.createPool({
  host: process.env.DB_HOST ?? '127.0.0.1',
  port: Number(process.env.DB_PORT ?? 3306),
  user: process.env.DB_USERNAME ?? 'root',
  password: process.env.DB_PASSWORD ?? '',
  database: process.env.DB_DATABASE ?? process.env.DB_NAME ?? 'wfh_attendance',
  socketPath: process.env.DB_SOCKET_PATH || undefined,
  allowPublicKeyRetrieval:
    process.env.DB_ALLOW_PUBLIC_KEY_RETRIEVAL === 'true' ||
    process.env.NODE_ENV !== 'production',
});

try {
  await pool.query('SET FOREIGN_KEY_CHECKS = 0');
  await pool.query('TRUNCATE TABLE attendances');
  await pool.query('TRUNCATE TABLE employees');
  await pool.query('SET FOREIGN_KEY_CHECKS = 1');
  console.log('Demo database reset successfully.');
  console.log('Run the seed script next to recreate the demo accounts.');
} finally {
  await pool.query('SET FOREIGN_KEY_CHECKS = 1').catch(() => undefined);
  await pool.end();
}
