import "server-only";

type NationalHoliday = { name: string; month: number; day: number };

type BrasilApiHoliday = { date: string; name: string; type: string };

async function fetchYear(year: number): Promise<NationalHoliday[]> {
  const res = await fetch(`https://brasilapi.com.br/api/feriados/v1/${year}`);
  if (!res.ok) return [];

  const data = (await res.json()) as BrasilApiHoliday[];
  return data.map((item) => {
    const [, month, day] = item.date.split("-");
    return { name: item.name, month: Number(month), day: Number(day) };
  });
}

export async function fetchNationalHolidays(): Promise<NationalHoliday[]> {
  const today = new Date();
  const [thisYear, nextYear] = await Promise.all([
    fetchYear(today.getFullYear()),
    fetchYear(today.getFullYear() + 1),
  ]);

  const byName = new Map<string, NationalHoliday>();
  for (const holiday of thisYear) {
    byName.set(holiday.name, holiday);
  }
  for (const holiday of nextYear) {
    const current = byName.get(holiday.name);
    const currentDate = current ? new Date(today.getFullYear(), current.month - 1, current.day) : null;
    if (!current || (currentDate && currentDate < today)) {
      byName.set(holiday.name, holiday);
    }
  }

  return Array.from(byName.values());
}
