import {
  BadRequestException,
  Controller,
  Get,
  Post,
  Query,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConflictResponse,
  ApiConsumes,
  ApiForbiddenResponse,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { Roles } from '../auth/roles.decorator.js';
import { RolesGuard } from '../auth/roles.guard.js';
import type { AuthenticatedRequest } from '../auth/auth.types.js';
import { AttendanceQueryDto } from './dto/attendance-query.dto.js';
import { AttendanceHistoryQueryDto } from './dto/attendance-history-query.dto.js';
import { AttendanceService } from './attendance.service.js';
import {
  ALLOWED_PHOTO_TYPES,
  MAX_PHOTO_SIZE_BYTES,
} from './photo-storage.service.js';
import type { UploadedPhoto } from './photo-storage.service.js';

@Controller('attendance')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiTags('Attendance')
@ApiBearerAuth('access-token')
@ApiResponse({
  status: 401,
  description:
    'Authentication token is missing, invalid, expired, or inactive.',
})
export class AttendanceController {
  constructor(private readonly attendance: AttendanceService) {}

  @Post()
  @Roles('EMPLOYEE')
  @UseInterceptors(
    FileInterceptor('photo', {
      storage: memoryStorage(),
      limits: { fileSize: MAX_PHOTO_SIZE_BYTES },
      fileFilter: (_request, file, callback) => {
        const extension = file.originalname.toLowerCase().split('.').pop();
        const validExtension =
          extension === 'jpg' || extension === 'jpeg' || extension === 'png';
        if (!ALLOWED_PHOTO_TYPES.has(file.mimetype) || !validExtension) {
          callback(
            new BadRequestException(
              'Only JPG, JPEG, and PNG photos are allowed',
            ),
            false,
          );
          return;
        }
        callback(null, true);
      },
    }),
  )
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      required: ['photo'],
      properties: { photo: { type: 'string', format: 'binary' } },
    },
  })
  @ApiOperation({ summary: "Submit today's attendance" })
  @ApiResponse({
    status: 201,
    description:
      'Attendance submitted with a server timestamp and stored photo metadata.',
  })
  @ApiResponse({
    status: 400,
    description:
      'A JPG, JPEG, or PNG photo is required and must be no larger than 5 MB.',
  })
  @ApiConflictResponse({
    description: 'The employee has already submitted attendance for today.',
  })
  submit(
    @Req() request: AuthenticatedRequest,
    @UploadedFile() file?: UploadedPhoto,
  ) {
    return this.attendance.submit(request.user, file);
  }

  @Get('history')
  @Roles('EMPLOYEE')
  @ApiOperation({
    summary: "View the authenticated employee's attendance history",
  })
  history(
    @Req() request: AuthenticatedRequest,
    @Query() query: AttendanceHistoryQueryDto,
  ) {
    return this.attendance.history(request.user, query);
  }

  @Get('monitoring')
  @Roles('HRD_ADMIN')
  @ApiOperation({
    summary: 'View attendance submitted by employees (HRD read-only)',
  })
  @ApiForbiddenResponse({
    description: 'Only HRD Admin users can monitor attendance.',
  })
  monitoring(@Query() query: AttendanceQueryDto) {
    return this.attendance.monitoring(query);
  }
}
