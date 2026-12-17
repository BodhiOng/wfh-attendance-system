import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { EmployeeRepository } from './employee.repository.js';
import { LoginDto } from './dto/login.dto.js';
import { verifyPassword } from './password.js';
import type { AuthenticatedUser } from './auth.types.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly employees: EmployeeRepository,
    private readonly jwt: JwtService,
  ) {}

  async login(credentials: LoginDto) {
    const identifier = credentials.identifier?.trim();
    const password = credentials.password;
    if (!identifier || !password) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const employee = await this.employees.findByIdentifier(identifier);
    if (
      !employee ||
      employee.status !== 'ACTIVE' ||
      !(await verifyPassword(employee.password_hash, password))
    ) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const payload = {
      sub: employee.id,
      role: employee.role,
      employeeNumber: employee.employee_number,
    };

    return {
      accessToken: await this.jwt.signAsync(payload),
      user: this.toPublicUser(employee),
    };
  }

  currentUser(user: AuthenticatedUser) {
    return user;
  }

  private toPublicUser(employee: {
    id: number;
    employee_number: string;
    full_name: string;
    email: string;
    department: string | null;
    role: 'EMPLOYEE' | 'HRD_ADMIN';
  }): AuthenticatedUser {
    return {
      id: employee.id,
      employeeNumber: employee.employee_number,
      fullName: employee.full_name,
      email: employee.email,
      department: employee.department,
      role: employee.role,
    };
  }
}
