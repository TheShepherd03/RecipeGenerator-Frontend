const DAY_MS = 24 * 60 * 60 * 1000;

/** Days since the Unix epoch in local time: changes once a day at midnight. */
export function dayNumber(date: Date): number {
  return Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / DAY_MS);
}

/** Picks one item for the day, cycling through the list over time. */
export function pickOfTheDay<T>(items: readonly T[], date: Date): T | undefined {
  return items.length > 0 ? items[dayNumber(date) % items.length] : undefined;
}

/** Picks `count` consecutive items (wrapping around) for the day. */
export function pickSliceOfTheDay<T>(items: readonly T[], date: Date, count: number): T[] {
  if (items.length <= count) {
    return [...items];
  }
  const start = (dayNumber(date) * count) % items.length;
  return Array.from({ length: count }, (_, i) => items[(start + i) % items.length]);
}
