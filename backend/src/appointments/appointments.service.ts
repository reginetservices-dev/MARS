import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';

import { CreateAppointmentDto } from './dto/create-appointment.dto';
import { UpdateAppointmentDto } from './dto/update-appointment.dto';

@Injectable()
export class AppointmentsService {
  constructor(
    private readonly prisma: PrismaService,
  ) {}

  // ============================================================
  // GET ALL APPOINTMENTS
  // ============================================================

  async findAll() {
    return this.prisma.appointment.findMany({
      orderBy: {
        appointmentDate: 'asc',
      },

      include: {
        client: true,

        project: true,

        createdBy: {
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
  // GET APPOINTMENT BY ID
  // ============================================================

  async findOne(id: number) {
    const appointment =
      await this.prisma.appointment.findUnique({
        where: {
          id,
        },

        include: {
          client: true,

          project: true,

          createdBy: {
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

    if (!appointment) {
      throw new NotFoundException(
        `Appointment with ID ${id} not found`,
      );
    }

    return appointment;
  }

  // ============================================================
  // CREATE APPOINTMENT
  // ============================================================

  async create(
    dto: CreateAppointmentDto,
    userId: number,
  ) {
    // ==========================================================
    // CHECK CLIENT
    // ==========================================================

    const client =
      await this.prisma.client.findUnique({
        where: {
          id: dto.clientId,
        },
      });

    if (!client) {
      throw new BadRequestException(
        `Client with ID ${dto.clientId} not found`,
      );
    }

    // ==========================================================
    // CHECK PROJECT
    // ==========================================================

    const project =
      await this.prisma.project.findUnique({
        where: {
          id: dto.projectId,
        },
      });

    if (!project) {
      throw new BadRequestException(
        `Project with ID ${dto.projectId} not found`,
      );
    }

    // ==========================================================
    // CHECK LOGGED-IN USER
    // ==========================================================

    const user =
      await this.prisma.user.findUnique({
        where: {
          id: userId,
        },
      });

    if (!user) {
      throw new BadRequestException(
        `Authenticated user with ID ${userId} not found`,
      );
    }

    // ==========================================================
    // CREATE APPOINTMENT
    // ==========================================================

    return this.prisma.appointment.create({
      data: {
        title: dto.title,

        appointmentDate:
          new Date(dto.appointmentDate),

        status: dto.status as any,

        notes: dto.notes,

        clientId: dto.clientId,

        projectId: dto.projectId,

        // IMPORTANT:
        // Comes from JWT authenticated user
        createdById: userId,
      },

      include: {
        client: true,

        project: true,

        createdBy: {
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
  // UPDATE APPOINTMENT
  // ============================================================

  async update(
    id: number,
    dto: UpdateAppointmentDto,
  ) {
    // ==========================================================
    // CHECK APPOINTMENT
    // ==========================================================

    await this.findOne(id);

    // ==========================================================
    // CHECK CLIENT
    // ==========================================================

    if (dto.clientId !== undefined) {
      const client =
        await this.prisma.client.findUnique({
          where: {
            id: dto.clientId,
          },
        });

      if (!client) {
        throw new BadRequestException(
          `Client with ID ${dto.clientId} not found`,
        );
      }
    }

    // ==========================================================
    // CHECK PROJECT
    // ==========================================================

    if (dto.projectId !== undefined) {
      const project =
        await this.prisma.project.findUnique({
          where: {
            id: dto.projectId,
          },
        });

      if (!project) {
        throw new BadRequestException(
          `Project with ID ${dto.projectId} not found`,
        );
      }
    }

    // ==========================================================
    // UPDATE
    // ==========================================================

    return this.prisma.appointment.update({
      where: {
        id,
      },

      data: {
        ...(dto.title !== undefined && {
          title: dto.title,
        }),

        ...(dto.appointmentDate !== undefined && {
          appointmentDate:
            new Date(dto.appointmentDate),
        }),

        ...(dto.status !== undefined && {
          status: dto.status as any,
        }),

        ...(dto.notes !== undefined && {
          notes: dto.notes,
        }),

        ...(dto.clientId !== undefined && {
          clientId: dto.clientId,
        }),

        ...(dto.projectId !== undefined && {
          projectId: dto.projectId,
        }),
      },

      include: {
        client: true,

        project: true,

        createdBy: {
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
  // DELETE APPOINTMENT
  // ============================================================

  async remove(id: number) {
    // ==========================================================
    // CHECK APPOINTMENT
    // ==========================================================

    await this.findOne(id);

    // ==========================================================
    // DELETE
    // ==========================================================

    await this.prisma.appointment.delete({
      where: {
        id,
      },
    });

    return {
      message: 'Appointment deleted successfully',
    };
  }
}