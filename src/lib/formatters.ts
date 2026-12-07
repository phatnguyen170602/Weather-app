import type { TemperatureUnit } from "@/types/weather";

export function convertTemperature(
  celsius: number | null | undefined,
  unit: TemperatureUnit
): number | null {
  if (celsius === null || celsius === undefined || !Number.isFinite(celsius)) {
    return null;
  }
  return unit === "F" ? (celsius * 9) / 5 + 32 : celsius;
}

export function formatTemperature(
  celsius: number | null | undefined,
  unit: TemperatureUnit,
  withUnitSymbol = true
): string {
  const value = convertTemperature(celsius, unit);
  if (value === null) return "--";
  const rounded = Math.round(value);
  return withUnitSymbol ? `${rounded}°${unit}` : `${rounded}°`;
}

export function formatWindSpeed(kmh: number | null | undefined): string {
  if (kmh === null || kmh === undefined || !Number.isFinite(kmh)) {
    return "--";
  }
  return `${Math.round(kmh)} km/h`;
}

export function formatHumidity(humidity: number | null | undefined): string {
  if (humidity === null || humidity === undefined || !Number.isFinite(humidity)) {
    return "--";
  }
  return `${Math.round(humidity)}%`;
}

export interface UvLevelInfo {
  valueText: string;
  label: string;
  badgeClass: string;
}

export function getUvLevelInfo(uv: number | null | undefined): UvLevelInfo {
  if (uv === null || uv === undefined || !Number.isFinite(uv)) {
    return {
      valueText: "--",
      label: "Không có dữ liệu",
      badgeClass:
        "bg-slate-200/80 text-slate-700 border-slate-300 dark:bg-slate-500/20 dark:text-slate-200 dark:border-slate-400/30",
    };
  }

  const rounded = Math.round(uv * 10) / 10;
  const valueText = Number.isInteger(rounded) ? `${rounded}` : rounded.toFixed(1);

  if (uv < 3) {
    return {
      valueText,
      label: "Thấp",
      badgeClass:
        "bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-500/20 dark:text-emerald-200 dark:border-emerald-400/30",
    };
  }
  if (uv < 6) {
    return {
      valueText,
      label: "Trung bình",
      badgeClass:
        "bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-500/20 dark:text-amber-200 dark:border-amber-400/30",
    };
  }
  if (uv < 8) {
    return {
      valueText,
      label: "Cao",
      badgeClass:
        "bg-orange-100 text-orange-800 border-orange-300 dark:bg-orange-500/20 dark:text-orange-200 dark:border-orange-400/30",
    };
  }
  if (uv < 11) {
    return {
      valueText,
      label: "Rất cao",
      badgeClass:
        "bg-rose-100 text-rose-800 border-rose-300 dark:bg-rose-500/20 dark:text-rose-200 dark:border-rose-400/30",
    };
  }
  return {
    valueText,
    label: "Cực đại",
    badgeClass:
      "bg-fuchsia-100 text-fuchsia-800 border-fuchsia-300 dark:bg-fuchsia-500/20 dark:text-fuchsia-200 dark:border-fuchsia-400/30",
  };
}

/**
 * Extracts HH:mm directly from Open-Meteo local wall-clock ISO strings (e.g. "2026-12-07T14:00")
 * without shifting by the viewer's local browser timezone.
 */
export function formatLocalClockTime(isoLocal: string | null | undefined): string {
  if (!isoLocal) return "--:--";
  const match = isoLocal.match(/T(\d{2}:\d{2})/);
  return match ? match[1] : "--:--";
}

const WEEKDAY_NAMES_VI = [
  "Chủ nhật",
  "Thứ 2",
  "Thứ 3",
  "Thứ 4",
  "Thứ 5",
  "Thứ 6",
  "Thứ 7",
];

/**
 * Formats a YYYY-MM-DD local date string cleanly without UTC day-shift bugs.
 */
export function formatDailyDateLabel(
  dateStr: string,
  index: number
): { dayName: string; dateShort: string } {
  const parts = dateStr.split("-").map(Number);
  if (parts.length !== 3 || parts.some((n) => !Number.isFinite(n))) {
    return { dayName: dateStr, dateShort: "" };
  }

  const [year, month, day] = parts;
  const dateObj = new Date(Date.UTC(year, month - 1, day));
  const dayOfWeek = WEEKDAY_NAMES_VI[dateObj.getUTCDay()] ?? "";
  const dd = String(day).padStart(2, "0");
  const mm = String(month).padStart(2, "0");

  return {
    dayName: index === 0 ? "Hôm nay" : dayOfWeek,
    dateShort: `${dd}/${mm}`,
  };
}

export function formatUpdatedTimestamp(isoUtc: string | null | undefined): string {
  if (!isoUtc) return "Chưa cập nhật";
  const date = new Date(isoUtc);
  if (Number.isNaN(date.getTime())) return "Chưa cập nhật";

  return new Intl.DateTimeFormat("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    day: "2-digit",
    month: "2-digit",
  }).format(date);
}

export function formatRelativeAge(isoUtc: string | null | undefined, nowMs: number): string {
  if (!isoUtc || nowMs <= 0) return "";
  const timeMs = new Date(isoUtc).getTime();
  if (Number.isNaN(timeMs)) return "";

  const diffSeconds = Math.max(0, Math.floor((nowMs - timeMs) / 1000));
  if (diffSeconds < 30) return "Vừa xong";
  if (diffSeconds < 60) return `${diffSeconds} giây trước`;
  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) return `${diffMinutes} phút trước`;
  const diffHours = Math.floor(diffMinutes / 60);
  return `${diffHours} giờ trước`;
}
