// Formats a calendar date (a day with no time, like a requested project date).
//
// new Date("2026-12-05") is read as midnight UTC, which is still Dec 4 in
// Florida, so toLocaleDateString() would show the day before. Building the
// Date from its year/month/day parts makes it midnight *local* time instead.
// Spring Boot (Jackson) sends a Java LocalDate as "2026-12-05". The regex
// also accepts a full timestamp like "2026-12-05T00:00:00Z" and uses only
// its date part.
export function formatDateOnly(value: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  if (!match) return value;

  const [, year, month, day] = match;
  return new Date(
    Number(year),
    Number(month) - 1, // JS months are 0-based
    Number(day),
  ).toLocaleDateString();
}

// Formats when an update was published, like "December 5, 2026".
//
// The public pages render on Vercel's servers, which run in UTC, so a post
// published at 9 PM in Florida would show the next day's date. Pinning the
// time zone to Florida keeps the date the owner saw when he hit Publish.
export function formatPostDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    timeZone: "America/New_York",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}
