import type { WeatherConditionGroup } from "@/types/weather";

export interface WeatherCodeInfo {
  label: string;
  group: WeatherConditionGroup;
}

export interface WeatherTheme {
  /** Subtle full-page gradient background keeping high contrast with white/slate-100 text. */
  pageGradient: string;
  /** Soft radial glow accent behind header/hero card. */
  ambientGlow: string;
  /** Accent highlight color for active elements and badges. */
  accentBadge: string;
}

const WMO_LABELS: Record<number, { day: string; night?: string; group: WeatherConditionGroup; nightGroup?: WeatherConditionGroup }> = {
  0: { day: "Trời quang đãng", night: "Trời quang", group: "clear-day", nightGroup: "clear-night" },
  1: { day: "Chủ yếu quang mây", group: "partly-cloudy" },
  2: { day: "Có mây rải rác", group: "partly-cloudy" },
  3: { day: "Nhiều mây", group: "cloudy" },
  45: { day: "Có sương mù", group: "fog" },
  48: { day: "Sương mù đọng băng", group: "fog" },
  51: { day: "Mưa phùn nhẹ", group: "drizzle" },
  53: { day: "Mưa phùn vừa", group: "drizzle" },
  55: { day: "Mưa phùn dày", group: "drizzle" },
  56: { day: "Mưa phùn lạnh nhẹ", group: "drizzle" },
  57: { day: "Mưa phùn lạnh dày", group: "drizzle" },
  61: { day: "Mưa nhẹ", group: "rain" },
  63: { day: "Mưa vừa", group: "rain" },
  65: { day: "Mưa to", group: "rain" },
  66: { day: "Mưa lạnh nhẹ", group: "rain" },
  67: { day: "Mưa lạnh to", group: "rain" },
  71: { day: "Tuyết rơi nhẹ", group: "snow" },
  73: { day: "Tuyết rơi vừa", group: "snow" },
  75: { day: "Tuyết rơi dày", group: "snow" },
  77: { day: "Hạt tuyết", group: "snow" },
  80: { day: "Mưa rào nhẹ", group: "rain" },
  81: { day: "Mưa rào vừa", group: "rain" },
  82: { day: "Mưa rào rất to", group: "rain" },
  85: { day: "Mưa tuyết nhẹ", group: "snow" },
  86: { day: "Mưa tuyết dày", group: "snow" },
  95: { day: "Dông bão", group: "thunderstorm" },
  96: { day: "Dông kèm mưa đá nhẹ", group: "thunderstorm" },
  99: { day: "Dông kèm mưa đá lớn", group: "thunderstorm" },
};

