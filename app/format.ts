/**
 * UTC time formatting utilities for the dashboard.
 * All functions use timeZone: 'UTC' and locale: 'en-GB'.
 */

function formatWithUTC(
  date: Date,
  options: Intl.DateTimeFormatOptions,
): string {
  return date.toLocaleString("en-GB", { ...options, timeZone: "UTC" });
}

/**
 * Format ISO string to HH:mm UTC
 * @param isoString ISO 8601 datetime string
 * @returns "02:28"
 */
export function formatClock(isoString: string): string {
  const date = new Date(isoString);
  return formatWithUTC(date, {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

/**
 * Format ISO string to HH:mm:ss UTC
 * @param isoString ISO 8601 datetime string
 * @returns "02:28:00"
 */
export function formatClockSeconds(isoString: string): string {
  const date = new Date(isoString);
  return formatWithUTC(date, {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });
}

/**
 * Format epoch milliseconds to HH:mm:ss UTC
 * @param ms Epoch milliseconds
 * @returns "02:28:00"
 */
export function formatEpochSeconds(ms: number): string {
  const date = new Date(ms);
  return formatWithUTC(date, {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });
}

/**
 * Format ISO date to "D MMM YYYY" UTC
 * @param isoString ISO 8601 datetime string
 * @returns "26 Nov 2026"
 */
export function formatDate(isoString: string): string {
  const date = new Date(isoString);
  return formatWithUTC(date, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/**
 * Format time range: "HH:mm – HH:mm UTC"
 * @param isoStart ISO 8601 start datetime
 * @param isoEnd ISO 8601 end datetime
 * @returns "02:28 – 02:33 UTC"
 */
export function formatRange(isoStart: string, isoEnd: string): string {
  const start = formatClock(isoStart);
  const end = formatClock(isoEnd);
  return `${start} – ${end} UTC`;
}

/**
 * Convert straight quotes to curly quotes
 * @param text Text with straight quotes
 * @returns Text with curly quotes
 */
export function convertQuotes(text: string): string {
  // Replace " followed by letter/space with opening quote
  // Replace letter/number/period followed by " with closing quote
  let result = text;
  result = result.replace(/"([a-zA-Z\s])/g, "\u201C$1"); // Opening quote before letter or space
  result = result.replace(/([a-zA-Z0-9.])"([^a-zA-Z]|$)/g, "$1\u201D$2"); // Closing quote after word/number
  return result;
}
