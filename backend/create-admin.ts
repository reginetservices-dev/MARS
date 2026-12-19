import * as bcrypt from 'bcrypt';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const password = 'Admin@123';

  const passwordHash = await bcrypt.hash(password, 10);

  const role = await prisma.role.upsert({
    where: {
      name: 'Super Admin',
    },
    update: {},
    create: {
      name: 'Super Admin',
      description: 'Full system access',
    },
  });

  const user = await prisma.user.upsert({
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

  console.log('User created successfully');
  console.log({
    id: user.id,
    employeeCode: user.employeeCode,
    email: user.email,
    role: role.name,
  });
}

main()
  .catch(console.error)
  .finally(async () => {
    await prisma.$disconnect();
  });