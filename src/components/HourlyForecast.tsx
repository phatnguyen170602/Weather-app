"use client";

import { useRef } from "react";
import { WeatherIcon } from "@/components/WeatherIcon";
import { formatLocalClockTime, formatTemperature } from "@/lib/formatters";
import { getWeatherCodeInfo } from "@/lib/weather-codes";
import type { HourlyForecastItem, TemperatureUnit } from "@/types/weather";

interface HourlyForecastProps {
  hourly: HourlyForecastItem[];
  unit: TemperatureUnit;
}

export function HourlyForecast({ hourly, unit }: HourlyForecastProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scrollByAmount = (direction: "left" | "right") => {
    if (!scrollRef.current) return;
    const delta = direction === "left" ? -280 : 280;
    scrollRef.current.scrollBy({ left: delta, behavior: "smooth" });
  };

  return (
    <section
      aria-labelledby="hourly-forecast-heading"
      className="rounded-3xl border border-slate-200/80 bg-white/75 p-5 sm:p-6 shadow-lg shadow-slate-900/5 backdrop-blur-xl dark:border-white/15 dark:bg-slate-900/55 dark:shadow-xl"
    >
      <div className="mb-4 flex items-center justify-between gap-4">
        <h2
          id="hourly-forecast-heading"
          className="text-base font-semibold text-slate-900 dark:text-white sm:text-lg"
        >
          Dự báo theo giờ (24 giờ tới)
        </h2>

        {hourly.length > 0 && (
          <div className="hidden sm:flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => scrollByAmount("left")}
              aria-label="Cuộn dự báo theo giờ sang trái"
              className="rounded-xl border border-slate-200/80 bg-white/80 px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-white hover:text-slate-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 dark:border-white/15 dark:bg-white/10 dark:text-slate-200 dark:hover:bg-white/20 dark:hover:text-white dark:focus-visible:outline-sky-300"
            >
              ←
            </button>
            <button
              type="button"
              onClick={() => scrollByAmount("right")}
              aria-label="Cuộn dự báo theo giờ sang phải"
              className="rounded-xl border border-slate-200/80 bg-white/80 px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-white hover:text-slate-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 dark:border-white/15 dark:bg-white/10 dark:text-slate-200 dark:hover:bg-white/20 dark:hover:text-white dark:focus-visible:outline-sky-300"
            >
              →
            </button>
          </div>
        )}
      </div>

      {hourly.length === 0 ? (
        <p className="rounded-2xl border border-slate-200/80 bg-white/60 px-4 py-6 text-center text-sm text-slate-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-300">
          Chưa có dữ liệu dự báo theo giờ cho địa điểm này.
        </p>
      ) : (
        <div
          ref={scrollRef}
          tabIndex={0}
          aria-label="Danh sách dự báo thời tiết theo giờ"
          className="flex gap-3 overflow-x-auto pb-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-500 dark:focus-visible:outline-sky-300"
        >
          {hourly.map((item, idx) => {
            const label = idx === 0 ? "Bây giờ" : formatLocalClockTime(item.time);
            const condition = getWeatherCodeInfo(item.weatherCode, item.isDay);
            const rainChance =
              item.precipitationProbability !== null &&
              item.precipitationProbability > 0
                ? `${Math.round(item.precipitationProbability)}%`
                : null;

            return (
              <div
                key={item.time}
                className={`flex min-w-[84px] shrink-0 flex-col items-center justify-between gap-2.5 rounded-2xl border px-3 py-3.5 text-center transition ${
                  idx === 0
                    ? "border-sky-400/60 bg-sky-100/90 dark:border-sky-300/45 dark:bg-sky-400/20"
                    : "border-slate-200/80 bg-white/70 dark:border-white/10 dark:bg-white/10"
                }`}
              >
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                  {label}
                </span>

                <div
                  title={condition.label}
                  className="flex flex-col items-center gap-1"
                >
                  <WeatherIcon
                    weatherCode={item.weatherCode}
                    isDay={item.isDay}
                    className="h-9 w-9"
                  />
                  {rainChance ? (
                    <span className="text-[11px] font-medium text-sky-700 dark:text-sky-200">
                      Mưa {rainChance}
                    </span>
                  ) : (
                    <span className="text-[11px] text-transparent select-none">
                      0%
                    </span>
                  )}
                </div>

                <span className="text-base font-bold text-slate-900 dark:text-white">
                  {formatTemperature(item.temperatureC, unit, false)}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
