import { BadRequestException, Injectable } from '@nestjs/common';
import type { AuthenticatedUser } from '../auth/auth.types.js';
import { AttendanceRepository } from './attendance.repository.js';
import type { AttendanceFilters } from './attendance.types.js';
import { PhotoStorageService } from './photo-storage.service.js';
import type { UploadedPhoto } from './photo-storage.service.js';

@Injectable()
export class AttendanceService {
  private readonly timeZone = process.env.APP_TIMEZONE ?? 'Asia/Bangkok';

  constructor(
    private readonly attendance: AttendanceRepository,
    private readonly photos: PhotoStorageService,
  ) {}

  async submit(user: AuthenticatedUser, file?: UploadedPhoto) {
    if (!file)
      throw new BadRequestException('A JPG, JPEG, or PNG photo is required');
    const now = this.getApplicationDateTime();
    let photo: Awaited<ReturnType<PhotoStorageService['save']>> | undefined;
    try {
      photo = await this.photos.save(user.id, now.date, file);
      const attendance = await this.attendance.create(
        user.id,
        now.date,
        now.dateTime,
        photo,
      );
      return {
        ...attendance,
        photoUrl: this.photos.getPublicPath(photo.storageKey),
      };
    } catch (error) {
      if (photo) await this.photos.remove(photo.storageKey);
      if (
        error instanceof Error &&
        (error.message.includes('photo') || error.message.includes('Photo'))
      ) {
        throw new BadRequestException(error.message);
      }
      throw error;
    }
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
    if (
      filters.fromDate &&
      filters.toDate &&
      filters.fromDate > filters.toDate
    ) {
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
    const values = Object.fromEntries(
      parts.map(({ type, value }) => [type, value]),
    );
    const date = `${values.year}-${values.month}-${values.day}`;
    return {
      date,
      dateTime: `${date} ${values.hour}:${values.minute}:${values.second}`,
    };
  }
}
