import {
  IsEmail,
  IsEnum,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import type { EmployeeRecord } from '../employee.repository.js';

export class UpdateEmployeeDto {
  @ApiPropertyOptional({ example: 'EMP-002', maxLength: 50 })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  employeeNumber?: string;

  @ApiPropertyOptional({ example: 'Jane Doe', maxLength: 150 })
  @IsOptional()
  @IsString()
  @MaxLength(150)
  fullName?: string;

  @ApiPropertyOptional({ example: 'jane.doe@example.com', maxLength: 150 })
  @IsOptional()
  @IsEmail()
  @MaxLength(150)
  email?: string;

  @ApiPropertyOptional({
    example: 'Operations',
    nullable: true,
    maxLength: 100,
  })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  department?: string | null;

  @ApiPropertyOptional({
    example: 'NewPassword123',
    minLength: 8,
    maxLength: 128,
    format: 'password',
  })
  @IsOptional()
  @IsString()
  @MinLength(8)
  @MaxLength(128)
  password?: string;

  @ApiPropertyOptional({ enum: ['EMPLOYEE', 'HRD_ADMIN'] })
  @IsOptional()
  @IsEnum(['EMPLOYEE', 'HRD_ADMIN'])
  role?: EmployeeRecord['role'];

  @ApiPropertyOptional({ enum: ['ACTIVE', 'INACTIVE'] })
  @IsOptional()
  @IsEnum(['ACTIVE', 'INACTIVE'])
  status?: EmployeeRecord['status'];
}
