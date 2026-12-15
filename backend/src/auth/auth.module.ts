import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import type { SignOptions } from 'jsonwebtoken';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { EmployeeRepository } from './employee.repository.js';
import { JwtAuthGuard } from './jwt-auth.guard.js';
import { RolesGuard } from './roles.guard.js';

@Module({
  imports: [
    JwtModule.register({
      secret: process.env.JWT_SECRET ?? 'development-only-change-me',
      signOptions: { expiresIn: (process.env.JWT_EXPIRES_IN ?? '1h') as SignOptions['expiresIn'] },
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, EmployeeRepository, JwtAuthGuard, RolesGuard],
  exports: [AuthService, EmployeeRepository, JwtAuthGuard, RolesGuard],
})
export class AuthModule {}
