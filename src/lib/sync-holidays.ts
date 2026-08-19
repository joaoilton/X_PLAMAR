import "server-only";

import { fetchNationalHolidays } from "@/lib/national-holidays";
import { prisma } from "@/lib/prisma";

export async function syncNationalHolidays() {
  const nationalHolidays = await fetchNationalHolidays();
  let created = 0;
  let updated = 0;

  for (const holiday of nationalHolidays) {
    const existing = await prisma.holiday.findFirst({
      where: { name: { equals: holiday.name, mode: "insensitive" } },
    });

    if (existing) {
      await prisma.holiday.update({
        where: { id: existing.id },
        data: { month: holiday.month, day: holiday.day, source: "AUTO" },
      });
      updated += 1;
    } else {
      await prisma.holiday.create({
        data: {
          name: holiday.name,
          month: holiday.month,
          day: holiday.day,
          source: "AUTO",
          suggestedAction: "Feriado nacional — gere um plano de campanha com IA.",
        },
      });
      created += 1;
    }
  }

  return { created, updated, total: nationalHolidays.length };
}
