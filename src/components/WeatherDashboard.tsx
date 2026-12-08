"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { CurrentWeatherCard } from "@/components/CurrentWeatherCard";
import { DailyForecast } from "@/components/DailyForecast";
import { HourlyForecast } from "@/components/HourlyForecast";
import { SearchBar } from "@/components/SearchBar";
import { ThemeToggle } from "@/components/ThemeToggle";
import { UnitToggle } from "@/components/UnitToggle";
import dynamic from "next/dynamic";
import { WeatherBackground } from "@/components/WeatherBackground";

const WeatherMap = dynamic(
  () => import("@/components/WeatherMap").then((mod) => mod.WeatherMap),
  { ssr: false, loading: () => null }
);
import {
  InlineWarningBanner,
  WeatherEmptyCard,
  WeatherErrorCard,
  WeatherSkeleton,
} from "@/components/WeatherStates";
import { useTemperatureUnit } from "@/hooks/useTemperatureUnit";
import { useThemeMode } from "@/hooks/useThemeMode";
import { useFavorites } from "@/hooks/useFavorites";
import {
  AUTO_REFRESH_INTERVAL_MS,
  DEFAULT_LOCATION,
  MIN_AUTO_REFRESH_GAP_MS,
  STORAGE_KEYS,
} from "@/lib/constants";
import { formatRelativeAge, formatUpdatedTimestamp } from "@/lib/formatters";
import {
  fetchWeatherForLocation,
  resolveCoordinatesLocation,
  WeatherClientError,
} from "@/lib/weather-api";
import { getWeatherTheme } from "@/lib/weather-codes";
import type { LocationSuggestion, WeatherData } from "@/types/weather";

function readSavedLocation(): LocationSuggestion {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.lastLocation);
    if (!raw) return DEFAULT_LOCATION;
    const parsed = JSON.parse(raw) as Partial<LocationSuggestion>;
    if (
      typeof parsed?.name === "string" &&
      typeof parsed?.latitude === "number" &&
      typeof parsed?.longitude === "number" &&
      Number.isFinite(parsed.latitude) &&
      Number.isFinite(parsed.longitude)
    ) {
      return {
        id: typeof parsed.id === "string" ? parsed.id : `${parsed.latitude},${parsed.longitude}`,
        name: parsed.name,
        country: typeof parsed.country === "string" ? parsed.country : undefined,
        countryCode:
          typeof parsed.countryCode === "string" ? parsed.countryCode : undefined,
        admin1: typeof parsed.admin1 === "string" ? parsed.admin1 : undefined,
        timezone: typeof parsed.timezone === "string" ? parsed.timezone : undefined,
        latitude: parsed.latitude,
        longitude: parsed.longitude,
      };
    }
  } catch {
    // Fall back to default location
  }
  return DEFAULT_LOCATION;
}

function saveLocation(location: LocationSuggestion): void {
  try {
    window.localStorage.setItem(
      STORAGE_KEYS.lastLocation,
      JSON.stringify(location)
    );
  } catch {
    // Ignore storage errors
  }
}

