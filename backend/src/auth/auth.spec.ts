import {
  ExecutionContext,
  ForbiddenException,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { describe, expect, it } from 'vitest';
import { AuthService } from './auth.service.js';
import { EmployeeService } from './employee.service.js';
import { JwtAuthGuard } from './jwt-auth.guard.js';
import { Roles } from './roles.decorator.js';
import { RolesGuard } from './roles.guard.js';
import type { AuthenticatedRequest } from './auth.types.js';
import type { EmployeeRecord } from './employee.repository.js';
import { hashPassword } from './password.js';

const jwt = new JwtService({ secret: 'auth-test-secret' });

type EmployeeOverrides = Partial<{
  id: number;
  employee_number: string;
  full_name: string;
  email: string;
  department: string | null;
  password_hash: string;
  role: 'EMPLOYEE' | 'HRD_ADMIN';
  status: 'ACTIVE' | 'INACTIVE';
}>;

const employee = (overrides: EmployeeOverrides = {}): EmployeeRecord =>
  ({
    id: 1,
    employee_number: 'EMP-001',
    full_name: 'Test Employee',
    email: 'employee@example.com',
    department: 'Operations',
    password_hash: '',
    role: 'EMPLOYEE',
    status: 'ACTIVE',
    ...overrides,
  }) as EmployeeRecord;

const requestContext = (
  request: Partial<AuthenticatedRequest>,
  handler: Function = () => undefined,
  controller: Function = class TestController {},
): ExecutionContext =>
  ({
    getHandler: () => handler,
    getClass: () => controller,
    switchToHttp: () => ({ getRequest: () => request }),
  }) as ExecutionContext;

describe('authentication', () => {
  it('accepts valid login credentials and returns a JWT with the user profile', async () => {
    const passwordHash = await hashPassword('Correct@123');
    const repository = {
      findByIdentifier: async () => employee({ password_hash: passwordHash }),
    };
    const service = new AuthService(repository as never, jwt);

    const result = await service.login({
      identifier: 'EMP-001',
      password: 'Correct@123',
    });

    expect(result.user).toMatchObject({
      employeeNumber: 'EMP-001',
      role: 'EMPLOYEE',
    });
    expect(result.accessToken).toEqual(expect.any(String));
    await expect(jwt.verifyAsync(result.accessToken)).resolves.toMatchObject({
      sub: 1,
      role: 'EMPLOYEE',
      employeeNumber: 'EMP-001',
    });
  });

  it.each([
    ['a wrong password', { identifier: 'EMP-001', password: 'Wrong@123' }],
    [
      'an unknown identifier',
      { identifier: 'UNKNOWN', password: 'Correct@123' },
    ],
  ])('rejects login with %s', async (_case, credentials) => {
    const passwordHash = await hashPassword('Correct@123');
    const repository = {
      findByIdentifier: async (identifier: string) =>
        identifier === 'EMP-001'
          ? employee({ password_hash: passwordHash })
          : null,
    };
    const service = new AuthService(repository as never, jwt);

    await expect(service.login(credentials)).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
  });

  it('rejects inactive users even when the password is correct', async () => {
    const passwordHash = await hashPassword('Correct@123');
    const repository = {
      findByIdentifier: async () =>
        employee({ password_hash: passwordHash, status: 'INACTIVE' }),
    };
    const service = new AuthService(repository as never, jwt);

    await expect(
      service.login({ identifier: 'EMP-001', password: 'Correct@123' }),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });
});

describe('JWT authentication guard', () => {
  it('authenticates an active user from a valid JWT', async () => {
    const token = await jwt.signAsync({ sub: 1 });
    const request: Partial<AuthenticatedRequest> = {
      headers: { authorization: `Bearer ${token}` } as never,
    };
    const repository = { findById: async () => employee() };
    const guard = new JwtAuthGuard(jwt, repository as never);

    await expect(guard.canActivate(requestContext(request))).resolves.toBe(
      true,
    );
    expect(request.user).toMatchObject({ id: 1, role: 'EMPLOYEE' });
  });

  it.each(['not-a-token', undefined])(
    'rejects a missing or invalid JWT (%s)',
    async (token) => {
      const request: Partial<AuthenticatedRequest> = {
        headers: token
          ? ({ authorization: `Bearer ${token}` } as never)
          : ({} as never),
      };
      const guard = new JwtAuthGuard(jwt, {
        findById: async () => employee(),
      } as never);

      await expect(
        guard.canActivate(requestContext(request)),
      ).rejects.toBeInstanceOf(UnauthorizedException);
    },
  );

  it('rejects a valid JWT for an inactive user', async () => {
    const token = await jwt.signAsync({ sub: 1 });
    const guard = new JwtAuthGuard(jwt, {
      findById: async () => employee({ status: 'INACTIVE' }),
    } as never);
    const request: Partial<AuthenticatedRequest> = {
      headers: { authorization: `Bearer ${token}` } as never,
    };

    await expect(
      guard.canActivate(requestContext(request)),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });
});

describe('role authorization guard', () => {
  class EmployeeOnlyController {}
  const employeeOnlyHandler = () => undefined;
  Roles('EMPLOYEE')(EmployeeOnlyController);

  it('allows an Employee through an Employee-only route', () => {
    const guard = new RolesGuard(new Reflector());
    const context = requestContext(
      { user: { role: 'EMPLOYEE' } as never },
      employeeOnlyHandler,
      EmployeeOnlyController,
    );

    expect(guard.canActivate(context)).toBe(true);
  });

  it('rejects an Employee from an HRD Admin-only route', () => {
    class AdminOnlyController {}
    const adminOnlyHandler = () => undefined;
    Roles('HRD_ADMIN')(AdminOnlyController);
    const guard = new RolesGuard(new Reflector());
    const context = requestContext(
      { user: { role: 'EMPLOYEE' } as never },
      adminOnlyHandler,
      AdminOnlyController,
    );

    expect(() => guard.canActivate(context)).toThrow(ForbiddenException);
  });

  it('allows an HRD Admin through an HRD Admin-only route', () => {
    class AdminOnlyController {}
    const adminOnlyHandler = () => undefined;
    Roles('HRD_ADMIN')(AdminOnlyController);
    const guard = new RolesGuard(new Reflector());
    const context = requestContext(
      { user: { role: 'HRD_ADMIN' } as never },
      adminOnlyHandler,
      AdminOnlyController,
    );

    expect(guard.canActivate(context)).toBe(true);
  });
});

describe('employee management', () => {
  it('supports employee create, list, detail, and update operations', async () => {
    const created = employee({ id: 2, employee_number: 'EMP-002' });
    const updated = employee({
      id: 2,
      employee_number: 'EMP-002',
      full_name: 'Updated Employee',
    });
    const repository = {
      findByEmployeeNumberOrEmail: async () => null,
      create: async (input: Record<string, unknown>) => ({
        ...created,
        full_name: input.fullName as string,
        password_hash: input.passwordHash as string,
      }),
      findAll: async () => [created],
      findById: async (id: number) =>
        id === 2 ? (created as EmployeeRecord) : null,
      update: async () => updated,
    };
    const service = new EmployeeService(repository as never);

    const createdResult = await service.create({
      employeeNumber: ' EMP-002 ',
      fullName: 'Test Employee',
      email: 'employee@example.com',
      department: 'Operations',
      password: 'Password@123',
      role: 'EMPLOYEE',
      status: 'ACTIVE',
    });
    const listResult = await service.list();
    const detailResult = await service.findById(2);
    const updateResult = await service.update(2, {
      fullName: 'Updated Employee',
    });

    expect(createdResult).toMatchObject({ id: 2, employeeNumber: 'EMP-002' });
    expect(createdResult).not.toHaveProperty('passwordHash');
    expect(listResult).toHaveLength(1);
    expect(detailResult).toMatchObject({ id: 2, employeeNumber: 'EMP-002' });
    expect(updateResult).toMatchObject({
      id: 2,
      fullName: 'Updated Employee',
    });
  });

  it.each([
    ['employee number', employee({ employee_number: 'EMP-001' })],
    ['email', employee({ email: 'employee@example.com' })],
  ])('rejects a duplicate %s', async (_field, duplicate) => {
    const repository = {
      findByEmployeeNumberOrEmail: async () => duplicate,
      create: async () => duplicate,
    };
    const service = new EmployeeService(repository as never);

    await expect(
      service.create({
        employeeNumber: 'EMP-001',
        fullName: 'Another Employee',
        email: 'employee@example.com',
        password: 'Password@123',
      }),
    ).rejects.toThrow(/already in use/i);
  });
});
