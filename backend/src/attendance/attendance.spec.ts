import {
  BadRequestException,
  ConflictException,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { describe, expect, it } from 'vitest';
import { mkdtemp, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import type { AuthenticatedUser } from '../auth/auth.types.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { AttendanceController } from './attendance.controller.js';
import { AttendanceService } from './attendance.service.js';
import type { AttendanceRecord } from './attendance.types.js';
import {
  MAX_PHOTO_SIZE_BYTES,
  PhotoStorageService,
} from './photo-storage.service.js';
import type { UploadedPhoto } from './photo-storage.service.js';

const employee: AuthenticatedUser = {
  id: 7,
  employeeNumber: 'EMP-007',
  fullName: 'Test Employee',
  email: 'employee@example.com',
  department: 'Operations',
  role: 'EMPLOYEE',
};

const admin: AuthenticatedUser = {
  ...employee,
  id: 8,
  employeeNumber: 'ADM-001',
  role: 'HRD_ADMIN',
};

const file = (overrides: Partial<UploadedPhoto> = {}): UploadedPhoto => ({
  buffer: Buffer.from('test photo'),
  originalname: 'attendance.jpg',
  mimetype: 'image/jpeg',
  size: 10,
  ...overrides,
});

const attendance = (overrides: Partial<AttendanceRecord> = {}) => ({
  id: 1,
  employee_id: employee.id,
  employee_number: employee.employeeNumber,
  employee_name: employee.fullName,
  department: employee.department,
  attendance_date: '2026-12-18',
  submitted_at: '2026-12-18 09:00:00',
  photo_storage_key: '7-2026-12-18-photo.jpg',
  photo_original_name: 'attendance.jpg',
  photo_mime_type: 'image/jpeg',
  photo_size_bytes: 10,
  ...overrides,
});

const requestContext = (
  requestUser: AuthenticatedUser,
  handler: Function,
): ExecutionContext =>
  ({
    getHandler: () => handler,
    getClass: () => AttendanceController,
    switchToHttp: () => ({ getRequest: () => ({ user: requestUser }) }),
  }) as ExecutionContext;

const controllerHandler = (name: 'submit' | 'history' | 'monitoring') =>
  Object.getOwnPropertyDescriptor(AttendanceController.prototype, name)
    ?.value as Function;

describe('photo upload', () => {
  it('accepts a valid JPG photo and stores its metadata', async () => {
    const uploadDirectory = await mkdtemp(
      path.join(os.tmpdir(), 'wfh-attendance-test-'),
    );
    const previousUploadDirectory = process.env.UPLOAD_DIR;
    process.env.UPLOAD_DIR = uploadDirectory;

    try {
      const storage = new PhotoStorageService();
      const result = await storage.save(employee.id, '2026-12-18', file());

      expect(result).toMatchObject({
        originalName: 'attendance.jpg',
        mimeType: 'image/jpeg',
        sizeBytes: 10,
      });
      expect(storage.getPublicPath(result.storageKey)).toContain('/uploads/');
    } finally {
      process.env.UPLOAD_DIR = previousUploadDirectory;
      await rm(uploadDirectory, { recursive: true, force: true });
    }
  });

  it('rejects an invalid file type', async () => {
    const storage = new PhotoStorageService();

    await expect(
      storage.save(
        employee.id,
        '2026-12-18',
        file({ originalname: 'attendance.gif', mimetype: 'image/gif' }),
      ),
    ).rejects.toThrow('Only JPG, JPEG, and PNG photos are allowed');
  });

  it('rejects a photo larger than 5 MB', async () => {
    const storage = new PhotoStorageService();

    await expect(
      storage.save(
        employee.id,
        '2026-12-18',
        file({ size: MAX_PHOTO_SIZE_BYTES + 1 }),
      ),
    ).rejects.toThrow('Photo size must not exceed 5 MB');
  });
});

describe('attendance rules', () => {
  it('rejects a duplicate daily attendance and removes the saved photo', async () => {
    let removedStorageKey: string | undefined;
    const photos = {
      save: async () => ({
        storageKey: 'duplicate-photo.jpg',
        originalName: 'attendance.jpg',
        mimeType: 'image/jpeg',
        sizeBytes: 10,
      }),
      remove: async (storageKey: string) => {
        removedStorageKey = storageKey;
      },
      getPublicPath: (storageKey: string) => `/uploads/${storageKey}`,
    };
    const attendanceRepository = {
      create: async () => {
        throw new ConflictException(
          'Attendance has already been submitted for today',
        );
      },
    };
    const service = new AttendanceService(
      attendanceRepository as never,
      photos as never,
    );

    await expect(service.submit(employee, file())).rejects.toBeInstanceOf(
      ConflictException,
    );
    expect(removedStorageKey).toBe('duplicate-photo.jpg');
  });

  it('limits employee history to the authenticated employee', async () => {
    let requestedEmployeeId: number | undefined;
    const repository = {
      findForEmployee: async (employeeId: number) => {
        requestedEmployeeId = employeeId;
        return {
          data: [],
          pagination: { page: 1, limit: 20, total: 0, totalPages: 0 },
        };
      },
    };
    const service = new AttendanceService(repository as never, {} as never);

    await service.history(employee, { page: 1, limit: 20 });

    expect(requestedEmployeeId).toBe(employee.id);
  });

  it('passes attendance filters and pagination to HRD monitoring', async () => {
    const filters = {
      page: 2,
      limit: 10,
      employeeId: 'EMP-007',
      fromDate: '2026-12-01',
      toDate: '2026-12-18',
    };
    let receivedFilters: typeof filters | undefined;
    const repository = {
      findMany: async (received: typeof filters) => {
        receivedFilters = received;
        return {
          data: [attendance()],
          pagination: { ...filters, total: 1, totalPages: 1 },
        };
      },
    };
    const service = new AttendanceService(repository as never, {} as never);

    await service.monitoring(filters);

    expect(receivedFilters).toEqual(filters);
  });

  it('rejects an invalid attendance date range', async () => {
    const service = new AttendanceService({} as never, {} as never);

    expect(() =>
      service.monitoring({
        page: 1,
        limit: 20,
        fromDate: '2026-12-19',
        toDate: '2026-12-18',
      }),
    ).toThrow(BadRequestException);
  });
});

describe('attendance role authorization', () => {
  const guard = new RolesGuard(new Reflector());

  it('allows Employees to submit and view history', () => {
    expect(
      guard.canActivate(requestContext(employee, controllerHandler('submit'))),
    ).toBe(true);
    expect(
      guard.canActivate(requestContext(employee, controllerHandler('history'))),
    ).toBe(true);
  });

  it('allows HRD Admins to monitor attendance without edit access', () => {
    expect(
      guard.canActivate(requestContext(admin, controllerHandler('monitoring'))),
    ).toBe(true);
    expect(() =>
      guard.canActivate(requestContext(admin, controllerHandler('submit'))),
    ).toThrow(ForbiddenException);
  });

  it('prevents Employees from accessing HRD monitoring', () => {
    expect(() =>
      guard.canActivate(
        requestContext(employee, controllerHandler('monitoring')),
      ),
    ).toThrow(ForbiddenException);
  });
});
