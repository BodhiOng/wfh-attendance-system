import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { LoginDto } from './dto/login.dto.js';
import { JwtAuthGuard } from './jwt-auth.guard.js';
import type { AuthenticatedRequest } from './auth.types.js';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

@Controller('auth')
@ApiTags('Authentication')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  @ApiOperation({ summary: 'Log in with an employee number or email' })
  @ApiResponse({
    status: 201,
    description: 'Returns a JWT access token and public user profile.',
  })
  @ApiResponse({
    status: 401,
    description: 'Invalid credentials or inactive account.',
  })
  login(@Body() credentials: LoginDto) {
    return this.authService.login(credentials);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Get the currently authenticated employee' })
  @ApiResponse({
    status: 200,
    description: 'Returns the authenticated employee profile.',
  })
  @ApiResponse({
    status: 401,
    description: 'Missing, invalid, expired, or inactive authentication token.',
  })
  me(@Req() request: AuthenticatedRequest) {
    return this.authService.currentUser(request.user);
  }
}
