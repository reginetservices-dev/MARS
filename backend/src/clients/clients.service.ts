import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ClientsService {
  constructor(
    private readonly prisma: PrismaService,
  ) {}

  // ============================================================
  // GET ALL CLIENTS
  // ============================================================

  async findAll() {
    const clients =
      await this.prisma.client.findMany({
        orderBy: {
          createdAt: 'desc',
        },

        include: {
          project: true,
        },
      });

    return {
      value: clients,
      Count: clients.length,
    };
  }

  // ============================================================
  // GET CLIENT BY ID
  // ============================================================

  async findOne(id: number) {
    const client =
      await this.prisma.client.findUnique({
        where: {
          id,
        },

        include: {
          project: true,
        },
      });

    if (!client) {
      throw new NotFoundException(
        `Client with ID ${id} not found.`,
      );
    }

    return client;
  }

  // ============================================================
  // GET CLIENTS BY PROJECT
  // ============================================================

  async findByProject(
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
        `Project with ID ${projectId} not found.`,
      );
    }

    const clients =
      await this.prisma.client.findMany({
        where: {
          projectId,
        },

        orderBy: {
          createdAt: 'desc',
        },

        include: {
          project: true,
        },
      });

    return {
      value: clients,
      Count: clients.length,
    };
  }

  // ============================================================
  // CREATE CLIENT
  // ============================================================

  async create(data: any) {
    if (!data.clientCode?.trim()) {
      throw new BadRequestException(
        'Client code is required.',
      );
    }

    if (!data.firstName?.trim()) {
      throw new BadRequestException(
        'First name is required.',
      );
    }

    if (!data.projectId) {
      throw new BadRequestException(
        'Project ID is required.',
      );
    }

    const project =
      await this.prisma.project.findUnique({
        where: {
          id: Number(data.projectId),
        },
      });

    if (!project) {
      throw new NotFoundException(
        `Project with ID ${data.projectId} not found.`,
      );
    }

    const existing =
      await this.prisma.client.findUnique({
        where: {
          clientCode:
            data.clientCode.trim(),
        },
      });

    if (existing) {
      throw new BadRequestException(
        `Client with code ${data.clientCode} already exists.`,
      );
    }

    return this.prisma.client.create({
      data: {
        clientCode:
          data.clientCode.trim(),

        firstName:
          data.firstName.trim(),

        lastName:
          data.lastName?.trim() ||
          null,

        email:
          data.email?.trim() ||
          null,

        phone:
          data.phone?.trim() ||
          null,

        address:
          data.address?.trim() ||
          null,

        projectId:
          Number(data.projectId),
      },

      include: {
        project: true,
      },
    });
  }

  // ============================================================
  // UPDATE CLIENT
  // ============================================================

  async update(
    id: number,
    data: any,
  ) {
    const existing =
      await this.prisma.client.findUnique({
        where: {
          id,
        },
      });

    if (!existing) {
      throw new NotFoundException(
        `Client with ID ${id} not found.`,
      );
    }

    return this.prisma.client.update({
      where: {
        id,
      },

      data: {
        ...(data.clientCode !== undefined && {
          clientCode:
            data.clientCode.trim(),
        }),

        ...(data.firstName !== undefined && {
          firstName:
            data.firstName.trim(),
        }),

        ...(data.lastName !== undefined && {
          lastName:
            data.lastName?.trim() ||
            null,
        }),

        ...(data.email !== undefined && {
          email:
            data.email?.trim() ||
            null,
        }),

        ...(data.phone !== undefined && {
          phone:
            data.phone?.trim() ||
            null,
        }),

        ...(data.address !== undefined && {
          address:
            data.address?.trim() ||
            null,
        }),

        ...(data.projectId !== undefined && {
          projectId:
            Number(data.projectId),
        }),
      },

      include: {
        project: true,
      },
    });
  }

  // ============================================================
  // DELETE CLIENT
  // ============================================================

  async remove(id: number) {
    const existing =
      await this.prisma.client.findUnique({
        where: {
          id,
        },
      });

    if (!existing) {
      throw new NotFoundException(
        `Client with ID ${id} not found.`,
      );
    }

    await this.prisma.client.delete({
      where: {
        id,
      },
    });

    return {
      message:
        'Client deleted successfully.',
    };
  }
}