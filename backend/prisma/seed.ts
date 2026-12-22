import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client.js";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL is required");

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString }),
});

// Illustrative prototype data. Prices are in INR and per the priceUnit.
const activities = [
  {
    name: "Scuba Diving at Grande Island",
    category: "ADVENTURE",
    location: "Grande Island, Goa",
    description: "Boat ride, equipment and guided dive at Grande Island.",
    price: 3500,
    priceUnit: "PER_PERSON",
  },
  {
    name: "White Water Rafting on the Mhadei",
    category: "ADVENTURE",
    location: "Valpoi, Goa",
    description: "Half-day rafting trip on the Mhadei river.",
    price: 1200,
    priceUnit: "PER_PERSON",
  },
  {
    name: "Parasailing at Calangute Beach",
    category: "ADVENTURE",
    location: "Calangute, Goa",
    description: "Tandem parasail over the Arabian Sea.",
    price: 900,
    priceUnit: "PER_PERSON",
  },
  {
    name: "Sunset Cruise on the Mandovi",
    category: "SIGHTSEEING",
    location: "Panaji, Goa",
    description: "Evening river cruise with views of Panaji.",
    price: 800,
    priceUnit: "PER_PERSON",
  },
  {
    name: "Dudhsagar Waterfall Day Trip",
    category: "SIGHTSEEING",
    location: "Dudhsagar, Goa",
    description: "Full-day jeep trip to Dudhsagar falls.",
    price: 1600,
    priceUnit: "PER_PERSON",
  },
  {
    name: "Old Goa Heritage Walk",
    category: "CULTURAL",
    location: "Old Goa",
    description:
      "Guided walk through the Basilica of Bom Jesus and Se Cathedral.",
    price: 600,
    priceUnit: "PER_PERSON",
  },
  {
    name: "Goan Cooking Class",
    category: "FOOD",
    location: "Panaji, Goa",
    description: "Hands-on lesson in xacuti and bebinca.",
    price: 1500,
    priceUnit: "PER_PERSON",
  },
  {
    name: "Shack Food Crawl",
    category: "FOOD",
    location: "Anjuna, Goa",
    description: "Evening tasting trail across four beach shacks.",
    price: 1000,
    priceUnit: "PER_PERSON",
  },
] as const;

async function main() {
  for (const a of activities) {
    const existing = await prisma.activity.findFirst({
      where: { name: a.name },
    });
    if (existing) {
      await prisma.activity.update({
        where: { id: existing.id },
        data: { ...a },
      });
    } else {
      await prisma.activity.create({ data: { ...a } });
    }
  }
  console.log(`Seeded ${activities.length} activities`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
