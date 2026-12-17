import { Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { mkdir, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';

export type UploadedPhoto = {
  buffer: Buffer;
  originalname: string;
  mimetype: string;
  size: number;
};

export const MAX_PHOTO_SIZE_BYTES = 5 * 1024 * 1024;
export const ALLOWED_PHOTO_TYPES = new Map([
  ['image/jpeg', '.jpg'],
  ['image/jpg', '.jpg'],
  ['image/png', '.png'],
]);

@Injectable()
export class PhotoStorageService {
  private readonly uploadDirectory = path.resolve(
    process.env.UPLOAD_DIR ?? 'uploads',
  );

  async save(employeeId: number, attendanceDate: string, file: UploadedPhoto) {
    const extension = ALLOWED_PHOTO_TYPES.get(file.mimetype);
    if (!extension || !this.isAllowedExtension(file.originalname, extension)) {
      throw new Error('Only JPG, JPEG, and PNG photos are allowed');
    }
    if (file.size > MAX_PHOTO_SIZE_BYTES) {
      throw new Error('Photo size must not exceed 5 MB');
    }

    await mkdir(this.uploadDirectory, { recursive: true });
    const storageName = `${employeeId}-${attendanceDate}-${randomUUID()}${extension}`;
    await writeFile(path.join(this.uploadDirectory, storageName), file.buffer);

    return {
      storageKey: storageName,
      originalName: this.sanitizeOriginalName(file.originalname, extension),
      mimeType: file.mimetype === 'image/jpg' ? 'image/jpeg' : file.mimetype,
      sizeBytes: file.size,
    };
  }

  async remove(storageKey: string) {
    try {
      await unlink(this.resolveStoragePath(storageKey));
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
    }
  }

  getPublicPath(storageKey: string) {
    return `/uploads/${encodeURIComponent(storageKey)}`;
  }

  private resolveStoragePath(storageKey: string) {
    const resolved = path.resolve(this.uploadDirectory, storageKey);
    if (path.dirname(resolved) !== this.uploadDirectory) {
      throw new Error('Invalid photo storage key');
    }
    return resolved;
  }

  private isAllowedExtension(originalName: string, expectedExtension: string) {
    return (
      path.extname(path.basename(originalName)).toLowerCase() ===
      expectedExtension
    );
  }

  private sanitizeOriginalName(originalName: string, extension: string) {
    const baseName =
      path
        .basename(originalName, path.extname(originalName))
        .normalize('NFKC')
        .replace(/[^a-zA-Z0-9_-]+/g, '_')
        .replace(/^[_-]+|[_-]+$/g, '')
        .slice(0, 100) || 'photo';
    return `${baseName}${extension}`;
  }
}
