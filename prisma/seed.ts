import { PrismaClient } from "../generated/prisma";

const prisma = new PrismaClient();

const firstNames = [
  "James", "Mary", "Robert", "Patricia", "John", "Jennifer", "Michael", "Linda",
  "David", "Elizabeth", "William", "Barbara", "Richard", "Susan", "Joseph", "Jessica",
  "Thomas", "Sarah", "Christopher", "Karen", "Charles", "Lisa", "Daniel", "Nancy",
  "Matthew", "Betty", "Anthony", "Margaret", "Mark", "Sandra"
];

const lastNames = [
  "Smith", "Johnson", "Williams", "Brown", "Jones", "Garcia", "Miller", "Davis",
  "Rodriguez", "Martinez", "Hernandez", "Lopez", "Gonzalez", "Wilson", "Anderson",
  "Thomas", "Taylor", "Moore", "Jackson", "Martin", "Lee", "Perez", "Thompson",
  "White", "Harris", "Sanchez", "Clark", "Ramirez", "Lewis", "Robinson"
];

function randomDate(startYear: number, endYear: number): Date {
  const start = new Date(startYear, 0, 1);
  const end = new Date(endYear, 11, 31);
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
}

function formatPhone(): string {
  const formats = [
    () => `(${rand(100, 999)}) ${rand(100, 999)}-${rand(1000, 9999)}`,
    () => `${rand(100, 999)}-${rand(100, 999)}-${rand(1000, 9999)}`,
    () => `+1 ${rand(100, 999)} ${rand(100, 999)} ${rand(1000, 9999)}`,
  ];
  return formats[Math.floor(Math.random() * formats.length)]!();
}

function rand(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

async function main() {
  console.log("Seeding database...");

  // Clear existing data
  await prisma.person.deleteMany();

  const people: {
    firstName: string;
    lastName: string;
    email: string | null;
    phone: string | null;
    birthDate: Date | null;
  }[] = [];

  // Generate 75 unique person records
  const usedCombinations = new Set<string>();

  while (people.length < 75) {
    const firstName = firstNames[Math.floor(Math.random() * firstNames.length)]!;
    const lastName = lastNames[Math.floor(Math.random() * lastNames.length)]!;
    const key = `${firstName}-${lastName}`;

    if (usedCombinations.has(key)) continue;
    usedCombinations.add(key);

    // ~80% have email
    const hasEmail = Math.random() < 0.8;
    const email = hasEmail
      ? `${firstName.toLowerCase()}.${lastName.toLowerCase()}@example.com`
      : null;

    // ~60% have phone
    const hasPhone = Math.random() < 0.6;
    const phone = hasPhone ? formatPhone() : null;

    // ~90% have birth date
    const hasBirthDate = Math.random() < 0.9;
    const birthDate = hasBirthDate ? randomDate(1960, 2005) : null;

    people.push({
      firstName,
      lastName,
      email,
      phone,
      birthDate,
    });
  }

  // Insert all records
  const result = await prisma.person.createMany({
    data: people,
  });

  console.log(`Created ${result.count} person records`);
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
