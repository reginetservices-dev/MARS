import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../../generated/prisma/client';

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});

const prisma = new PrismaClient({
  adapter,
});

const permissions = [
  // User Management
  {
    code: 'USER_VIEW',
    name: 'View Users',
    module: 'USER',
  },
  {
    code: 'USER_CREATE',
    name: 'Create User',
    module: 'USER',
  },
  {
    code: 'USER_UPDATE',
    name: 'Update User',
    module: 'USER',
  },
  {
    code: 'USER_DELETE',
    name: 'Delete User',
    module: 'USER',
  },

  // Project Management
  {
    code: 'PROJECT_VIEW',
    name: 'View Projects',
    module: 'PROJECT',
  },
  {
    code: 'PROJECT_CREATE',
    name: 'Create Project',
    module: 'PROJECT',
  },
  {
    code: 'PROJECT_UPDATE',
    name: 'Update Project',
    module: 'PROJECT',
  },
  {
    code: 'PROJECT_DELETE',
    name: 'Delete Project',
    module: 'PROJECT',
  },

  // Client / CRM
  {
    code: 'CLIENT_VIEW',
    name: 'View Clients',
    module: 'CLIENT',
  },
  {
    code: 'CLIENT_CREATE',
    name: 'Create Client',
    module: 'CLIENT',
  },
  {
    code: 'CLIENT_UPDATE',
    name: 'Update Client',
    module: 'CLIENT',
  },

  // Registration
  {
    code: 'REGISTRATION_VIEW',
    name: 'View Registration',
    module: 'REGISTRATION',
  },
  {
    code: 'REGISTRATION_CREATE',
    name: 'Create Registration',
    module: 'REGISTRATION',
  },
  {
    code: 'REGISTRATION_UPDATE',
    name: 'Update Registration',
    module: 'REGISTRATION',
  },
  {
    code: 'REGISTRATION_SUBMIT',
    name: 'Submit Registration',
    module: 'REGISTRATION',
  },

  // Documents
  {
    code: 'DOCUMENT_VIEW',
    name: 'View Documents',
    module: 'DOCUMENT',
  },
  {
    code: 'DOCUMENT_UPLOAD',
    name: 'Upload Documents',
    module: 'DOCUMENT',
  },
  {
    code: 'DOCUMENT_UPDATE',
    name: 'Update Documents',
    module: 'DOCUMENT',
  },

  // Appointments
  {
    code: 'APPOINTMENT_VIEW',
    name: 'View Appointments',
    module: 'APPOINTMENT',
  },
  {
    code: 'APPOINTMENT_CREATE',
    name: 'Create Appointment',
    module: 'APPOINTMENT',
  },
  {
    code: 'APPOINTMENT_UPDATE',
    name: 'Update Appointment',
    module: 'APPOINTMENT',
  },

  // Attendance
  {
    code: 'ATTENDANCE_VIEW',
    name: 'View Attendance',
    module: 'ATTENDANCE',
  },
  {
    code: 'ATTENDANCE_CHECK_IN',
    name: 'Check In',
    module: 'ATTENDANCE',
  },
  {
    code: 'ATTENDANCE_CHECK_OUT',
    name: 'Check Out',
    module: 'ATTENDANCE',
  },

  // Finance
  {
    code: 'FINANCE_VIEW',
    name: 'View Finance',
    module: 'FINANCE',
  },
  {
    code: 'FINANCE_CREATE',
    name: 'Create Finance Entry',
    module: 'FINANCE',
  },
  {
    code: 'FINANCE_UPDATE',
    name: 'Update Finance Entry',
    module: 'FINANCE',
  },
  {
    code: 'RECONCILIATION_MANAGE',
    name: 'Manage Reconciliation',
    module: 'FINANCE',
  },

  // Reports / System
  {
    code: 'REPORT_VIEW',
    name: 'View Reports',
    module: 'REPORT',
  },
  {
    code: 'SYSTEM_SETTINGS',
    name: 'Manage System Settings',
    module: 'SYSTEM',
  },
];

