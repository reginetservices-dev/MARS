import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';

@Injectable()
export class ProjectsService {
  constructor(private readonly prisma: PrismaService) {}

  // ============================================================
  // CREATE PROJECT
  // ============================================================

  async create(createProjectDto: CreateProjectDto) {
    const existingProject = await this.prisma.project.findUnique({
      where: {
        projectCode: createProjectDto.projectCode,
      },
    });

    if (existingProject) {
      throw new ConflictException(
        'Project code already exists',
      );
    }

    return this.prisma.project.create({
      data: {
        projectCode: createProjectDto.projectCode,
        name: createProjectDto.name,
        location: createProjectDto.location,

        latitude:
          createProjectDto.latitude !== undefined
            ? createProjectDto.latitude
            : undefined,

        longitude:
          createProjectDto.longitude !== undefined
            ? createProjectDto.longitude
            : undefined,

        locationRadius:
          createProjectDto.locationRadius !== undefined
            ? createProjectDto.locationRadius
            : 200,

        reraNumber: createProjectDto.reraNumber,

        reraRegistered:
          createProjectDto.reraRegistered
            ? new Date(createProjectDto.reraRegistered)
            : undefined,
      },
    });
  }

  // ============================================================
  // GET ALL PROJECTS
  // ============================================================

  async findAll() {
    return this.prisma.project.findMany({
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  // ============================================================
  // GET PROJECT BY ID
  // ============================================================

  async findOne(id: number) {
    const project = await this.prisma.project.findUnique({
      where: {
        id,
      },

      include: {
        users: {
          include: {
            user: {
              select: {
                id: true,
                employeeCode: true,
                firstName: true,
                lastName: true,
                email: true,
                status: true,
                role: true,
              },
            },
          },
        },
      },
    });

    if (!project) {
      throw new NotFoundException(
        'Project not found',
      );
    }

    return project;
  }

  // ============================================================
  // UPDATE PROJECT
  // ============================================================

  async update(
    id: number,
    updateProjectDto: UpdateProjectDto,
  ) {
    await this.findOne(id);

    return this.prisma.project.update({
      where: {
        id,
      },

      data: {
        name:
          updateProjectDto.name !== undefined
            ? updateProjectDto.name
            : undefined,

        location:
          updateProjectDto.location !== undefined
            ? updateProjectDto.location
            : undefined,

        latitude:
          updateProjectDto.latitude !== undefined
            ? updateProjectDto.latitude
            : undefined,

        longitude:
          updateProjectDto.longitude !== undefined
            ? updateProjectDto.longitude
            : undefined,

        locationRadius:
          updateProjectDto.locationRadius !== undefined
            ? updateProjectDto.locationRadius
            : undefined,

        reraNumber:
          updateProjectDto.reraNumber !== undefined
            ? updateProjectDto.reraNumber
            : undefined,

        reraRegistered:
          updateProjectDto.reraRegistered !== undefined
            ? new Date(updateProjectDto.reraRegistered)
            : undefined,

        status:
          updateProjectDto.status !== undefined
            ? (updateProjectDto.status as any)
            : undefined,
      },
    });
  }

  // ============================================================
  // DELETE PROJECT
  // ============================================================

  async remove(id: number) {
    await this.findOne(id);

    await this.prisma.project.delete({
      where: {
        id,
      },
    });

    return {
      message: 'Project deleted successfully',
    };
  }

  // ============================================================
  // ASSIGN USER TO PROJECT
  // ============================================================

  async assignUser(
    projectId: number,
    userId: number,
  ) {
    // ----------------------------------------------------------
    // CHECK PROJECT
    // ----------------------------------------------------------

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

    // ----------------------------------------------------------
    // CHECK USER
    // ----------------------------------------------------------

    const user =
      await this.prisma.user.findUnique({
        where: {
          id: userId,
        },

        include: {
          role: true,
        },
      });

    if (!user) {
      throw new NotFoundException(
        'User not found',
      );
    }

    // ----------------------------------------------------------
    // ONLY ACTIVE USERS CAN BE ASSIGNED
    // ----------------------------------------------------------

    if (user.status !== 'ACTIVE') {
      throw new ConflictException(
        'Inactive or blocked user cannot be assigned to a project',
      );
    }

    // ----------------------------------------------------------
    // CHECK EXISTING ASSIGNMENT
    // ----------------------------------------------------------

    const existingAssignment =
      await this.prisma.projectUser.findUnique({
        where: {
          projectId_userId: {
            projectId,
            userId,
          },
        },
      });

    // ----------------------------------------------------------
    // ALREADY ACTIVE
    // ----------------------------------------------------------

    if (
      existingAssignment &&
      existingAssignment.isActive
    ) {
      throw new ConflictException(
        'User is already assigned to this project',
      );
    }

    // ----------------------------------------------------------
    // REACTIVATE PREVIOUS ASSIGNMENT
    // ----------------------------------------------------------

    if (existingAssignment) {
      return this.prisma.projectUser.update({
        where: {
          id: existingAssignment.id,
        },

        data: {
          isActive: true,
          assignedAt: new Date(),
        },

        include: {
          user: {
            include: {
              role: true,
            },
          },

          project: true,
        },
      });
    }

    // ----------------------------------------------------------
    // CREATE NEW ASSIGNMENT
    // ----------------------------------------------------------

    return this.prisma.projectUser.create({
      data: {
        projectId,
        userId,
      },

      include: {
        user: {
          include: {
            role: true,
          },
        },

        project: true,
      },
    });
  }
}