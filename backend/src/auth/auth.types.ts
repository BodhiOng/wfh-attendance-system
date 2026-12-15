import type { Request } from 'express';

export type AuthenticatedUser = {
  id: number;
  employeeNumber: string;
  fullName: string;
  email: string;
  department: string | null;
  role: 'EMPLOYEE' | 'HRD_ADMIN';
};

export type AuthenticatedRequest = Request & { user: AuthenticatedUser };
