import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { EmployeeRepository } from './employee.repository.js';
import { LoginDto } from './dto/login.dto.js';
import { verifyPassword } from './password.js';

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
    if (!employee || !(await verifyPassword(employee.password_hash, password))) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const payload = {
      sub: employee.id,
      role: employee.role,
      employeeNumber: employee.employee_number,
    };

    return {
      accessToken: await this.jwt.signAsync(payload),
      user: {
        id: employee.id,
        employeeNumber: employee.employee_number,
        fullName: employee.full_name,
        email: employee.email,
        department: employee.department,
        role: employee.role,
      },
    };
  }
}
