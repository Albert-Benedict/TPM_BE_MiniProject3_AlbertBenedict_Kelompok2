const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  const categories = ['Kas Acara', 'Konsumsi', 'Perlengkapan', 'Transportasi'];

  for (const name of categories) {
    await prisma.category.upsert({
      where: { name },
      update: {},
      create: { name },
    });
  }

  const hashedPassword = await bcrypt.hash('Password123!', 10);

  const demoUser = await prisma.user.upsert({
    where: { email: 'demo@splitbill.local' },
    update: {},
    create: {
      name: 'Demo User',
      email: 'demo@splitbill.local',
      password: hashedPassword,
    },
  });

  const konsumsi = await prisma.category.findUnique({ where: { name: 'Konsumsi' } });

  await prisma.item.upsert({
    where: { code: 'KAS-001' },
    update: {},
    create: {
      code: 'KAS-001',
      name: 'Snack Rapat Panitia',
      amount: 150000,
      picEmail: 'demo@splitbill.local',
      notes: 'Data awal seed',
      categoryId: konsumsi.id,
      userId: demoUser.id,
    },
  });
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });