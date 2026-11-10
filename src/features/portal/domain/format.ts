export function formatCurrency(value: number, currency = "AUD") {
  return new Intl.NumberFormat("en-AU", { style: "currency", currency }).format(value);
}

export function formatDate(value: string) {
  const date = new Date(value.includes("T") ? value : `${value}T12:00:00+11:00`);
  return new Intl.DateTimeFormat("en-AU", { day: "numeric", month: "long", year: "numeric", timeZone: "Australia/Sydney" }).format(date);
}

export function daysUntil(value: string) {
  return Math.max(0, Math.ceil((new Date(`${value}T00:00:00+11:00`).getTime() - Date.now()) / 86_400_000));
}

export function humanizeStatus(value: string) {
  return value.replaceAll("_", " ").replace(/^./, (letter) => letter.toUpperCase());
}
