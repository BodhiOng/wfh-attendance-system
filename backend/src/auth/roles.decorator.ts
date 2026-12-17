import { SetMetadata } from '@nestjs/common';
import type { EmployeeRecord } from './employee.repository.js';

export const ROLES_KEY = 'roles';
export const Roles = (...roles: EmployeeRecord['role'][]) =>
  SetMetadata(ROLES_KEY, roles);
