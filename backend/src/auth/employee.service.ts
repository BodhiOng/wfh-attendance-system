import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateEmployeeDto } from './dto/create-employee.dto.js';
import { UpdateEmployeeDto } from './dto/update-employee.dto.js';
import {
  EmployeeRepository,
  type EmployeeRecord,
} from './employee.repository.js';
import { hashPassword } from './password.js';

@Injectable()
export class EmployeeService {
  constructor(private readonly employees: EmployeeRepository) {}

  async create(input: CreateEmployeeDto) {
    const employeeNumber = input.employeeNumber.trim();
    const fullName = input.fullName.trim();
    const email = input.email.trim().toLowerCase();
    const duplicate = await this.employees.findByEmployeeNumberOrEmail(
      employeeNumber,
      email,
    );
    if (duplicate) this.throwDuplicate(duplicate, employeeNumber, email);

    try {
      const employee = await this.employees.create({
        employeeNumber,
        fullName,
        email,
        department: input.department?.trim() || null,
        passwordHash: await hashPassword(input.password),
        role: input.role ?? 'EMPLOYEE',
        status: input.status ?? 'ACTIVE',
      });
      return this.toResponse(employee);
    } catch (error) {
      this.handleDuplicateError(error, employeeNumber, email);
      throw error;
    }
  }

  async list() {
    const employees = await this.employees.findAll();
    return employees.map((employee) => this.toResponse(employee));
  }

  async findById(id: number) {
    const employee = await this.employees.findById(id);
    if (!employee) throw new NotFoundException('Employee not found');
    return this.toResponse(employee);
  }

  async update(id: number, input: UpdateEmployeeDto) {
    const existing = await this.employees.findById(id);
    if (!existing) throw new NotFoundException('Employee not found');

    const employeeNumber =
      input.employeeNumber?.trim() ?? existing.employee_number;
    const email = input.email?.trim().toLowerCase();
    if (email) {
      const duplicate = await this.employees.findByEmployeeNumberOrEmail(
        employeeNumber,
        email,
        id,
      );
      if (duplicate) this.throwDuplicate(duplicate, employeeNumber, email);
    } else if (input.employeeNumber) {
      const duplicate = await this.employees.findByEmployeeNumberOrEmail(
        employeeNumber,
        existing.email,
        id,
      );
      if (duplicate)
        this.throwDuplicate(duplicate, employeeNumber, existing.email);
    }

    try {
      const employee = await this.employees.update(id, {
        employeeNumber:
          input.employeeNumber === undefined ? undefined : employeeNumber,
        fullName: input.fullName?.trim(),
        email,
        department:
          input.department === undefined
            ? undefined
            : input.department?.trim() || null,
        passwordHash:
          input.password === undefined
            ? undefined
            : await hashPassword(input.password),
        role: input.role,
        status: input.status,
      });
      return this.toResponse(employee);
    } catch (error) {
      this.handleDuplicateError(error, existing.employee_number, email);
      throw error;
    }
  }

  private throwDuplicate(
    employee: EmployeeRecord,
    employeeNumber: string,
    email: string,
  ): never {
    if (employee.employee_number === employeeNumber) {
      throw new ConflictException('Employee number is already in use');
    }
    if (employee.email.toLowerCase() === email.toLowerCase()) {
      throw new ConflictException('Email is already in use');
    }
    throw new ConflictException('Employee number or email is already in use');
  }

  private handleDuplicateError(
    error: unknown,
    employeeNumber: string,
    email?: string,
  ): void {
    if (
      typeof error === 'object' &&
      error !== null &&
      'code' in error &&
      error.code === 'ER_DUP_ENTRY'
    ) {
      const message = String('sqlMessage' in error ? error.sqlMessage : '');
      if (message.includes('employee_number')) {
        throw new ConflictException('Employee number is already in use');
      }
      if (message.includes('email')) {
        throw new ConflictException('Email is already in use');
      }
      throw new ConflictException(
        `Employee number ${employeeNumber}${email ? ` or email ${email}` : ''} is already in use`,
      );
    }
  }

  private toResponse(employee: EmployeeRecord) {
    return {
      id: employee.id,
      employeeNumber: employee.employee_number,
      fullName: employee.full_name,
      email: employee.email,
      department: employee.department,
      role: employee.role,
      status: employee.status,
    };
  }
}
