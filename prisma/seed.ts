import "dotenv/config";
import argon2 from "argon2";
import { prisma } from "../src/config/prisma.js";

async function main() {
  const users = [
    {
      email: "alice@example.com",
      username: "alice",
      first_name: "Alice",
      last_name: "Johnson",
      bio: "Product manager who loves planning events.",
      pronoun: "she/her",
      password: "Password@123",
    },
    {
      email: "bob@example.com",
      username: "bob",
      first_name: "Bob",
      last_name: "Smith",
      bio: "Engineer, coffee enthusiast.",
      pronoun: "he/him",
      password: "Password@123",
    },
  ];

  for (const user of users) {
    const { password, ...rest } = user;
    const password_hash = await argon2.hash(password);

    const createdUser = await prisma.users.upsert({
      where: { email: user.email },
      update: {},
      create: {
        ...rest,
        password_hash,
        isEmailVerified: true,
      },
    });

    await prisma.events.createMany({
      data: [
        {
          title: `${createdUser.first_name}'s Team Standup`,
          description: "Daily sync with the team.",
          start_time: new Date("2026-07-21T09:00:00Z"),
          end_time: new Date("2026-07-21T09:30:00Z"),
          all_day: false,
          location: "Google Meet",
          event_type: "MEETING",
          user_id: createdUser.id,
        },
        {
          title: `${createdUser.first_name}'s Birthday`,
          description: "Don't forget to celebrate!",
          start_time: new Date("2026-08-15T00:00:00Z"),
          end_time: new Date("2026-08-15T23:59:59Z"),
          all_day: true,
          location: null,
          event_type: "BIRTHDAY",
          user_id: createdUser.id,
        },
      ],
    });

    console.log(`Seeded user "${createdUser.username}" with events.`);
  }
}

main()
  .catch((error) => {
    console.error("Seeding failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