export function WeatherDashboard() {
  const [unit, setUnit] = useTemperatureUnit();
  const [themeMode, setThemeMode] = useThemeMode();
  const [activeLocation, setActiveLocation] =
    useState<LocationSuggestion>(DEFAULT_LOCATION);
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const [blockingError, setBlockingError] = useState<string | null>(null);
  const [warningMessage, setWarningMessage] = useState<string | null>(null);
  const [nowMs, setNowMs] = useState<number>(0);
  const [favorites, toggleFavorite, isFavorite] = useFavorites();
  const [mapLoading, setMapLoading] = useState(false);
  const [mapError, setMapError] = useState<string | null>(null);

  const activeLocationRef = useRef<LocationSuggestion>(DEFAULT_LOCATION);
  const weatherRef = useRef<WeatherData | null>(null);
  const isFetchingRef = useRef(false);
  const lastFetchAtRef = useRef(0);
  const rateLimitUntilRef = useRef(0);
  const activeAbortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    weatherRef.current = weather;
  }, [weather]);

  const loadWeather = useCallback(
    async (
      location: LocationSuggestion,
      options: { fresh?: boolean; background?: boolean } = {}
    ) => {
      if (Date.now() < rateLimitUntilRef.current) {
        const waitSec = Math.ceil(
          (rateLimitUntilRef.current - Date.now()) / 1000
        );
        setWarningMessage(
          `Đang tạm giới hạn tần suất gọi API. Vui lòng thử lại sau khoảng ${waitSec} giây.`
        );
        return;
      }

      if (options.background && isFetchingRef.current) {
        return;
      }

      activeAbortRef.current?.abort();
      const controller = new AbortController();
      activeAbortRef.current = controller;

      activeLocationRef.current = location;
      setActiveLocation(location);
      isFetchingRef.current = true;

      if (!weatherRef.current && !options.background) {
        setIsInitialLoading(true);
      } else {
        setIsRefreshing(true);
      }
      setBlockingError(null);

      try {
        const data = await fetchWeatherForLocation(location, {
          fresh: options.fresh,
          signal: controller.signal,
        });

        setWeather(data);
        weatherRef.current = data;
        setActiveLocation(data.location);
        activeLocationRef.current = data.location;
        saveLocation(data.location);
        setWarningMessage(null);
        setBlockingError(null);
        lastFetchAtRef.current = Date.now();
        setNowMs(Date.now());
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }

        const clientError =
          error instanceof WeatherClientError
            ? error
            : new WeatherClientError(
                "Không thể tải dữ liệu thời tiết. Vui lòng thử lại.",
                "UNKNOWN"
              );

        if (clientError.code === "RATE_LIMIT") {
          const retryMs = (clientError.retryAfterSeconds ?? 60) * 1000;
          rateLimitUntilRef.current = Date.now() + retryMs;
        }

        if (weatherRef.current) {
          setWarningMessage(clientError.message);
        } else {
          setBlockingError(clientError.message);
        }
      } finally {
        if (activeAbortRef.current === controller) {
          isFetchingRef.current = false;
          setIsInitialLoading(false);
          setIsRefreshing(false);
        }
      }
    },
    []
  );

  // Initial load using persisted location (without touching browser geolocation)
  useEffect(() => {
    const initialLocation = readSavedLocation();
    void loadWeather(initialLocation, { fresh: false });

    return () => {
      activeAbortRef.current?.abort();
    };
  }, [loadWeather]);

  // Keep relative "updated X minutes ago" text fresh every 30s
  useEffect(() => {
    const timer = window.setInterval(() => {
      setNowMs(Date.now());
    }, 30_000);
    return () => window.clearInterval(timer);
  }, []);

  // Smart auto-refresh: every 10 minutes, only when visible and not recently fetched
  useEffect(() => {
    const tryAutoRefresh = () => {
      if (document.visibilityState !== "visible") return;
      if (isFetchingRef.current) return;
      if (Date.now() - lastFetchAtRef.current < AUTO_REFRESH_INTERVAL_MS - 5000) {
        return;
      }
      void loadWeather(activeLocationRef.current, {
        fresh: true,
        background: true,
      });
    };

    const intervalId = window.setInterval(
      tryAutoRefresh,
      AUTO_REFRESH_INTERVAL_MS
    );

    const handleVisibilityChange = () => {
      if (
        document.visibilityState === "visible" &&
        Date.now() - lastFetchAtRef.current >= AUTO_REFRESH_INTERVAL_MS
      ) {
        tryAutoRefresh();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [loadWeather]);

  const handleManualRefresh = () => {
    if (isRefreshing || isInitialLoading) return;
    if (Date.now() - lastFetchAtRef.current < 3000) {
      setWarningMessage("Dữ liệu vừa được cập nhật xong.");
      return;
    }
    void loadWeather(activeLocationRef.current, { fresh: true });
  };

  // Only request browser geolocation when the user explicitly clicks the button
  const handleUseCurrentLocation = () => {
    if (isLocating) return;

    if (typeof window === "undefined" || !("geolocation" in navigator)) {
      setWarningMessage(
        "Trình duyệt của bạn không hỗ trợ định vị. Hãy tìm kiếm tên thành phố."
      );
      return;
    }

    setIsLocating(true);
    setWarningMessage(null);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;
          const resolved = await resolveCoordinatesLocation(latitude, longitude);
          await loadWeather(resolved, { fresh: true });
        } catch {
          setWarningMessage(
            "Đã lấy được tọa độ nhưng không thể tải dữ liệu thời tiết lúc này."
          );
        } finally {
          setIsLocating(false);
        }
      },
      (geoError) => {
        setIsLocating(false);
        switch (geoError.code) {
          case geoError.PERMISSION_DENIED:
            setWarningMessage(
              "Bạn đã từ chối quyền truy cập vị trí. Hãy cấp quyền định vị trong trình duyệt hoặc tìm thành phố thủ công."
            );
            break;
          case geoError.POSITION_UNAVAILABLE:
            setWarningMessage(
              "Không thể xác định vị trí hiện tại của thiết bị. Vui lòng thử lại hoặc tìm thành phố."
            );
            break;
          case geoError.TIMEOUT:
            setWarningMessage(
              "Quá thời gian chờ định vị. Vui lòng thử lại hoặc nhập tên thành phố."
            );
            break;
          default:
            setWarningMessage(
              "Không thể lấy vị trí hiện tại. Vui lòng thử tìm kiếm thành phố."
            );
        }
      },
      {
        enableHighAccuracy: false,
        timeout: 10_000,
        maximumAge: MIN_AUTO_REFRESH_GAP_MS,
      }
    );
  };

  const theme = getWeatherTheme(
    weather?.current.weatherCode,
    weather?.current.isDay ?? true
  );

  const updatedExact = formatUpdatedTimestamp(weather?.fetchedAt);
  const updatedRelative = formatRelativeAge(weather?.fetchedAt, nowMs);

  return (
    <div
      className={`relative min-h-screen w-full bg-gradient-to-br ${theme.pageGradient} text-slate-900 dark:text-slate-100 transition-colors duration-700`}
    >
      <WeatherBackground
        weatherCode={weather?.current.weatherCode}
        isDay={weather?.current.isDay ?? true}
        isReady={Boolean(weather)}
      />
      <div className="relative z-10 mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <header className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-sky-700 dark:text-sky-300">
                Dự báo thời tiết gần thời gian thực
              </p>
              <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300" aria-live="polite">
                {weather
                  ? `Cập nhật lúc ${updatedExact}${
                      updatedRelative ? ` (${updatedRelative})` : ""
                    } • Tự động làm mới mỗi 10 phút`
                  : "Nguồn dữ liệu mở Open-Meteo"}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 sm:flex-nowrap">
              <button
                type="button"
                onClick={handleUseCurrentLocation}
                disabled={isLocating}
                aria-label="Dùng vị trí hiện tại của tôi"
                className="inline-flex items-center gap-2 whitespace-nowrap rounded-xl border border-slate-200/80 bg-white/75 px-3 py-2 text-sm font-medium text-slate-800 shadow-sm backdrop-blur-md transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 dark:border-white/20 dark:bg-slate-900/60 dark:text-white dark:hover:bg-white/15 dark:focus-visible:outline-sky-300"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className={`h-4 w-4 ${isLocating ? "animate-pulse text-sky-600 dark:text-sky-300" : "text-sky-600 dark:text-sky-300"}`}
                >
                  <circle cx="12" cy="12" r="3" />
                  <path d="M12 2v3M12 19v3M2 12h3M19 12h3" strokeLinecap="round" />
                  <circle cx="12" cy="12" r="7" />
                </svg>
                <span>{isLocating ? "Đang định vị..." : "Vị trí hiện tại"}</span>
              </button>

              <button
                type="button"
                onClick={handleManualRefresh}
                disabled={isRefreshing || isInitialLoading}
                aria-label="Làm mới dữ liệu thời tiết"
                className="inline-flex items-center gap-2 whitespace-nowrap rounded-xl border border-slate-200/80 bg-white/75 px-3 py-2 text-sm font-medium text-slate-800 shadow-sm backdrop-blur-md transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 dark:border-white/20 dark:bg-slate-900/60 dark:text-white dark:hover:bg-white/15 dark:focus-visible:outline-sky-300"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className={`h-4 w-4 ${isRefreshing ? "animate-spin text-sky-600 dark:text-sky-300" : "text-slate-600 dark:text-slate-200"}`}
                >
                  <path
                    d="M21 12a9 9 0 1 1-2.64-6.36"
                    strokeLinecap="round"
                  />
                  <path d="M21 3v6h-6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <span>{isRefreshing ? "Đang làm mới..." : "Làm mới"}</span>
              </button>

              <div className="flex shrink-0 items-center gap-2">
                <UnitToggle unit={unit} onChange={setUnit} />
                <ThemeToggle theme={themeMode} onChange={setThemeMode} />
              </div>
            </div>
          </div>

          <SearchBar
            selectedLocationId={activeLocation.id}
            onSelectLocation={(loc) => void loadWeather(loc, { fresh: false })}
            favorites={favorites}
            onSelectFavorite={(loc) => void loadWeather(loc, { fresh: false })}
          />
        </header>

        {warningMessage && (
          <InlineWarningBanner
            message={warningMessage}
            onDismiss={() => setWarningMessage(null)}
          />
        )}

        <main className="space-y-6">
          {isInitialLoading && !weather ? (
            <WeatherSkeleton />
          ) : blockingError && !weather ? (
            <WeatherErrorCard
              message={blockingError}
              onRetry={() => void loadWeather(activeLocation, { fresh: true })}
              onUseDefault={
                activeLocation.id !== DEFAULT_LOCATION.id
                  ? () => void loadWeather(DEFAULT_LOCATION, { fresh: true })
                  : undefined
              }
            />
          ) : !weather ? (
            <WeatherEmptyCard
              onLoadDefault={() =>
                void loadWeather(DEFAULT_LOCATION, { fresh: true })
              }
            />
          ) : (
            <>
              <CurrentWeatherCard
                weather={weather}
                unit={unit}
                isFavorite={isFavorite(activeLocation)}
                onToggleFavorite={toggleFavorite}
              />
              <HourlyForecast hourly={weather.hourly} unit={unit} />
              <DailyForecast daily={weather.daily} unit={unit} />
              <WeatherMap
                weather={weather}
                unit={unit}
                isLoading={mapLoading}
                error={mapError}
              />
            </>
          )}
        </main>

        <footer className="border-t border-slate-200/80 pt-4 text-center text-xs text-slate-500 dark:border-white/10 dark:text-slate-400">
          Dữ liệu thời tiết &amp; địa điểm được cung cấp bởi{" "}
          <a
            href="https://open-meteo.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-slate-700 underline decoration-slate-400/50 underline-offset-4 hover:text-slate-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 dark:text-slate-200 dark:decoration-white/30 dark:hover:text-white dark:focus-visible:outline-sky-300"
          >
            Open-Meteo
          </a>{" "}
          và{" "}
          <a
            href="https://www.openstreetmap.org/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-slate-700 underline decoration-slate-400/50 underline-offset-4 hover:text-slate-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 dark:text-slate-200 dark:decoration-white/30 dark:hover:text-white dark:focus-visible:outline-sky-300"
          >
            OpenStreetMap
          </a>
          .
        </footer>
      </div>
    </div>
  );
}
