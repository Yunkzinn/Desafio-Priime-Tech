import { PrismaClient, UserProfile } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting seed...');

  // Create admin user
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@example.com';
  const adminPassword = process.env.ADMIN_PASSWORD || 'admin123';
  const adminName = process.env.ADMIN_NAME || 'Admin User';

  const existingAdmin = await prisma.user.findUnique({
    where: { email: adminEmail },
  });

  if (!existingAdmin) {
    const hashedPassword = await bcrypt.hash(adminPassword, 10);

    const admin = await prisma.user.create({
      data: {
        nome: adminName,
        email: adminEmail,
        passwordHash: hashedPassword,
        perfil: UserProfile.ADMIN,
      },
    });

    console.log(`✅ Admin user created: ${admin.email}`);
  } else {
    console.log(`ℹ️  Admin user already exists: ${adminEmail}`);
  }

  // Create a test user
  const testUser = await prisma.user.findUnique({
    where: { email: 'user@example.com' },
  });

  if (!testUser) {
    const hashedPassword = await bcrypt.hash('user123', 10);

    const user = await prisma.user.create({
      data: {
        nome: 'Test User',
        email: 'user@example.com',
        passwordHash: hashedPassword,
        perfil: UserProfile.USER,
      },
    });

    console.log(`✅ Test user created: ${user.email}`);
  } else {
    console.log(`ℹ️  Test user already exists: user@example.com`);
  }

  console.log('🎉 Seed completed!');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
