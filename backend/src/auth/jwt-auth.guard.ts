import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { EmployeeRepository } from './employee.repository.js';
import type { AuthenticatedRequest } from './auth.types.js';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly jwt: JwtService,
    private readonly employees: EmployeeRepository,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const header = request.headers.authorization;
    const token = header?.startsWith('Bearer ') ? header.slice(7) : undefined;
    if (!token)
      throw new UnauthorizedException('Authentication token is required');

    try {
      const payload = await this.jwt.verifyAsync<{ sub: number }>(token);
      const employee = await this.employees.findById(Number(payload.sub));
      if (!employee || employee.status !== 'ACTIVE') {
        throw new UnauthorizedException('Account is inactive or unavailable');
      }

      request.user = {
        id: employee.id,
        employeeNumber: employee.employee_number,
        fullName: employee.full_name,
        email: employee.email,
        department: employee.department,
        role: employee.role,
      };
      return true;
    } catch (error) {
      if (error instanceof UnauthorizedException) throw error;
      throw new UnauthorizedException(
        'Invalid or expired authentication token',
      );
    }
  }
}
