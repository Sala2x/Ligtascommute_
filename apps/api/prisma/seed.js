import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding default admin...");
  const hashed = await bcrypt.hash("admin123", 10);

  // idempotent: re-run safe
  const admin = await prisma.user.upsert({
    where: { email: "admin@ligtascommute.com" },
    update: {},
    create: {
      role: "ADMIN",
      fullName: "System Admin",
      email: "admin@ligtascommute.com",
      phone: "09123456789",
      address: "Cebu City",
      password: hashed,
      admin: { create: {} },
    },
    include: { admin: true },
  });

  console.log("✅ Admin seeded:", admin.email);
  console.log("   Password: admin123");
}

main()
  .catch((e) => {
    console.error("❌ Seeding failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
