import type { DayHours } from "@/types/domain";

export const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"] as const;

export const DEFAULT_HOURS: DayHours[] = [
  { open: "08:00", close: "20:00", closed: false },
  ...Array.from({ length: 5 }, () => ({ open: "07:00", close: "21:00", closed: false })),
  { open: "08:00", close: "21:00", closed: false },
];

const toMinutes = (hhmm: string) => {
  const [h = 0, m = 0] = hhmm.split(":").map(Number);
  return h * 60 + m;
};

/** Current weekday (0 = Sunday) and minutes since midnight in Kenya. */
function nairobiNow(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Nairobi",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  const day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(get("weekday"));
  return { day, minutes: Number(get("hour")) * 60 + Number(get("minute")) };
}

/** Same rules as public.vendor_open_now() in SQL (handles closing after midnight). */
export function isOpenNow(hours: DayHours[], isOpen: boolean, date = new Date()): boolean {
  if (!isOpen) return false;
  const { day, minutes } = nairobiNow(date);
  const yday = hours[(day + 6) % 7];
  if (yday && !yday.closed && toMinutes(yday.close) < toMinutes(yday.open) && minutes < toMinutes(yday.close)) return true;
  const today = hours[day];
  if (!today || today.closed) return false;
  const o = toMinutes(today.open);
  const c = toMinutes(today.close);
  return c > o ? minutes >= o && minutes < c : minutes >= o;
}

export function todayIndex(date = new Date()) {
  return nairobiNow(date).day;
}

/** ISO timestamp of midnight today in Kenya (UTC+3, no daylight saving). */
export function nairobiDayStartISO(date = new Date()): string {
  const local = new Date(date.getTime() + 3 * 3600_000);
  return new Date(Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate()) - 3 * 3600_000).toISOString();
}
