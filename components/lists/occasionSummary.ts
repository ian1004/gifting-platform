import {
  APPROXIMATE_OCCASIONS,
  CALENDAR_OCCASION_LABELS,
  countdownText,
  daysBetween,
  formatCalendarDate,
  nextCalendarOccasion,
  type CalendarDate,
} from "@/lib/occasions";
import type { CalendarOccasion } from "@/lib/types";

export type OccasionSummary = {
  label: string;
  /** e.g. "Fri 25 Dec", or null if the date isn't known yet (beyond our date table). */
  dateText: string | null;
  /** e.g. "In 19 days", or null if the date isn't known yet. */
  countdown: string | null;
  daysUntil: number | null;
  approximate: boolean;
};

/** Everything a screen needs to describe a list's occasion. */
export function summariseOccasion(occasion: CalendarOccasion, today: CalendarDate): OccasionSummary {
  const date = nextCalendarOccasion(occasion, today);
  const daysUntil = date ? daysBetween(today, date) : null;
  return {
    label: CALENDAR_OCCASION_LABELS[occasion],
    dateText: date ? formatCalendarDate(date) : null,
    countdown: daysUntil === null ? null : countdownText(daysUntil),
    daysUntil,
    approximate: APPROXIMATE_OCCASIONS.includes(occasion),
  };
}
