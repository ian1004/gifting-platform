/*
  Small date helpers for DayMonth values ({ day, month, year? }).
  More date maths (next occurrence, days until) arrives in step 7.
*/
import type { DayMonth } from "./types";

export const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

export function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

/**
 * How many days a month has (month is 1–12).
 * With no year, February counts as 29 days, so a 29 February birthday is allowed.
 */
export function daysInMonth(month: number, year?: number): number {
  if (month === 2) return year === undefined || isLeapYear(year) ? 29 : 28;
  return [4, 6, 9, 11].includes(month) ? 30 : 31;
}

/** "12 December", or "12 December 1996" when withYear is true and a year is known. */
export function formatDayMonth(date: DayMonth, { withYear = false } = {}): string {
  const text = `${date.day} ${MONTH_NAMES[date.month - 1]}`;
  return withYear && date.year !== undefined ? `${text} ${date.year}` : text;
}
