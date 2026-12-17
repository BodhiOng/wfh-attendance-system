import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { Roles } from './roles.decorator.js';
import { JwtAuthGuard } from './jwt-auth.guard.js';
import { RolesGuard } from './roles.guard.js';
import { CreateEmployeeDto } from './dto/create-employee.dto.js';
import { UpdateEmployeeDto } from './dto/update-employee.dto.js';
import { EmployeeService } from './employee.service.js';
import {
  ApiBearerAuth,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

@Controller('employees')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('HRD_ADMIN')
@ApiTags('Employees')
@ApiBearerAuth('access-token')
@ApiResponse({
  status: 401,
  description:
    'Authentication token is missing, invalid, expired, or inactive.',
})
@ApiForbiddenResponse({
  description: 'Only HRD Admin users can manage employees.',
})
export class EmployeeController {
  constructor(private readonly employees: EmployeeService) {}

  @Post()
  @ApiOperation({ summary: 'Create an employee' })
  @ApiCreatedResponse({ description: 'Employee created successfully.' })
  @ApiConflictResponse({
    description: 'Employee number or email is already in use.',
  })
  create(@Body() input: CreateEmployeeDto) {
    return this.employees.create(input);
  }

  @Get()
  @ApiOperation({ summary: 'List all employees' })
  @ApiResponse({
    status: 200,
    description: 'Returns all employees without password hashes.',
  })
  list() {
    return this.employees.list();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get an employee by ID' })
  @ApiParam({ name: 'id', type: Number, example: 1 })
  @ApiResponse({ status: 200, description: 'Returns the requested employee.' })
  @ApiNotFoundResponse({ description: 'Employee not found.' })
  findById(@Param('id', ParseIntPipe) id: number) {
    return this.employees.findById(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update an employee' })
  @ApiParam({ name: 'id', type: Number, example: 1 })
  @ApiResponse({ status: 200, description: 'Employee updated successfully.' })
  @ApiConflictResponse({
    description: 'Employee number or email is already in use.',
  })
  @ApiNotFoundResponse({ description: 'Employee not found.' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() input: UpdateEmployeeDto,
  ) {
    return this.employees.update(id, input);
  }
}
