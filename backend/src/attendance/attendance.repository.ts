import { ConflictException, Injectable, OnModuleDestroy } from '@nestjs/common';
import mysql, { Pool, ResultSetHeader, RowDataPacket } from 'mysql2/promise';
import type {
  AttendanceFilters,
  AttendanceRecord,
} from './attendance.types.js';

type AttendanceRow = RowDataPacket & AttendanceRecord;

@Injectable()
export class AttendanceRepository implements OnModuleDestroy {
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

  async create(
    employeeId: number,
    attendanceDate: string,
    submittedAt: string,
    photo: {
      storageKey: string;
      originalName: string;
      mimeType: string;
      sizeBytes: number;
    },
  ): Promise<AttendanceRecord> {
    try {
      const [result] = await this.pool.execute<ResultSetHeader>(
        `INSERT INTO attendances
          (employee_id, attendance_date, submitted_at, photo_storage_key,
           photo_original_name, photo_mime_type, photo_size_bytes)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          employeeId,
          attendanceDate,
          submittedAt,
          photo.storageKey,
          photo.originalName,
          photo.mimeType,
          photo.sizeBytes,
        ],
      );
      const attendance = await this.findById(result.insertId);
      if (!attendance)
        throw new Error('Attendance was created but could not be loaded');
      return attendance;
    } catch (error) {
      if (this.isDuplicateAttendance(error)) {
        throw new ConflictException(
          'Attendance has already been submitted for today',
        );
      }
      throw error;
    }
  }

  async findById(id: number): Promise<AttendanceRecord | null> {
    const [rows] = await this.pool.execute<AttendanceRow[]>(
      this.baseQuery('a.id = ?'),
      [id],
    );
    return rows[0] ?? null;
  }

  async findForEmployee(employeeId: number, filters: AttendanceFilters) {
    return this.findMany({
      ...filters,
      employeeId: undefined,
      employeeDbId: employeeId,
    });
  }

  async findMany(filters: AttendanceFilters) {
    const conditions: string[] = [];
    const values: Array<string | number> = [];
    if (filters.employeeDbId !== undefined) {
      conditions.push('a.employee_id = ?');
      values.push(filters.employeeDbId);
    }
    if (filters.employeeId !== undefined) {
      conditions.push('e.employee_number = ?');
      values.push(filters.employeeId);
    }
    if (filters.fromDate) {
      conditions.push('a.attendance_date >= ?');
      values.push(filters.fromDate);
    }
    if (filters.toDate) {
      conditions.push('a.attendance_date <= ?');
      values.push(filters.toDate);
    }

    const where = conditions.length ? conditions.join(' AND ') : '1 = 1';
    const offset = (filters.page - 1) * filters.limit;
    const [rows] = await this.pool.execute<AttendanceRow[]>(
      `${this.baseQuery(where)} ORDER BY a.attendance_date DESC, a.submitted_at DESC, a.id DESC LIMIT ? OFFSET ?`,
      [...values, filters.limit, offset],
    );
    const [countRows] = await this.pool.execute<RowDataPacket[]>(
      `SELECT COUNT(*) AS total
       FROM attendances a
       INNER JOIN employees e ON e.id = a.employee_id
       WHERE ${where}`,
      values,
    );
    const total = Number(countRows[0]?.total ?? 0);
    return {
      data: rows,
      pagination: {
        page: filters.page,
        limit: filters.limit,
        total,
        totalPages: Math.ceil(total / filters.limit),
      },
    };
  }

  private baseQuery(condition: string) {
    return `SELECT a.id, a.employee_id, e.employee_number, e.full_name AS employee_name,
      e.department, DATE_FORMAT(a.attendance_date, '%Y-%m-%d') AS attendance_date,
      DATE_FORMAT(a.submitted_at, '%Y-%m-%d %H:%i:%s') AS submitted_at,
      a.photo_storage_key, a.photo_original_name, a.photo_mime_type, a.photo_size_bytes
      FROM attendances a INNER JOIN employees e ON e.id = a.employee_id
      WHERE ${condition}`;
  }

  private isDuplicateAttendance(error: unknown) {
    return (
      typeof error === 'object' &&
      error !== null &&
      'code' in error &&
      error.code === 'ER_DUP_ENTRY'
    );
  }

  async onModuleDestroy() {
    await this.pool.end();
  }
}
