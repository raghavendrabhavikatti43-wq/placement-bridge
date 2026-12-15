import bcrypt from 'bcryptjs';
import { prisma } from './prisma.ts';
import { logger } from '../server/config/logger.ts';

export async function syncAdminCredentials(): Promise<void> {
  const adminEmail = (process.env.SEED_ADMIN_EMAIL || 'admin@placement.edu').trim().toLowerCase();
  const adminPass = (process.env.SEED_ADMIN_PASSWORD || 'admin@2006').trim();
  const custodianCode = (process.env.ADMIN_CUSTODIAN_CODE || 'ADMIN01').trim();

  const passwordHash = await bcrypt.hash(adminPass, 12);

  const existingAdmin = await prisma.user.findFirst({
    where: { role: 'ADMIN' },
  });

  if (existingAdmin) {
    const meta = (existingAdmin.adminMeta || {}) as Record<string, unknown>;
    await prisma.user.update({
      where: { id: existingAdmin.id },
      data: {
        email: adminEmail,
        custodianCode,
        passwordHash,
        failedLogins: 0,
        lockedUntil: null,
        adminMeta: {
          ...meta,
          userId: custodianCode,
          email: adminEmail,
          deskEmail: adminEmail,
        },
      },
    });
    logger.info({ email: adminEmail, custodianCode }, 'Admin credentials successfully synced to PostgreSQL');
  } else {
    await prisma.user.create({
      data: {
        uid: `local:${custodianCode.toLowerCase()}`,
        custodianCode,
        email: adminEmail,
        passwordHash,
        role: 'ADMIN',
        isActive: true,
        adminMeta: {
          userId: custodianCode,
          email: adminEmail,
          name: 'Placement Administrator',
          title: 'Chief Placement Officer',
        },
      },
    });
    logger.info({ email: adminEmail, custodianCode }, 'Admin user created in PostgreSQL');
  }
}

export async function syncStudentCredentials(): Promise<void> {
  const studentEmail = (process.env.SEED_STUDENT_EMAIL || 'raghav@place.in').trim().toLowerCase();
  const studentPass = (process.env.SEED_STUDENT_PASSWORD || 'raghav@1902').trim();
  const passwordHash = await bcrypt.hash(studentPass, 12);

  const existingRaghav = await prisma.user.findUnique({ where: { email: studentEmail } });
  const existingAditya = await prisma.user.findUnique({
    where: { email: 'aditya.sharma@nie.edu.in' },
  });

  if (existingRaghav) {
    await prisma.user.update({
      where: { id: existingRaghav.id },
      data: {
        passwordHash,
        isActive: true,
        failedLogins: 0,
        lockedUntil: null,
        updatedAt: new Date(),
      },
    });
    if (existingAditya && existingAditya.id !== existingRaghav.id) {
      await prisma.user.delete({ where: { id: existingAditya.id } });
      logger.info('Removed legacy aditya.sharma@nie.edu.in credentials');
    }
    logger.info({ email: studentEmail }, 'Student credentials synced to PostgreSQL');
    return;
  }

  if (existingAditya) {
    await prisma.user.update({
      where: { id: existingAditya.id },
      data: {
        uid: 'local:stu-raghav',
        email: studentEmail,
        passwordHash,
        isActive: true,
        failedLogins: 0,
        lockedUntil: null,
        updatedAt: new Date(),
      },
    });
    await prisma.studentProfile.updateMany({
      where: { userId: existingAditya.id },
      data: {
        fullName: 'Raghav',
        updatedAt: new Date(),
      },
    });
    logger.info(
      { email: studentEmail },
      'Replaced legacy Aditya credentials with Raghav student credentials'
    );
    return;
  }

  const createdUser = await prisma.user.create({
    data: {
      uid: 'local:stu-raghav',
      email: studentEmail,
      passwordHash,
      role: 'STUDENT',
      isActive: true,
      mustChangePassword: false,
    },
  });

  await prisma.studentProfile.create({
    data: {
      userId: createdUser.id,
      fullName: 'Raghav',
      phone: '9876543210',
      college: 'National Institute of Engineering',
      degree: 'B.Tech',
      department: 'Computer Engg (CSE)',
      semester: 7,
      graduationYear: 2027,
      tenthPct: '92.40',
      twelfthPct: '90.20',
      cgpa: '8.10',
      totalBacklogs: 0,
      activeBacklogs: 0,
      targetRole: 'Software Engineer (SDE-1)',
      leetcodeSolved: 284,
      avatarUrl: '',
      avatarBg: 'indigo',
      bio: 'B.Tech Computer Engg (CSE) candidate targeting Software Engineer (SDE-1).',
      completionPct: 60,
    },
  });
  logger.info({ email: studentEmail }, 'Created Raghav student user in PostgreSQL');
}
