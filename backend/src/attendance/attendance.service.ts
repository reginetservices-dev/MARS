import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';
import { AttendanceType } from '../../generated/prisma/client';
import { AttendanceDto } from './dto/attendance.dto';

@Injectable()
export class AttendanceService {
  constructor(private readonly prisma: PrismaService) {}

  // ============================================================
  // CHECK-IN
  // ============================================================

  async checkIn(
    userId: number,
    dto: AttendanceDto,
    ipAddress?: string,
    userAgent?: string,
  ) {
    return this.processAttendance(
      userId,
      dto,
      AttendanceType.CHECK_IN,
      ipAddress,
      userAgent,
    );
  }

  // ============================================================
  // CHECK-OUT
  // ============================================================

  async checkOut(
    userId: number,
    dto: AttendanceDto,
    ipAddress?: string,
    userAgent?: string,
  ) {
    return this.processAttendance(
      userId,
      dto,
      AttendanceType.CHECK_OUT,
      ipAddress,
      userAgent,
    );
  }

  // ============================================================
  // COMMON ATTENDANCE PROCESS
  // ============================================================

  private async processAttendance(
    userId: number,
    dto: AttendanceDto,
    type: AttendanceType,
    ipAddress?: string,
    userAgent?: string,
  ) {
    // ----------------------------------------------------------
    // 1. Check User
    // ----------------------------------------------------------

    const user = await this.prisma.user.findUnique({
      where: {
        id: userId,
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (user.status !== 'ACTIVE') {
      throw new ForbiddenException(
        'Inactive or blocked user cannot mark attendance',
      );
    }

    // ----------------------------------------------------------
    // 2. Check Project
    // ----------------------------------------------------------

    const project = await this.prisma.project.findUnique({
      where: {
        id: dto.projectId,
      },
    });

    if (!project) {
      throw new NotFoundException('Project not found');
    }

    // ----------------------------------------------------------
    // 3. Check User Project Assignment
    // ----------------------------------------------------------

    const assignment =
      await this.prisma.projectUser.findUnique({
        where: {
          projectId_userId: {
            projectId: dto.projectId,
            userId,
          },
        },
      });

    if (!assignment || !assignment.isActive) {
      throw new ForbiddenException(
        'You are not assigned to this project',
      );
    }

    // ----------------------------------------------------------
    // 4. Project GPS Configuration
    // ----------------------------------------------------------

    if (
      project.latitude === null ||
      project.longitude === null
    ) {
      throw new BadRequestException(
        'GPS location is not configured for this project',
      );
    }

    // ----------------------------------------------------------
    // 5. Calculate Distance
    // ----------------------------------------------------------

    const projectLatitude = Number(project.latitude);
    const projectLongitude = Number(project.longitude);

    const distance = this.calculateDistance(
      dto.latitude,
      dto.longitude,
      projectLatitude,
      projectLongitude,
    );

    const allowedRadius = project.locationRadius;

    // ----------------------------------------------------------
    // 6. Geofence Validation
    // ----------------------------------------------------------

    if (distance > allowedRadius) {
      throw new ForbiddenException(
        `You are outside the project location. Distance: ${Math.round(
          distance,
        )} meters. Allowed radius: ${allowedRadius} meters.`,
      );
    }

    // ----------------------------------------------------------
    // 7. Check Attendance Sequence
    // ----------------------------------------------------------

    const lastAttendance =
      await this.prisma.attendance.findFirst({
        where: {
          userId,
          projectId: dto.projectId,
        },
        orderBy: {
          timestamp: 'desc',
        },
      });

    if (type === AttendanceType.CHECK_IN) {
      if (
        lastAttendance &&
        lastAttendance.type === AttendanceType.CHECK_IN
      ) {
        throw new ConflictException(
          'You are already checked in to this project',
        );
      }
    }

    if (type === AttendanceType.CHECK_OUT) {
      if (
        !lastAttendance ||
        lastAttendance.type !== AttendanceType.CHECK_IN
      ) {
        throw new ConflictException(
          'You must check in before checking out',
        );
      }
    }

    // ----------------------------------------------------------
    // 8. Save Attendance
    // ----------------------------------------------------------

    const attendance =
      await this.prisma.attendance.create({
        data: {
          userId,
          projectId: dto.projectId,
          type,

          latitude: dto.latitude,
          longitude: dto.longitude,

          distanceFromProject: Math.round(distance),

          ipAddress,
          userAgent,
        },

        include: {
          project: {
            select: {
              id: true,
              projectCode: true,
              name: true,
              location: true,
              latitude: true,
              longitude: true,
              locationRadius: true,
            },
          },
        },
      });

    return {
      message:
        type === AttendanceType.CHECK_IN
          ? 'Check-In successful'
          : 'Check-Out successful',

      attendance: {
        id: attendance.id,
        type: attendance.type,
        timestamp: attendance.timestamp,

        projectId: attendance.projectId,
        projectName: attendance.project.name,

        latitude: attendance.latitude,
        longitude: attendance.longitude,

        distanceFromProject:
          attendance.distanceFromProject,

        allowedRadius:
          attendance.project.locationRadius,

        ipAddress: attendance.ipAddress,
      },
    };
  }

  // ============================================================
  // GET MY ATTENDANCE
  // ============================================================

  async getMyAttendance(userId: number) {
    return this.prisma.attendance.findMany({
      where: {
        userId,
      },

      orderBy: {
        timestamp: 'desc',
      },

      include: {
        project: {
          select: {
            id: true,
            projectCode: true,
            name: true,
            location: true,
          },
        },
      },
    });
  }

  // ============================================================
  // GET PROJECT ATTENDANCE
  // ============================================================

  async getProjectAttendance(
    projectId: number,
  ) {
    const project =
      await this.prisma.project.findUnique({
        where: {
          id: projectId,
        },
      });

    if (!project) {
      throw new NotFoundException(
        'Project not found',
      );
    }

    return this.prisma.attendance.findMany({
      where: {
        projectId,
      },

      orderBy: {
        timestamp: 'desc',
      },

      include: {
        user: {
          select: {
            id: true,
            employeeCode: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
      },
    });
  }

  // ============================================================
  // HAVERSINE DISTANCE CALCULATION
  // ============================================================

  private calculateDistance(
    latitude1: number,
    longitude1: number,
    latitude2: number,
    longitude2: number,
  ): number {
    const earthRadius = 6371000;

    const lat1 =
      this.toRadians(latitude1);

    const lat2 =
      this.toRadians(latitude2);

    const deltaLatitude =
      this.toRadians(
        latitude2 - latitude1,
      );

    const deltaLongitude =
      this.toRadians(
        longitude2 - longitude1,
      );

    const a =
      Math.sin(deltaLatitude / 2) *
        Math.sin(deltaLatitude / 2) +
      Math.cos(lat1) *
        Math.cos(lat2) *
        Math.sin(deltaLongitude / 2) *
        Math.sin(deltaLongitude / 2);

    const c =
      2 *
      Math.atan2(
        Math.sqrt(a),
        Math.sqrt(1 - a),
      );

    return earthRadius * c;
  }

  private toRadians(
    degrees: number,
  ): number {
    return (
      degrees *
      (Math.PI / 180)
    );
  }
}
