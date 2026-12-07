"use client";

import { WeatherIcon } from "@/components/WeatherIcon";
import { formatDailyDateLabel, formatTemperature } from "@/lib/formatters";
import { getWeatherCodeInfo } from "@/lib/weather-codes";
import type { DailyForecastItem, TemperatureUnit } from "@/types/weather";

interface DailyForecastProps {
  daily: DailyForecastItem[];
  unit: TemperatureUnit;
}

export function DailyForecast({ daily, unit }: DailyForecastProps) {
  const validMinTemps = daily
    .map((d) => d.tempMinC)
    .filter((t): t is number => t !== null && Number.isFinite(t));
  const validMaxTemps = daily
    .map((d) => d.tempMaxC)
    .filter((t): t is number => t !== null && Number.isFinite(t));

  const weekMin = validMinTemps.length > 0 ? Math.min(...validMinTemps) : 0;
  const weekMax = validMaxTemps.length > 0 ? Math.max(...validMaxTemps) : 40;
  const span = Math.max(1, weekMax - weekMin);

  return (
    <section
      aria-labelledby="daily-forecast-heading"
      className="rounded-3xl border border-slate-200/80 bg-white/75 p-5 sm:p-6 shadow-lg shadow-slate-900/5 backdrop-blur-xl dark:border-white/15 dark:bg-slate-900/55 dark:shadow-xl"
    >
      <h2
        id="daily-forecast-heading"
        className="mb-4 text-base font-semibold text-slate-900 dark:text-white sm:text-lg"
      >
        Dự báo 7 ngày tới
      </h2>

      {daily.length === 0 ? (
        <p className="rounded-2xl border border-slate-200/80 bg-white/60 px-4 py-6 text-center text-sm text-slate-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-300">
          Chưa có dữ liệu dự báo 7 ngày cho địa điểm này.
        </p>
      ) : (
        <ul className="divide-y divide-slate-200/80 dark:divide-white/10">
          {daily.map((day, index) => {
            const { dayName, dateShort } = formatDailyDateLabel(day.date, index);
            const condition = getWeatherCodeInfo(day.weatherCode, true);

            const hasRange =
              day.tempMinC !== null &&
              day.tempMaxC !== null &&
              Number.isFinite(day.tempMinC) &&
              Number.isFinite(day.tempMaxC);

            const leftPercent = hasRange
              ? ((day.tempMinC! - weekMin) / span) * 100
              : 0;
            const widthPercent = hasRange
              ? Math.max(8, ((day.tempMaxC! - day.tempMinC!) / span) * 100)
              : 100;

            return (
              <li
                key={day.date}
                className="grid grid-cols-12 items-center gap-2 py-3.5 first:pt-1 last:pb-1 sm:gap-4"
              >
                <div className="col-span-4 sm:col-span-3">
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">
                    {dayName}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-300">
                    {dateShort}
                  </p>
                </div>

                <div className="col-span-4 flex items-center gap-2.5 sm:col-span-4">
                  <WeatherIcon
                    weatherCode={day.weatherCode}
                    isDay
                    className="h-8 w-8 shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-xs font-medium text-slate-800 dark:text-slate-100 sm:text-sm">
                      {condition.label}
                    </p>
                    {day.precipitationProbabilityMax !== null &&
                      day.precipitationProbabilityMax > 0 && (
                        <p className="text-[11px] font-medium text-sky-700 dark:text-sky-200">
                          Khả năng mưa{" "}
                          {Math.round(day.precipitationProbabilityMax)}%
                        </p>
                      )}
                  </div>
                </div>

                <div className="col-span-4 flex items-center justify-end gap-2.5 sm:col-span-5">
                  <span className="w-9 text-right text-sm font-medium text-slate-500 dark:text-slate-300">
                    {formatTemperature(day.tempMinC, unit, false)}
                  </span>

                  <div
                    aria-hidden="true"
                    className="relative hidden h-2 flex-1 overflow-hidden rounded-full bg-slate-200 dark:bg-white/15 sm:block"
                  >
                    <div
                      className="absolute top-0 h-full rounded-full bg-gradient-to-r from-sky-400 via-amber-400 to-orange-500 dark:from-sky-300 dark:via-amber-300 dark:to-orange-400"
                      style={{
                        left: `${Math.min(92, Math.max(0, leftPercent))}%`,
                        width: `${Math.min(100, widthPercent)}%`,
                      }}
                    />
                  </div>

                  <span className="w-9 text-right text-sm font-bold text-slate-900 dark:text-white">
                    {formatTemperature(day.tempMaxC, unit, false)}
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
