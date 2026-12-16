import { BadRequestException, Injectable } from '@nestjs/common';
import type { AuthenticatedUser } from '../auth/auth.types.js';
import { AttendanceRepository } from './attendance.repository.js';
import type { AttendanceFilters } from './attendance.types.js';

@Injectable()
export class AttendanceService {
  private readonly timeZone = process.env.APP_TIMEZONE ?? 'Asia/Bangkok';

  constructor(private readonly attendance: AttendanceRepository) {}

  submit(user: AuthenticatedUser) {
    const now = this.getApplicationDateTime();
    return this.attendance.create(user.id, now.date, now.dateTime);
  }

  history(user: AuthenticatedUser, filters: AttendanceFilters) {
    this.validateDateRange(filters);
    return this.attendance.findForEmployee(user.id, filters);
  }

  monitoring(filters: AttendanceFilters) {
    this.validateDateRange(filters);
    return this.attendance.findMany(filters);
  }

  private validateDateRange(filters: AttendanceFilters) {
    if (filters.fromDate && filters.toDate && filters.fromDate > filters.toDate) {
      throw new BadRequestException('fromDate must be on or before toDate');
    }
  }

  private getApplicationDateTime() {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: this.timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hourCycle: 'h23',
    }).formatToParts(new Date());
    const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
    const date = `${values.year}-${values.month}-${values.day}`;
    return { date, dateTime: `${date} ${values.hour}:${values.minute}:${values.second}` };
  }
}
