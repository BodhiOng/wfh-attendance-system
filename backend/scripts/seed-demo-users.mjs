import mysql from 'mysql2/promise';
import argon2 from 'argon2';
import { loadEnvFile } from './load-env.mjs';

await loadEnvFile();

const employeePassword = process.env.DEMO_EMPLOYEE_PASSWORD ?? 'Employee@123';
const adminPassword = process.env.DEMO_ADMIN_PASSWORD ?? 'Admin@123';

const pool = mysql.createPool({
  host: process.env.DB_HOST ?? '127.0.0.1',
  port: Number(process.env.DB_PORT ?? 3306),
  user: process.env.DB_USERNAME ?? 'root',
  password: process.env.DB_PASSWORD ?? '',
  database: process.env.DB_DATABASE ?? process.env.DB_NAME ?? 'wfh_attendance',
  socketPath: process.env.DB_SOCKET_PATH || undefined,
  // Required for local MySQL caching_sha2_password authentication.
  // Use TLS/serverPublicKey in production instead.
  allowPublicKeyRetrieval: true,
});

const users = [
  {
    employeeNumber: 'EMP-001',
    fullName: 'Demo Employee',
    email: 'employee.demo@workforcehub.local',
    department: 'Operations',
    password: employeePassword,
    role: 'EMPLOYEE',
  },
  {
    employeeNumber: 'ADM-001',
    fullName: 'Demo HRD Admin',
    email: 'admin.demo@workforcehub.local',
    department: 'Human Resources',
    password: adminPassword,
    role: 'HRD_ADMIN',
  },
];

try {
  for (const user of users) {
    const passwordHash = await argon2.hash(user.password, {
      type: argon2.argon2id,
    });
    await pool.execute(
      `INSERT INTO employees
        (employee_number, full_name, email, department, password_hash, role, status)
       VALUES (?, ?, ?, ?, ?, ?, 'ACTIVE')
       ON DUPLICATE KEY UPDATE
        full_name = VALUES(full_name),
        email = VALUES(email),
        department = VALUES(department),
        password_hash = VALUES(password_hash),
        role = VALUES(role),
        status = 'ACTIVE'`,
      [
        user.employeeNumber,
        user.fullName,
        user.email,
        user.department,
        passwordHash,
        user.role,
      ],
    );
  }

  console.log('Demo accounts seeded successfully:');
  console.log(`Employee: ${users[0].employeeNumber} / ${employeePassword}`);
  console.log(`HRD Admin: ${users[1].employeeNumber} / ${adminPassword}`);
} finally {
  await pool.end();
}
