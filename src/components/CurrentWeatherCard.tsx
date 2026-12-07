"use client";

import { WeatherIcon } from "@/components/WeatherIcon";
import {
  formatHumidity,
  formatLocalClockTime,
  formatTemperature,
  formatWindSpeed,
  getUvLevelInfo,
} from "@/lib/formatters";
import { getWeatherCodeInfo, getWeatherTheme } from "@/lib/weather-codes";
import type { LocationSuggestion, TemperatureUnit, WeatherData } from "@/types/weather";

interface CurrentWeatherCardProps {
  weather: WeatherData;
  unit: TemperatureUnit;
  isFavorite: boolean;
  onToggleFavorite: (location: LocationSuggestion) => void;
}

export function CurrentWeatherCard({
  weather,
  unit,
  isFavorite,
  onToggleFavorite,
}: CurrentWeatherCardProps) {
  const { location, current, daily } = weather;
  const condition = getWeatherCodeInfo(current.weatherCode, current.isDay);
  const theme = getWeatherTheme(current.weatherCode, current.isDay);
  const uvInfo = getUvLevelInfo(current.uvIndex);
  const today = daily[0];

  const subtitleParts = [location.admin1, location.country].filter(Boolean);
  const observedClock = formatLocalClockTime(current.observedAt);

  return (
    <section
      aria-labelledby="current-weather-heading"
      className="relative overflow-hidden rounded-3xl border border-slate-200/80 bg-white/75 p-6 sm:p-8 shadow-lg shadow-slate-900/5 backdrop-blur-xl dark:border-white/15 dark:bg-slate-900/55 dark:shadow-xl"
    >
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full blur-3xl ${theme.ambientGlow}`}
      />

      <div className="relative flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1
                id="current-weather-heading"
                className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl"
              >
                {location.name}
              </h1>
              <button
                type="button"
                onClick={() => onToggleFavorite(location)}
                aria-pressed={isFavorite}
                aria-label={
                  isFavorite
                    ? `Bỏ ${location.name} khỏi địa điểm yêu thích`
                    : `Lưu ${location.name} vào địa điểm yêu thích`
                }
                className={`rounded-full p-2 text-lg transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 ${
                  isFavorite
                    ? "text-amber-500 dark:text-amber-400 drop-shadow-[0_0_8px_rgba(245,158,11,0.6)] hover:bg-amber-50 dark:hover:bg-amber-900/20"
                    : "text-slate-400 dark:text-slate-500 hover:bg-slate-100 dark:hover:bg-white/10"
                }`}
              >
                <span aria-hidden="true">{isFavorite ? "★" : "☆"}</span>
              </button>
              <span
                className={`inline-flex items-center rounded-full border px-3 py-0.5 text-xs font-medium ${theme.accentBadge}`}
              >
                {condition.label}
              </span>
            </div>

            <p className="text-sm text-slate-600 dark:text-slate-300">
              {subtitleParts.length > 0 ? `${subtitleParts.join(", ")} • ` : ""}
              Giờ địa phương: {observedClock}
              {weather.timezoneAbbreviation
                ? ` (${weather.timezoneAbbreviation})`
                : ""}
            </p>
          </div>

          <div className="flex items-center gap-4 sm:gap-6">
            <WeatherIcon
              weatherCode={current.weatherCode}
              isDay={current.isDay}
              className="h-20 w-20 shrink-0 sm:h-24 sm:w-24"
            />
            <div>
              <p className="text-5xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-7xl">
                {formatTemperature(current.temperatureC, unit)}
              </p>
              <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-700 dark:text-slate-200">
                {today && (
                  <span>
                    Cao: {formatTemperature(today.tempMaxC, unit)} • Thấp:{" "}
                    {formatTemperature(today.tempMinC, unit)}
                  </span>
                )}
                {today?.sunrise && today?.sunset && (
                  <span className="text-slate-600 dark:text-slate-300">
                    Bình minh {formatLocalClockTime(today.sunrise)} • Hoàng hôn{" "}
                    {formatLocalClockTime(today.sunset)}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:w-[46%] lg:grid-cols-2">
          <div className="rounded-2xl border border-slate-200/80 bg-white/70 p-4 dark:border-white/10 dark:bg-white/10">
            <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-300">
              Cảm giác như
            </p>
            <p className="mt-2 text-2xl font-semibold text-slate-900 dark:text-white">
              {formatTemperature(current.apparentTemperatureC, unit)}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white/70 p-4 dark:border-white/10 dark:bg-white/10">
            <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-300">
              Độ ẩm
            </p>
            <p className="mt-2 text-2xl font-semibold text-slate-900 dark:text-white">
              {formatHumidity(current.humidity)}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white/70 p-4 dark:border-white/10 dark:bg-white/10">
            <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-300">
              Tốc độ gió
            </p>
            <p className="mt-2 text-2xl font-semibold text-slate-900 dark:text-white">
              {formatWindSpeed(current.windSpeedKmh)}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white/70 p-4 dark:border-white/10 dark:bg-white/10">
            <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-300">
              Chỉ số UV
            </p>
            <div className="mt-2 flex flex-wrap items-baseline gap-2">
              <span className="text-2xl font-semibold text-slate-900 dark:text-white">
                {uvInfo.valueText}
              </span>
              <span
                className={`rounded-full border px-2 py-0.5 text-[11px] font-medium ${uvInfo.badgeClass}`}
              >
                {uvInfo.label}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
