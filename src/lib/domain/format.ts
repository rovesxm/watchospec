/**
 * Indian market formatting helpers: INR (en-IN) digit grouping, IST dates, and safe fallbacks.
 */

const inrFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export function formatINR(amount: number | null | undefined): string {
  if (amount === null || amount === undefined || Number.isNaN(amount)) {
    return "Not available";
  }
  return inrFormatter.format(Math.round(amount));
}

export function formatIndianDate(
  dateInput: string | Date | null | undefined
): string {
  if (!dateInput) return "Not available";
  const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  if (Number.isNaN(date.getTime())) return "Not available";

  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).format(date);
}

export function formatISTTimestamp(
  dateInput: string | Date | null | undefined
): string {
  if (!dateInput) return "Not available";
  const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  if (Number.isNaN(date.getTime())) return "Not available";

  return `${new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
    timeZone: "Asia/Kolkata",
  }).format(date)} IST`;
}

export function formatSpecValue(
  value: string | number | null | undefined,
  suffix = ""
): string {
  if (value === null || value === undefined || value === "") {
    return "Not available";
  }
  return `${value}${suffix}`;
}
