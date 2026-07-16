import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const categories = [
    { name: "Garbage", slug: "garbage", icon: "trash-2", color: "#2563EB" },
    { name: "Theft", slug: "theft", icon: "shield-alert", color: "#DC2626" },
    { name: "Accident", slug: "accident", icon: "car-front", color: "#F59E0B" },
    { name: "Fire", slug: "fire", icon: "flame", color: "#DC2626" },
    { name: "Traffic Violation", slug: "traffic", icon: "traffic-cone", color: "#F59E0B" },
    { name: "Road Damage", slug: "road-damage", icon: "construction", color: "#F59E0B" },
    { name: "Water Leakage", slug: "water", icon: "droplets", color: "#2563EB" },
    { name: "Illegal Parking", slug: "parking", icon: "parking-square", color: "#0F172A" },
  ];

  for (const c of categories) {
    await prisma.category.upsert({
      where: { slug: c.slug },
      update: { name: c.name, icon: c.icon, color: c.color },
      create: c,
    });
  }

  const adminEmail = process.env.SEED_ADMIN_EMAIL ?? "admin@civicwatch.local";
  const adminPassword = process.env.SEED_ADMIN_PASSWORD ?? "admin1234";
  const passwordHash = await bcrypt.hash(adminPassword, 10);

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: { passwordHash, role: "ADMIN", active: true },
    create: { email: adminEmail, passwordHash, role: "ADMIN" },
  });
}

main()
  .finally(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    await prisma.$disconnect();
    throw e;
  });
