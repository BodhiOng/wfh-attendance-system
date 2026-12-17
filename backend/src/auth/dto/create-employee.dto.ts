import {
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import type { EmployeeRecord } from '../employee.repository.js';

export class CreateEmployeeDto {
  @ApiProperty({ example: 'EMP-002', maxLength: 50 })
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  employeeNumber!: string;

  @ApiProperty({ example: 'Jane Doe', maxLength: 150 })
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  fullName!: string;

  @ApiProperty({ example: 'jane.doe@example.com', maxLength: 150 })
  @IsEmail()
  @MaxLength(150)
  email!: string;

  @ApiPropertyOptional({
    example: 'Operations',
    nullable: true,
    maxLength: 100,
  })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  department?: string | null;

  @ApiProperty({
    example: 'Password123',
    minLength: 8,
    maxLength: 128,
    format: 'password',
  })
  @IsString()
  @MinLength(8)
  @MaxLength(128)
  password!: string;

  @ApiPropertyOptional({ enum: ['EMPLOYEE', 'HRD_ADMIN'], default: 'EMPLOYEE' })
  @IsOptional()
  @IsEnum(['EMPLOYEE', 'HRD_ADMIN'])
  role?: EmployeeRecord['role'];

  @ApiPropertyOptional({ enum: ['ACTIVE', 'INACTIVE'], default: 'ACTIVE' })
  @IsOptional()
  @IsEnum(['ACTIVE', 'INACTIVE'])
  status?: EmployeeRecord['status'];
}
