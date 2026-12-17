import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import type { SignOptions } from 'jsonwebtoken';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { EmployeeRepository } from './employee.repository.js';
import { JwtAuthGuard } from './jwt-auth.guard.js';
import { RolesGuard } from './roles.guard.js';
import { EmployeeController } from './employee.controller.js';
import { EmployeeService } from './employee.service.js';

@Module({
  imports: [
    JwtModule.register({
      secret: process.env.JWT_SECRET ?? 'development-only-change-me',
      signOptions: {
        expiresIn: (process.env.JWT_EXPIRES_IN ??
          '1h') as SignOptions['expiresIn'],
      },
    }),
  ],
  controllers: [AuthController, EmployeeController],
  providers: [
    AuthService,
    EmployeeService,
    EmployeeRepository,
    JwtAuthGuard,
    RolesGuard,
  ],
  exports: [
    AuthService,
    EmployeeRepository,
    JwtAuthGuard,
    RolesGuard,
    JwtModule,
  ],
})
export class AuthModule {}
