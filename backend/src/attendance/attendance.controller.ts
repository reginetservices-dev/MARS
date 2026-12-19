import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';

import type { Request } from 'express';

import { AttendanceService } from './attendance.service';
import { AttendanceDto } from './dto/attendance.dto';
import { AttendanceType } from '../../generated/prisma/client';

import { JwtAuthGuard } from '../auth/guards/jwt-auth/jwt-auth.guard';

@Controller('attendance')
@UseGuards(JwtAuthGuard)
export class AttendanceController {
  constructor(
    private readonly attendanceService: AttendanceService,
  ) {}

  // ============================================================
  // CHECK-IN
  // ============================================================

  @Post('check-in')
  async checkIn(
    @Req() req: Request,
    @Body() dto: AttendanceDto,
  ) {
    const user = req.user as {
      userId: number;
    };

    const ipAddress =
      req.ip ||
      req.headers['x-forwarded-for']?.toString() ||
      undefined;

    const userAgent =
      req.headers['user-agent'] || undefined;

    return this.attendanceService.checkIn(
      user.userId,
      dto,
      ipAddress,
      userAgent,
    );
  }

  // ============================================================
  // CHECK-OUT
  // ============================================================

  @Post('check-out')
  async checkOut(
    @Req() req: Request,
    @Body() dto: AttendanceDto,
  ) {
    const user = req.user as {
      userId: number;
    };

    const ipAddress =
      req.ip ||
      req.headers['x-forwarded-for']?.toString() ||
      undefined;

    const userAgent =
      req.headers['user-agent'] || undefined;

    return this.attendanceService.checkOut(
      user.userId,
      dto,
      ipAddress,
      userAgent,
    );
  }

  // ============================================================
  // MY ATTENDANCE
  // ============================================================

  @Get('my')
  async getMyAttendance(
    @Req() req: Request,
  ) {
    const user = req.user as {
      userId: number;
    };

    return this.attendanceService.getMyAttendance(
      user.userId,
    );
  }

  // ============================================================
  // PROJECT ATTENDANCE
  // ============================================================

  @Get('project/:projectId')
  async getProjectAttendance(
    @Param('projectId', ParseIntPipe)
    projectId: number,
  ) {
    return this.attendanceService.getProjectAttendance(
      projectId,
    );
  }
}