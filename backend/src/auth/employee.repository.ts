import { Injectable, OnModuleDestroy } from '@nestjs/common';
import mysql, { Pool, ResultSetHeader, RowDataPacket } from 'mysql2/promise';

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

type EmployeeInput = {
  employeeNumber: string;
  fullName: string;
  email: string;
  department: string | null;
  passwordHash: string;
  role: EmployeeRecord['role'];
  status: EmployeeRecord['status'];
};

type EmployeeUpdate = Partial<EmployeeInput>;

@Injectable()
export class EmployeeRepository implements OnModuleDestroy {
  private readonly pool: Pool;

  constructor() {
    this.pool = mysql.createPool({
      host: process.env.DB_HOST ?? '127.0.0.1',
      port: Number(process.env.DB_PORT ?? 3306),
      user: process.env.DB_USERNAME ?? 'root',
      password: process.env.DB_PASSWORD ?? '',
      database:
        process.env.DB_DATABASE ?? process.env.DB_NAME ?? 'wfh_attendance',
      connectionLimit: 10,
      // Required for local MySQL caching_sha2_password authentication.
      // Use TLS or a trusted serverPublicKey in production instead.
      allowPublicKeyRetrieval:
        process.env.DB_ALLOW_PUBLIC_KEY_RETRIEVAL === 'true' ||
        process.env.NODE_ENV !== 'production',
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

  async findByEmployeeNumberOrEmail(
    employeeNumber: string,
    email: string,
    excludeId?: number,
  ) {
    const [rows] = await this.pool.execute<EmployeeRecord[]>(
      `SELECT id, employee_number, full_name, email, department, password_hash, role, status
       FROM employees
       WHERE (employee_number = ? OR email = ?) AND (? IS NULL OR id <> ?)
       LIMIT 1`,
      [employeeNumber, email, excludeId ?? null, excludeId ?? null],
    );
    return rows[0] ?? null;
  }

  async findAll(): Promise<EmployeeRecord[]> {
    const [rows] = await this.pool.execute<EmployeeRecord[]>(
      `SELECT id, employee_number, full_name, email, department, password_hash, role, status
       FROM employees
       ORDER BY id DESC`,
    );
    return rows;
  }

  async create(input: EmployeeInput): Promise<EmployeeRecord> {
    const [result] = await this.pool.execute<ResultSetHeader>(
      `INSERT INTO employees
        (employee_number, full_name, email, department, password_hash, role, status)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        input.employeeNumber,
        input.fullName,
        input.email,
        input.department,
        input.passwordHash,
        input.role,
        input.status,
      ],
    );
    const employee = await this.findById(result.insertId);
    if (!employee)
      throw new Error('Employee was created but could not be loaded');
    return employee;
  }

  async update(id: number, input: EmployeeUpdate): Promise<EmployeeRecord> {
    const fields: string[] = [];
    const values: Array<string | number | null> = [];
    const columns: [keyof EmployeeUpdate, string][] = [
      ['employeeNumber', 'employee_number'],
      ['fullName', 'full_name'],
      ['email', 'email'],
      ['department', 'department'],
      ['passwordHash', 'password_hash'],
      ['role', 'role'],
      ['status', 'status'],
    ];

    for (const [key, column] of columns) {
      if (input[key] !== undefined) {
        fields.push(`${column} = ?`);
        values.push(input[key] as string | null);
      }
    }

    if (fields.length) {
      values.push(id);
      await this.pool.execute(
        `UPDATE employees SET ${fields.join(', ')} WHERE id = ?`,
        values,
      );
    }

    const employee = await this.findById(id);
    if (!employee) throw new Error('Employee could not be loaded after update');
    return employee;
  }

  async onModuleDestroy() {
    await this.pool.end();
  }
}
