import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';

import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  // ============================================================
  // CREATE / RESET SUPER ADMIN
  // ============================================================

  async createSuperAdmin() {
    const passwordHash = await bcrypt.hash('Admin@123', 10);

    const role = await this.prisma.role.upsert({
      where: {
        name: 'Super Admin',
      },
      update: {},
      create: {
        name: 'Super Admin',
        description: 'Full system access',
      },
    });

    const user = await this.prisma.user.upsert({
      where: {
        employeeCode: 'MARS001',
      },
      update: {
        passwordHash,
        status: 'ACTIVE',
        roleId: role.id,
      },
      create: {
        employeeCode: 'MARS001',
        firstName: 'MARS',
        lastName: 'Administrator',
        email: 'admin@mars.local',
        passwordHash,
        status: 'ACTIVE',
        roleId: role.id,
      },
    });

    return {
      id: user.id,
      employeeCode: user.employeeCode,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      role: role.name,
      status: user.status,
    };
  }

  // ============================================================
  // GET ALL USERS
  // ============================================================

  async findAll() {
    return this.prisma.user.findMany({
      select: {
        id: true,
        employeeCode: true,
        firstName: true,
        lastName: true,
        email: true,
        phone: true,
        status: true,

        role: {
          select: {
            id: true,
            name: true,
          },
        },

        projects: {
          where: {
            isActive: true,
          },

          select: {
            id: true,
            isActive: true,
            assignedAt: true,

            project: {
              select: {
                id: true,
                projectCode: true,
                name: true,
                status: true,
              },
            },
          },
        },

        createdAt: true,
        updatedAt: true,
      },

      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  // ============================================================
  // GET USER BY ID
  // ============================================================

  async findOne(id: number) {
    const user = await this.prisma.user.findUnique({
      where: {
        id,
      },

      select: {
        id: true,
        employeeCode: true,
        firstName: true,
        lastName: true,
        email: true,
        phone: true,
        status: true,

        role: {
          select: {
            id: true,
            name: true,
            description: true,
          },
        },

        projects: {
          where: {
            isActive: true,
          },

          select: {
            id: true,
            isActive: true,
            assignedAt: true,

            project: {
              select: {
                id: true,
                projectCode: true,
                name: true,
                location: true,
                status: true,
              },
            },
          },
        },

        attendance: {
          orderBy: {
            timestamp: 'desc',
          },

          take: 10,

          select: {
            id: true,
            type: true,
            timestamp: true,
            ipAddress: true,
            userAgent: true,
          },
        },

        createdAt: true,
        updatedAt: true,
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }

  // ============================================================
  // GET USER BY EMPLOYEE CODE
  // ============================================================

  async findByEmployeeCode(employeeCode: string) {
    const user = await this.prisma.user.findUnique({
      where: {
        employeeCode,
      },

      select: {
        id: true,
        employeeCode: true,
        firstName: true,
        lastName: true,
        email: true,
        phone: true,
        status: true,

        role: {
          select: {
            id: true,
            name: true,
          },
        },

        projects: {
          where: {
            isActive: true,
          },

          select: {
            id: true,
            assignedAt: true,

            project: {
              select: {
                id: true,
                projectCode: true,
                name: true,
                status: true,
              },
            },
          },
        },
      },
    });

    if (!user) {
      throw new NotFoundException(
        'User with this employee code not found',
      );
    }

    return user;
  }

  // ============================================================
  // ACTIVATE USER
  // ============================================================

  async activate(id: number) {
    await this.findOne(id);

    return this.prisma.user.update({
      where: {
        id,
      },

      data: {
        status: 'ACTIVE',
      },

      select: {
        id: true,
        employeeCode: true,
        firstName: true,
        lastName: true,
        email: true,
        phone: true,
        status: true,

        role: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });
  }

  // ============================================================
  // DEACTIVATE USER
  // ============================================================

  async deactivate(id: number) {
    await this.findOne(id);

    return this.prisma.user.update({
      where: {
        id,
      },

      data: {
        status: 'INACTIVE',
      },

      select: {
        id: true,
        employeeCode: true,
        firstName: true,
        lastName: true,
        email: true,
        phone: true,
        status: true,

        role: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });
  }

  // ============================================================
  // BLOCK USER
  // ============================================================

  async block(id: number) {
    await this.findOne(id);

    return this.prisma.user.update({
      where: {
        id,
      },

      data: {
        status: 'BLOCKED',
      },

      select: {
        id: true,
        employeeCode: true,
        firstName: true,
        lastName: true,
        email: true,
        phone: true,
        status: true,

        role: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });
  }
}