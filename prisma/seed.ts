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
      name: "Move-In Cleaning",
      slug: "move-in-cleaning",
      description: "Thorough preparation and sanitization of a new property before occupancy.",
      benefits: ["Move-in ready hygiene", "Inside cabinets & appliances", "Spotless floors"],
      inclusions: ["Empty cabinets & drawers", "Oven & refrigerator interiors", "Windows & bathrooms"],
      base_price: 280.0,
      pricing_type: "starting_price",
      is_active: true,
    },
    {
      name: "Move-Out Cleaning",
      slug: "move-out-cleaning",
      description: "Detailed end-of-tenancy cleaning before handover or moving out.",
      benefits: ["Handover ready", "Deposit protection focus", "Deep bathroom & kitchen scrub"],
      inclusions: ["Empty cabinets & closets", "Baseboards & door frames", "Appliance & grout detailing"],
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
    {
      name: "Recurring Cleaning",
      slug: "recurring-cleaning",
      description: "Weekly, biweekly, or customized scheduled cleaning to keep your space consistently spotless.",
      benefits: ["Consistent cleaning crew", "Priority scheduling", "Recurring frequency savings"],
      inclusions: ["Living areas & bedrooms", "Kitchen & bathroom sanitization", "Dusting, vacuuming & mopping"],
      base_price: 110.0,
      pricing_type: "starting_price",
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
