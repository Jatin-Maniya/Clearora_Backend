import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database with default services...");

  const services = [
    {
      name: "Regular Cleaning",
      slug: "regular-cleaning",
      description: "Standard cleaning service to keep your space fresh and tidy.",
      benefits: ["Dusting", "Vacuuming", "Mopping", "Bathroom cleaning"],
      inclusions: ["All living areas", "Kitchen counters", "Bathrooms"],
      base_price: 120.0,
      pricing_type: "starting_price",
      is_active: true,
    },
    {
      name: "Deep Cleaning",
      slug: "deep-cleaning",
      description: "A thorough top-to-bottom clean for spring cleaning or special occasions.",
      benefits: ["Inside cabinets", "Baseboards", "Deep scrubbing"],
      inclusions: ["All Regular inclusions", "Inside appliances", "Windowsills"],
      base_price: 250.0,
      pricing_type: "starting_price",
      is_active: true,
    },
    {
      name: "Move-In / Move-Out",
      slug: "move-in-move-out",
      description: "Detailed cleaning for empty homes to ensure it's move-in ready.",
      benefits: ["Spotless presentation", "Appliance deep clean"],
      inclusions: ["Empty spaces only", "Inside all cabinets and appliances"],
      base_price: 300.0,
      pricing_type: "quote_required",
      is_active: true,
    },
    {
      name: "Commercial Cleaning",
      slug: "commercial-cleaning",
      description: "Professional cleaning for offices and commercial spaces.",
      benefits: ["Professional environment", "Custom schedules"],
      inclusions: ["Desks", "Break rooms", "Restrooms", "Trash removal"],
      base_price: 200.0,
      pricing_type: "custom",
      is_active: true,
    },
  ];

  for (const service of services) {
    await prisma.service.upsert({
      where: { slug: service.slug },
      update: service,
      create: service,
    });
  }

  console.log("Seeding admin user...");
  const adminEmail = "admin@clearora.com";
  const adminPassword = "securepassword123";
  const password_hash = await bcrypt.hash(adminPassword, 10);

  await prisma.adminUser.upsert({
    where: { email: adminEmail },
    update: { password_hash }, // Updates password if it already exists
    create: {
      name: "Super Admin",
      email: adminEmail,
      password_hash: password_hash,
      role: "Admin"
    }
  });

  console.log("Database seeded successfully. Admin user: admin@clearora.com / securepassword123");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
