import { differenceInCalendarDays, startOfDay } from "date-fns";

export function nextOccurrence(month: number, day: number, from: Date = new Date()): Date {
  const today = startOfDay(from);
  const year = today.getFullYear();
  let date = new Date(year, month - 1, day);
  if (date < today) {
    date = new Date(year + 1, month - 1, day);
  }
  return date;
}

export function daysUntil(month: number, day: number, from: Date = new Date()): number {
  return differenceInCalendarDays(nextOccurrence(month, day, from), startOfDay(from));
}
