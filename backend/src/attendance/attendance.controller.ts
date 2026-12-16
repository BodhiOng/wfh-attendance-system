import { Controller, Get, Post, Query, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiConflictResponse, ApiForbiddenResponse, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { Roles } from '../auth/roles.decorator.js';
import { RolesGuard } from '../auth/roles.guard.js';
import type { AuthenticatedRequest } from '../auth/auth.types.js';
import { AttendanceQueryDto } from './dto/attendance-query.dto.js';
import { AttendanceHistoryQueryDto } from './dto/attendance-history-query.dto.js';
import { AttendanceService } from './attendance.service.js';

@Controller('attendance')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiTags('Attendance')
@ApiBearerAuth('access-token')
@ApiResponse({ status: 401, description: 'Authentication token is missing, invalid, expired, or inactive.' })
export class AttendanceController {
  constructor(private readonly attendance: AttendanceService) {}

  @Post()
  @Roles('EMPLOYEE')
  @ApiOperation({ summary: 'Submit today\'s attendance' })
  @ApiResponse({ status: 201, description: 'Attendance submitted using the server application date and time.' })
  @ApiConflictResponse({ description: 'The employee has already submitted attendance for today.' })
  submit(@Req() request: AuthenticatedRequest) {
    return this.attendance.submit(request.user);
  }

  @Get('history')
  @Roles('EMPLOYEE')
  @ApiOperation({ summary: 'View the authenticated employee\'s attendance history' })
  history(@Req() request: AuthenticatedRequest, @Query() query: AttendanceHistoryQueryDto) {
    return this.attendance.history(request.user, query);
  }

  @Get('monitoring')
  @Roles('HRD_ADMIN')
  @ApiOperation({ summary: 'View attendance submitted by employees (HRD read-only)' })
  @ApiForbiddenResponse({ description: 'Only HRD Admin users can monitor attendance.' })
  monitoring(@Query() query: AttendanceQueryDto) {
    return this.attendance.monitoring(query);
  }
}
