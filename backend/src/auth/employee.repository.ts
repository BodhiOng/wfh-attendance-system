import { Injectable, OnModuleDestroy } from '@nestjs/common';
import mysql, { Pool, RowDataPacket } from 'mysql2/promise';

export type EmployeeRecord = RowDataPacket & {
  id: number;
  employee_number: string;
  full_name: string;
  email: string;
  department: string | null;
  password_hash: string;
  role: 'EMPLOYEE' | 'HRD_ADMIN';
  status: 'ACTIVE' | 'INACTIVE';
};

@Injectable()
export class EmployeeRepository implements OnModuleDestroy {
  private readonly pool: Pool;

  constructor() {
    this.pool = mysql.createPool({
      host: process.env.DB_HOST ?? '127.0.0.1',
      port: Number(process.env.DB_PORT ?? 3306),
      user: process.env.DB_USERNAME ?? 'root',
      password: process.env.DB_PASSWORD ?? '',
      database: process.env.DB_DATABASE ?? process.env.DB_NAME ?? 'wfh_attendance',
      connectionLimit: 10,
    });
  }

  async findByIdentifier(identifier: string): Promise<EmployeeRecord | null> {
    const [rows] = await this.pool.execute<EmployeeRecord[]>(
      `SELECT id, employee_number, full_name, email, department, password_hash, role, status
       FROM employees
       WHERE employee_number = ? OR email = ?
       LIMIT 1`,
      [identifier, identifier],
    );
    return rows[0] ?? null;
  }

  async findById(id: number): Promise<EmployeeRecord | null> {
    const [rows] = await this.pool.execute<EmployeeRecord[]>(
      `SELECT id, employee_number, full_name, email, department, password_hash, role, status
       FROM employees
       WHERE id = ?
       LIMIT 1`,
      [id],
    );
    return rows[0] ?? null;
  }

  async onModuleDestroy() {
    await this.pool.end();
  }
}