const rolePermissions: Record<string, string[]> = {
  'Super Admin': permissions.map((p) => p.code),

  Admin: permissions
    .filter((p) =>
      [
        'USER_VIEW',
        'USER_CREATE',
        'USER_UPDATE',
        'PROJECT_VIEW',
        'PROJECT_CREATE',
        'PROJECT_UPDATE',
        'CLIENT_VIEW',
        'CLIENT_CREATE',
        'CLIENT_UPDATE',
        'REGISTRATION_VIEW',
        'REGISTRATION_CREATE',
        'REGISTRATION_UPDATE',
        'REGISTRATION_SUBMIT',
        'DOCUMENT_VIEW',
        'DOCUMENT_UPLOAD',
        'DOCUMENT_UPDATE',
        'APPOINTMENT_VIEW',
        'APPOINTMENT_CREATE',
        'APPOINTMENT_UPDATE',
        'ATTENDANCE_VIEW',
        'FINANCE_VIEW',
        'FINANCE_CREATE',
        'FINANCE_UPDATE',
        'RECONCILIATION_MANAGE',
        'REPORT_VIEW',
      ].includes(p.code),
    )
    .map((p) => p.code),

  'Project Manager': permissions
    .filter((p) =>
      [
        'USER_VIEW',
        'PROJECT_VIEW',
        'PROJECT_UPDATE',
        'CLIENT_VIEW',
        'CLIENT_CREATE',
        'CLIENT_UPDATE',
        'REGISTRATION_VIEW',
        'REGISTRATION_CREATE',
        'REGISTRATION_UPDATE',
        'REGISTRATION_SUBMIT',
        'DOCUMENT_VIEW',
        'DOCUMENT_UPLOAD',
        'DOCUMENT_UPDATE',
        'APPOINTMENT_VIEW',
        'APPOINTMENT_CREATE',
        'APPOINTMENT_UPDATE',
        'ATTENDANCE_VIEW',
        'REPORT_VIEW',
      ].includes(p.code),
    )
    .map((p) => p.code),

  'Project Coordinator': permissions
    .filter((p) =>
      [
        'PROJECT_VIEW',
        'CLIENT_VIEW',
        'CLIENT_CREATE',
        'CLIENT_UPDATE',
        'REGISTRATION_VIEW',
        'REGISTRATION_CREATE',
        'REGISTRATION_UPDATE',
        'REGISTRATION_SUBMIT',
        'DOCUMENT_VIEW',
        'DOCUMENT_UPLOAD',
        'DOCUMENT_UPDATE',
        'APPOINTMENT_VIEW',
        'APPOINTMENT_CREATE',
        'APPOINTMENT_UPDATE',
        'ATTENDANCE_VIEW',
      ].includes(p.code),
    )
    .map((p) => p.code),

  'Team User': permissions
    .filter((p) =>
      [
        'PROJECT_VIEW',
        'CLIENT_VIEW',
        'REGISTRATION_VIEW',
        'REGISTRATION_CREATE',
        'REGISTRATION_UPDATE',
        'DOCUMENT_VIEW',
        'DOCUMENT_UPLOAD',
        'APPOINTMENT_VIEW',
        'APPOINTMENT_CREATE',
        'APPOINTMENT_UPDATE',
        'ATTENDANCE_VIEW',
        'ATTENDANCE_CHECK_IN',
        'ATTENDANCE_CHECK_OUT',
      ].includes(p.code),
    )
    .map((p) => p.code),

  Accountant: permissions
    .filter((p) =>
      [
        'PROJECT_VIEW',
        'CLIENT_VIEW',
        'FINANCE_VIEW',
        'FINANCE_CREATE',
        'FINANCE_UPDATE',
        'RECONCILIATION_MANAGE',
        'REPORT_VIEW',
      ].includes(p.code),
    )
    .map((p) => p.code),
};

async function main() {
  console.log('🌱 Starting MARS RBAC seed...');

  // Create permissions
  for (const permission of permissions) {
    await prisma.permission.upsert({
      where: {
        code: permission.code,
      },
      update: {
        name: permission.name,
        module: permission.module,
      },
      create: permission,
    });
  }

  console.log(`✅ ${permissions.length} permissions created/updated`);

  // Create roles
  for (const roleName of Object.keys(rolePermissions)) {
    const role = await prisma.role.upsert({
      where: {
        name: roleName,
      },
      update: {},
      create: {
        name: roleName,
        description: `${roleName} role for MARS`,
      },
    });

    // Assign permissions
    for (const permissionCode of rolePermissions[roleName]) {
      const permission = await prisma.permission.findUnique({
        where: {
          code: permissionCode,
        },
      });

      if (!permission) {
        throw new Error(
          `Permission not found: ${permissionCode}`,
        );
      }

      await prisma.rolePermission.upsert({
        where: {
          roleId_permissionId: {
            roleId: role.id,
            permissionId: permission.id,
          },
        },
        update: {},
        create: {
          roleId: role.id,
          permissionId: permission.id,
        },
      });
    }

    console.log(
      `✅ ${roleName}: ${rolePermissions[roleName].length} permissions`,
    );
  }

  console.log('🎉 MARS RBAC seed completed successfully!');
}

main()
  .catch((error) => {
    console.error('❌ RBAC seed failed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });