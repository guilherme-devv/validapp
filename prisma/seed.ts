import { PrismaClient, UserRole } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Iniciando seed...");

  const admin = await prisma.user.upsert({
    where: { email: "admin@validapp.com" },
    update: {},
    create: {
      clerkId: "seed_admin_001",
      email: "admin@validapp.com",
      name: "Admin ValidApp",
      role: UserRole.ADMIN,
      isVerified: true,
    },
  });
  console.log(`Admin criado: ${admin.email}`);

  const developer = await prisma.user.upsert({
    where: { email: "dev@exemplo.com" },
    update: {},
    create: {
      clerkId: "seed_dev_001",
      email: "dev@exemplo.com",
      name: "Desenvolvedor Teste",
      role: UserRole.DEVELOPER,
      isVerified: true,
    },
  });
  console.log(`Desenvolvedor criado: ${developer.email}`);

  const tester = await prisma.user.upsert({
    where: { email: "tester@exemplo.com" },
    update: {},
    create: {
      clerkId: "seed_tester_001",
      email: "tester@exemplo.com",
      name: "Testador Teste",
      role: UserRole.TESTER,
      isVerified: true,
      reputation: 5.0,
    },
  });
  console.log(`Testador criado: ${tester.email}`);

  console.log("Seed concluído!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