const CONDITION_THEMES: Record<WeatherConditionGroup, WeatherTheme> = {
  "clear-day": {
    pageGradient:
      "from-sky-100 via-blue-50 to-amber-50 dark:from-sky-950 dark:via-blue-950 dark:to-slate-950",
    ambientGlow: "bg-amber-300/35 dark:bg-amber-400/20",
    accentBadge:
      "bg-sky-100 text-sky-800 border-sky-300/70 dark:bg-sky-400/15 dark:text-sky-200 dark:border-sky-300/30",
  },
  "clear-night": {
    pageGradient:
      "from-indigo-100 via-slate-100 to-sky-50 dark:from-slate-950 dark:via-indigo-950 dark:to-zinc-950",
    ambientGlow: "bg-indigo-300/30 dark:bg-indigo-400/20",
    accentBadge:
      "bg-indigo-100 text-indigo-800 border-indigo-300/70 dark:bg-indigo-400/15 dark:text-indigo-200 dark:border-indigo-300/30",
  },
  "partly-cloudy": {
    pageGradient:
      "from-sky-100 via-slate-100 to-blue-50 dark:from-slate-900 dark:via-sky-950 dark:to-slate-950",
    ambientGlow: "bg-sky-300/30 dark:bg-sky-400/15",
    accentBadge:
      "bg-sky-100 text-sky-800 border-sky-300/70 dark:bg-sky-400/15 dark:text-sky-200 dark:border-sky-300/30",
  },
  cloudy: {
    pageGradient:
      "from-slate-200 via-slate-100 to-zinc-100 dark:from-slate-900 dark:via-slate-800 dark:to-zinc-950",
    ambientGlow: "bg-slate-300/40 dark:bg-slate-400/15",
    accentBadge:
      "bg-slate-200/80 text-slate-800 border-slate-300 dark:bg-slate-400/20 dark:text-slate-200 dark:border-slate-300/30",
  },
  fog: {
    pageGradient:
      "from-zinc-200 via-slate-100 to-neutral-100 dark:from-zinc-900 dark:via-slate-800 dark:to-neutral-950",
    ambientGlow: "bg-zinc-300/35 dark:bg-zinc-300/10",
    accentBadge:
      "bg-zinc-200/80 text-zinc-800 border-zinc-300 dark:bg-zinc-400/20 dark:text-zinc-200 dark:border-zinc-300/30",
  },
  drizzle: {
    pageGradient:
      "from-cyan-100 via-sky-50 to-slate-100 dark:from-slate-950 dark:via-cyan-950 dark:to-slate-950",
    ambientGlow: "bg-cyan-300/30 dark:bg-cyan-400/15",
    accentBadge:
      "bg-cyan-100 text-cyan-800 border-cyan-300/70 dark:bg-cyan-400/15 dark:text-cyan-200 dark:border-cyan-300/30",
  },
  rain: {
    pageGradient:
      "from-blue-100 via-slate-100 to-indigo-100 dark:from-slate-950 dark:via-blue-950 dark:to-zinc-950",
    ambientGlow: "bg-blue-400/25 dark:bg-blue-500/20",
    accentBadge:
      "bg-blue-100 text-blue-800 border-blue-300/70 dark:bg-blue-400/20 dark:text-blue-200 dark:border-blue-300/30",
  },
  snow: {
    pageGradient:
      "from-sky-100 via-indigo-50 to-white dark:from-slate-900 dark:via-sky-950 dark:to-indigo-950",
    ambientGlow: "bg-sky-300/35 dark:bg-sky-200/20",
    accentBadge:
      "bg-sky-100 text-sky-900 border-sky-300 dark:bg-sky-300/15 dark:text-sky-100 dark:border-sky-200/30",
  },
  thunderstorm: {
    pageGradient:
      "from-purple-100 via-slate-200 to-indigo-100 dark:from-zinc-950 dark:via-purple-950 dark:to-slate-950",
    ambientGlow: "bg-violet-400/25 dark:bg-violet-500/20",
    accentBadge:
      "bg-violet-100 text-violet-800 border-violet-300/70 dark:bg-violet-400/20 dark:text-violet-200 dark:border-violet-300/30",
  },
};

export function getWeatherCodeInfo(
  weatherCode: number | null | undefined,
  isDay = true
): WeatherCodeInfo {
  if (weatherCode === null || weatherCode === undefined || !Number.isFinite(weatherCode)) {
    return {
      label: "Không rõ trạng thái",
      group: isDay ? "partly-cloudy" : "clear-night",
    };
  }

  const entry = WMO_LABELS[weatherCode];
  if (!entry) {
    return {
      label: "Thời tiết biến đổi",
      group: isDay ? "partly-cloudy" : "clear-night",
    };
  }

  return {
    label: !isDay && entry.night ? entry.night : entry.day,
    group: !isDay && entry.nightGroup ? entry.nightGroup : entry.group,
  };
}

export function getWeatherTheme(
  weatherCode: number | null | undefined,
  isDay = true
): WeatherTheme {
  const { group } = getWeatherCodeInfo(weatherCode, isDay);
  return CONDITION_THEMES[group];
}
