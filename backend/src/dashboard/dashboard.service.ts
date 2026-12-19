import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class DashboardService {
  constructor(private readonly prisma: PrismaService) {}

  async getDashboard() {
    // ===============================
    // DATE RANGE
    // ===============================

    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);

    // ===============================
    // BASIC KPI DATA
    // ===============================

    const [
      totalProjects,
      activeProjects,
      totalUsers,
      totalClients,

      // Today's CHECK-IN records
      checkedIn,

      // Today's appointments
      appointmentsToday,

      // Today's appointment details
      appointments,

      // Today's attendance details
      attendance,

      // Recent projects
      recentProjects,

      // Recent clients
      recentClients,
    ] = await Promise.all([
      // Total Projects
      this.prisma.project.count(),

      // Active Projects
      this.prisma.project.count({
        where: {
          status: 'ACTIVE',
        },
      }),

      // Total Users
      this.prisma.user.count(),

      // Total Clients
      this.prisma.client.count(),

      // Today's Check-In
      this.prisma.attendance.count({
        where: {
          type: 'CHECK_IN',
          timestamp: {
            gte: startOfDay,
            lte: endOfDay,
          },
        },
      }),

      // Today's Appointments
      this.prisma.appointment.count({
        where: {
          appointmentDate: {
            gte: startOfDay,
            lte: endOfDay,
          },
        },
      }),

      // Today's Appointment List
      this.prisma.appointment.findMany({
        where: {
          appointmentDate: {
            gte: startOfDay,
            lte: endOfDay,
          },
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
            },
          },
        },
        orderBy: {
          appointmentDate: 'asc',
        },
        take: 10,
      }),

      // Today's Attendance
      this.prisma.attendance.findMany({
        where: {
          timestamp: {
            gte: startOfDay,
            lte: endOfDay,
          },
        },
        include: {
          user: {
            select: {
              id: true,
              employeeCode: true,
              firstName: true,
              lastName: true,
              email: true,
              role: {
                select: {
                  id: true,
                  name: true,
                },
              },
            },
          },
          project: {
            select: {
              id: true,
              projectCode: true,
              name: true,
            },
          },
        },
        orderBy: {
          timestamp: 'desc',
        },
        take: 20,
      }),

      // Recent Projects
      this.prisma.project.findMany({
        orderBy: {
          createdAt: 'desc',
        },
        take: 10,
        select: {
          id: true,
          projectCode: true,
          name: true,
          location: true,
          reraNumber: true,
          status: true,
          createdAt: true,
        },
      }),

      // Recent Clients
      this.prisma.client.findMany({
        orderBy: {
          createdAt: 'desc',
        },
        take: 10,
        include: {
          project: {
            select: {
              id: true,
              projectCode: true,
              name: true,
            },
          },
        },
      }),
    ]);

    // ===============================
    // RESPONSE
    // ===============================

    return {
      // -------------------------------
      // KPI
      // -------------------------------

      totalProjects,
      activeProjects,
      totalUsers,
      totalClients,
      checkedIn,
      appointmentsToday,

      // -------------------------------
      // TODAY'S APPOINTMENTS
      // -------------------------------

      appointments: appointments.map((appointment) => ({
        id: appointment.id,
        title: appointment.title,
        appointmentDate: appointment.appointmentDate,
        status: appointment.status,
        notes: appointment.notes,

        client: {
          id: appointment.client.id,
          clientCode: appointment.client.clientCode,
          firstName: appointment.client.firstName,
          lastName: appointment.client.lastName,
          email: appointment.client.email,
          phone: appointment.client.phone,
        },

        project: {
          id: appointment.project.id,
          projectCode: appointment.project.projectCode,
          name: appointment.project.name,
        },

        createdBy: appointment.createdBy,
      })),

      // -------------------------------
      // TEAM ATTENDANCE
      // -------------------------------

      attendance: attendance.map((record) => ({
        id: record.id,
        type: record.type,
        timestamp: record.timestamp,

        latitude: record.latitude,
        longitude: record.longitude,

        distanceFromProject: record.distanceFromProject,

        ipAddress: record.ipAddress,
        userAgent: record.userAgent,

        user: record.user,

        project: record.project,
      })),

      // -------------------------------
      // RECENT PROJECTS
      // -------------------------------

      recentProjects,

      // -------------------------------
      // RECENT CLIENTS
      // -------------------------------

      recentClients,

      // -------------------------------
      // FUTURE MODULES
      // -------------------------------
      // These will be connected after
      // Registration / Finance tables
      // are added to Prisma.

      registrations: [],
      revenue: {
        today: 0,
        monthly: 0,
      },
      expenses: {
        today: 0,
        monthly: 0,
      },
      netProfit: {
        today: 0,
        monthly: 0,
      },
    };
  }
}