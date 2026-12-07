"use client";

import { useRef, useState } from "react";
import { WeatherIcon } from "@/components/WeatherIcon";
import {
  formatLocalClockTime,
  formatTemperature,
  formatWindSpeed,
  getUvLevelInfo,
} from "@/lib/formatters";
import { getWeatherCodeInfo } from "@/lib/weather-codes";
import type { HourlyForecastItem, TemperatureUnit } from "@/types/weather";

interface HourlyForecastProps {
  hourly: HourlyForecastItem[];
  unit: TemperatureUnit;
}

export function HourlyForecast({ hourly, unit }: HourlyForecastProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [selectedIndex, setSelectedIndex] = useState(0);

  const scrollByAmount = (direction: "left" | "right") => {
    if (!scrollRef.current) return;
    const delta = direction === "left" ? -280 : 280;
    scrollRef.current.scrollBy({ left: delta, behavior: "smooth" });
  };

  if (hourly.length === 0) {
    return (
      <section
        aria-labelledby="hourly-forecast-heading"
        className="rounded-3xl border border-slate-200/80 bg-white/75 p-5 sm:p-6 shadow-lg shadow-slate-900/5 backdrop-blur-xl dark:border-white/15 dark:bg-slate-900/55 dark:shadow-xl"
      >
        <h2
          id="hourly-forecast-heading"
          className="text-base font-semibold text-slate-900 dark:text-white sm:text-lg"
        >
          Dự báo theo giờ (24 giờ tới)
        </h2>
        <p className="mt-4 rounded-2xl border border-slate-200/80 bg-white/60 px-4 py-6 text-center text-sm text-slate-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-300">
          Chưa có dữ liệu dự báo theo giờ cho địa điểm này.
        </p>
      </section>
    );
  }

  const selectedItem = hourly[selectedIndex];
  const selectedCondition = getWeatherCodeInfo(
    selectedItem.weatherCode,
    selectedItem.isDay
  );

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
      </div>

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
              <button
                type="button"
                key={item.time}
                aria-pressed={idx === selectedIndex}
                aria-label={
                  idx === selectedIndex
                    ? `Đã chọn: ${label}, ${formatTemperature(item.temperatureC, unit)}, ${condition.label}`
                    : `${label}, ${formatTemperature(item.temperatureC, unit)}, ${condition.label}`
                }
                onClick={() => setSelectedIndex(idx)}
                onKeyDown={(e) => {
                  if (e.key === "ArrowLeft" && idx > 0) {
                    e.preventDefault();
                    setSelectedIndex(idx - 1);
                    const el = e.currentTarget;
                    el.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "nearest" });
                  } else if (e.key === "ArrowRight" && idx < hourly.length - 1) {
                    e.preventDefault();
                    setSelectedIndex(idx + 1);
                    const el = e.currentTarget;
                    el.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "nearest" });
                  }
                }}
                className={`flex min-w-[84px] shrink-0 flex-col items-center justify-between gap-2.5 rounded-2xl border px-3 py-3.5 text-center transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 ${
                  idx === selectedIndex
                    ? "border-sky-500 bg-sky-100/95 dark:border-sky-400 dark:bg-sky-400/25 shadow-sm shadow-sky-200/40 dark:shadow-sky-900/20"
                    : "border-slate-200/80 bg-white/70 dark:border-white/10 dark:bg-white/10 hover:bg-white/85 dark:hover:bg-white/15"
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
              </button>
            );
          })}
        </div>

      {/* Tóm tắt chi tiết cho giờ đã chọn */}
      <div
        aria-labelledby="hourly-detail-heading"
        className="mt-5 rounded-2xl border border-slate-200/80 bg-white/70 px-4 py-4 sm:px-6 sm:py-5 dark:border-white/10 dark:bg-white/10"
      >
        <h3
          id="hourly-detail-heading"
          className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-3"
        >
          Chi tiết giờ đã chọn
        </h3>
        <dl className="grid grid-cols-2 gap-x-4 gap-y-2 sm:grid-cols-4 text-sm">
          <div className="col-span-2 sm:col-span-4 flex flex-col gap-1">
            <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Giờ
            </dt>
            <dd className="text-base font-bold text-slate-900 dark:text-white">
              {selectedIndex === 0
                ? "Bây giờ"
                : formatLocalClockTime(selectedItem.time)}
            </dd>
          </div>

          <div>
            <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Nhiệt độ
            </dt>
            <dd className="text-base font-bold text-slate-900 dark:text-white">
              {formatTemperature(selectedItem.temperatureC, unit)}
            </dd>
          </div>

          <div>
            <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Trạng thái
            </dt>
            <dd className="text-base font-semibold text-slate-900 dark:text-white capitalize">
              {selectedCondition.label}
            </dd>
          </div>

          {selectedItem.apparentTemperatureC !== null && (
            <div>
              <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Cảm giác như
              </dt>
              <dd className="text-base font-semibold text-slate-900 dark:text-white">
                {formatTemperature(selectedItem.apparentTemperatureC, unit)}
              </dd>
            </div>
          )}

          {selectedItem.precipitationProbability !== null &&
            selectedItem.precipitationProbability > 0 && (
              <div>
                <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Xác suất mưa
                </dt>
                <dd className="text-base font-semibold text-slate-900 dark:text-white">
                  {Math.round(selectedItem.precipitationProbability)}%
                </dd>
              </div>
            )}

          {selectedItem.windSpeedKmh !== null && (
            <div>
              <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Tốc độ gió
              </dt>
              <dd className="text-base font-semibold text-slate-900 dark:text-white">
                {formatWindSpeed(selectedItem.windSpeedKmh)}
              </dd>
            </div>
          )}

          {selectedItem.uvIndex !== null && (
            <div>
              <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Chỉ số UV
              </dt>
              <dd className="flex items-baseline gap-2">
                <span className="text-base font-semibold text-slate-900 dark:text-white">
                  {getUvLevelInfo(selectedItem.uvIndex).valueText}
                </span>
                <span
                  className={`rounded-full border px-2 py-0.5 text-[11px] font-medium ${getUvLevelInfo(selectedItem.uvIndex).badgeClass}`}
                >
                  {getUvLevelInfo(selectedItem.uvIndex).label}
                </span>
              </dd>
            </div>
          )}
        </dl>
      </div>
    </section>
  );
}
