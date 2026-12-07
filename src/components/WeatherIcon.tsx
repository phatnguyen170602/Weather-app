import { getWeatherCodeInfo } from "@/lib/weather-codes";
import type { WeatherConditionGroup } from "@/types/weather";

interface WeatherIconProps {
  weatherCode: number | null | undefined;
  isDay?: boolean;
  className?: string;
}

function renderGroupIcon(group: WeatherConditionGroup, isDay: boolean) {
  switch (group) {
    case "clear-day":
      return (
        <g>
          <circle cx="32" cy="32" r="12" fill="#FBBF24" />
          <g stroke="#FCD34D" strokeWidth="3" strokeLinecap="round">
            <line x1="32" y1="8" x2="32" y2="14" />
            <line x1="32" y1="50" x2="32" y2="56" />
            <line x1="8" y1="32" x2="14" y2="32" />
            <line x1="50" y1="32" x2="56" y2="32" />
            <line x1="15" y1="15" x2="19.5" y2="19.5" />
            <line x1="44.5" y1="44.5" x2="49" y2="49" />
            <line x1="49" y1="15" x2="44.5" y2="19.5" />
            <line x1="19.5" y1="44.5" x2="15" y2="49" />
          </g>
        </g>
      );

    case "clear-night":
      return (
        <g>
          <path
            d="M41.5 42.5A16 16 0 0 1 25.5 16a16 16 0 1 0 21 21 15.8 15.8 0 0 1-5 5.5Z"
            fill="#E0E7FF"
          />
          <circle cx="46" cy="18" r="2" fill="#FDE68A" />
          <circle cx="51" cy="26" r="1.5" fill="#FDE68A" />
        </g>
      );

    case "partly-cloudy":
      return (
        <g>
          {isDay ? (
            <g>
              <circle cx="24" cy="24" r="9" fill="#FBBF24" />
              <g stroke="#FCD34D" strokeWidth="2.5" strokeLinecap="round">
                <line x1="24" y1="9" x2="24" y2="12.5" />
                <line x1="12" y1="24" x2="8.5" y2="24" />
                <line x1="15" y1="15" x2="12.5" y2="12.5" />
                <line x1="33" y1="15" x2="35.5" y2="12.5" />
              </g>
            </g>
          ) : (
            <path
              d="M27 31a10 10 0 0 1-8-16 10 10 0 1 0 13 13 9.8 9.8 0 0 1-5 3Z"
              fill="#C7D2FE"
            />
          )}
          <path
            d="M22 46h24a8 8 0 0 0 1.4-15.9A11 11 0 0 0 26 27a9.5 9.5 0 0 0-4 19Z"
            fill="#E2E8F0"
          />
        </g>
      );

    case "cloudy":
      return (
        <g>
          <path
            d="M19 42h27a7.5 7.5 0 0 0 1.3-14.9 10.5 10.5 0 0 0-20.3-3A8.5 8.5 0 0 0 19 42Z"
            fill="#94A3B8"
          />
          <path
            d="M16 46h25a7 7 0 0 0 1.2-13.9 9.5 9.5 0 0 0-18.3-2.6A8 8 0 0 0 16 46Z"
            fill="#E2E8F0"
          />
        </g>
      );

    case "fog":
      return (
        <g>
          <path
            d="M18 35h27a7 7 0 0 0 1.2-13.9 9.5 9.5 0 0 0-18.3-2.6A8 8 0 0 0 18 35Z"
            fill="#CBD5E1"
          />
          <g stroke="#94A3B8" strokeWidth="3" strokeLinecap="round">
            <line x1="14" y1="42" x2="50" y2="42" />
            <line x1="19" y1="49" x2="45" y2="49" />
          </g>
        </g>
      );

    case "drizzle":
      return (
        <g>
          <path
            d="M18 37h27a7 7 0 0 0 1.2-13.9 9.5 9.5 0 0 0-18.3-2.6A8 8 0 0 0 18 37Z"
            fill="#CBD5E1"
          />
          <g stroke="#67E8F9" strokeWidth="2.8" strokeLinecap="round">
            <line x1="23" y1="43" x2="21" y2="48" />
            <line x1="32" y1="45" x2="30" y2="50" />
            <line x1="41" y1="43" x2="39" y2="48" />
          </g>
        </g>
      );

    case "rain":
      return (
        <g>
          <path
            d="M18 36h27a7 7 0 0 0 1.2-13.9 9.5 9.5 0 0 0-18.3-2.6A8 8 0 0 0 18 36Z"
            fill="#CBD5E1"
          />
          <g stroke="#60A5FA" strokeWidth="3" strokeLinecap="round">
            <line x1="22" y1="42" x2="18.5" y2="51" />
            <line x1="32" y1="42" x2="28.5" y2="51" />
            <line x1="42" y1="42" x2="38.5" y2="51" />
          </g>
        </g>
      );

    case "snow":
      return (
        <g>
          <path
            d="M18 36h27a7 7 0 0 0 1.2-13.9 9.5 9.5 0 0 0-18.3-2.6A8 8 0 0 0 18 36Z"
            fill="#E2E8F0"
          />
          <g fill="#BAE6FD">
            <circle cx="23" cy="45" r="2.5" />
            <circle cx="32" cy="49" r="2.5" />
            <circle cx="41" cy="45" r="2.5" />
          </g>
        </g>
      );

    case "thunderstorm":
      return (
        <g>
          <path
            d="M18 35h27a7 7 0 0 0 1.2-13.9 9.5 9.5 0 0 0-18.3-2.6A8 8 0 0 0 18 35Z"
            fill="#94A3B8"
          />
          <polygon points="34,37 26,48 32,48 29,57 40,44 34,44" fill="#FBBF24" />
        </g>
      );
  }
}

export function WeatherIcon({
  weatherCode,
  isDay = true,
  className = "h-12 w-12",
}: WeatherIconProps) {
  const { group } = getWeatherCodeInfo(weatherCode, isDay);

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={`drop-shadow-[0_2px_4px_rgba(15,23,42,0.16)] dark:drop-shadow-none ${className}`}
    >
      {renderGroupIcon(group, isDay)}
    </svg>
  );
}
