import dns from "node:dns";
import net from "node:net";
import type {
  DailyForecastItem,
  HourlyForecastItem,
  LocationSuggestion,
  WeatherData,
  WeatherErrorCode,
} from "@/types/weather";

// Prefer IPv4 and disable Happy Eyeballs autoSelectFamily so Node fetch does not
// stall on dual-stack hosts (e.g. geocoding-api.open-meteo.com) when IPv6 times out.
dns.setDefaultResultOrder("ipv4first");
net.setDefaultAutoSelectFamily(false);

const DEFAULT_FORECAST_URL = "https://api.open-meteo.com/v1/forecast";
const DEFAULT_GEOCODING_URL = "https://geocoding-api.open-meteo.com/v1/search";
const DEFAULT_REVERSE_URL = "https://nominatim.openstreetmap.org/reverse";
const UPSTREAM_TIMEOUT_MS = 9000;

export class UpstreamApiError extends Error {
  readonly code: WeatherErrorCode;
  readonly status: number;
  readonly retryAfterSeconds?: number;

  constructor(
    message: string,
    code: WeatherErrorCode,
    status: number,
    retryAfterSeconds?: number
  ) {
    super(message);
    this.name = "UpstreamApiError";
    this.code = code;
    this.status = status;
    this.retryAfterSeconds = retryAfterSeconds;
  }
}

function safeNumber(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function safeString(value: unknown): string | null {
  return typeof value === "string" && value.trim().length > 0 ? value : null;
}

function getArrayItem<T>(arr: unknown, index: number): T | undefined {
  return Array.isArray(arr) ? (arr[index] as T | undefined) : undefined;
}

function parseRetryAfter(headerValue: string | null): number | undefined {
  if (!headerValue) return undefined;
  const parsed = Number(headerValue);
  return Number.isFinite(parsed) && parsed > 0 ? Math.ceil(parsed) : undefined;
}

async function fetchJsonWithHandling<T>(
  url: string,
  options: RequestInit & { next?: { revalidate?: number } }
): Promise<T> {
  let response: Response;

  try {
    response = await fetch(url, {
      ...options,
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "TimeoutError") {
      throw new UpstreamApiError(
        "Dịch vụ thời tiết phản hồi quá chậm. Vui lòng thử lại sau.",
        "TIMEOUT",
        504
      );
    }
    throw new UpstreamApiError(
      "Không thể kết nối tới máy chủ thời tiết. Vui lòng kiểm tra mạng.",
      "NETWORK_ERROR",
      502
    );
  }

  if (response.status === 429) {
    const retryAfterSeconds = parseRetryAfter(response.headers.get("retry-after"));
    throw new UpstreamApiError(
      "Đã vượt quá giới hạn truy cập API tạm thời. Vui lòng đợi một chút rồi thử lại.",
      "RATE_LIMIT",
      429,
      retryAfterSeconds
    );
  }

  if (!response.ok) {
    throw new UpstreamApiError(
      `Máy chủ thời tiết trả về lỗi (${response.status}).`,
      response.status >= 500 ? "NETWORK_ERROR" : "INVALID_RESPONSE",
      response.status >= 500 ? 502 : 400
    );
  }

  try {
    return (await response.json()) as T;
  } catch {
    throw new UpstreamApiError(
      "Dữ liệu trả về từ dịch vụ thời tiết không hợp lệ.",
      "INVALID_RESPONSE",
      502
    );
  }
}

interface OpenMeteoForecastRaw {
  timezone?: unknown;
  timezone_abbreviation?: unknown;
  current?: {
    time?: unknown;
    temperature_2m?: unknown;
    relative_humidity_2m?: unknown;
    apparent_temperature?: unknown;
    is_day?: unknown;
    precipitation?: unknown;
    weather_code?: unknown;
    wind_speed_10m?: unknown;
    uv_index?: unknown;
  };
  hourly?: {
    time?: unknown;
    temperature_2m?: unknown;
    relative_humidity_2m?: unknown;
    apparent_temperature?: unknown;
    precipitation_probability?: unknown;
    weather_code?: unknown;
    wind_speed_10m?: unknown;
    uv_index?: unknown;
    is_day?: unknown;
  };
  daily?: {
    time?: unknown;
    weather_code?: unknown;
    temperature_2m_max?: unknown;
    temperature_2m_min?: unknown;
    precipitation_probability_max?: unknown;
    uv_index_max?: unknown;
    wind_speed_10m_max?: unknown;
    sunrise?: unknown;
    sunset?: unknown;
  };
}

export async function fetchOpenMeteoForecast(
  location: LocationSuggestion,
  fresh = false
): Promise<WeatherData> {
  const baseUrl = process.env.OPEN_METEO_FORECAST_URL || DEFAULT_FORECAST_URL;
  const params = new URLSearchParams({
    latitude: location.latitude.toFixed(4),
    longitude: location.longitude.toFixed(4),
    current: [
      "temperature_2m",
      "relative_humidity_2m",
      "apparent_temperature",
      "is_day",
      "precipitation",
      "weather_code",
      "wind_speed_10m",
      "uv_index",
    ].join(","),
    hourly: [
      "temperature_2m",
      "relative_humidity_2m",
      "apparent_temperature",
      "precipitation_probability",
      "weather_code",
      "wind_speed_10m",
      "uv_index",
      "is_day",
    ].join(","),
    daily: [
      "weather_code",
      "temperature_2m_max",
      "temperature_2m_min",
      "sunrise",
      "sunset",
      "uv_index_max",
      "precipitation_probability_max",
      "wind_speed_10m_max",
    ].join(","),
    timezone: "auto",
    forecast_days: "7",
  });

  const raw = await fetchJsonWithHandling<OpenMeteoForecastRaw>(
    `${baseUrl}?${params.toString()}`,
    fresh ? { cache: "no-store" } : { next: { revalidate: 180 } }
  );

  if (!raw || typeof raw !== "object" || !raw.current) {
    throw new UpstreamApiError(
      "Không nhận được dữ liệu thời tiết hiện tại cho địa điểm này.",
      "INVALID_RESPONSE",
      502
    );
  }

  const observedAt = safeString(raw.current.time);
  const currentHourPrefix = observedAt ? `${observedAt.slice(0, 13)}:00` : null;

  const hourlyTimes = Array.isArray(raw.hourly?.time) ? raw.hourly.time : [];
  let startIndex = 0;
  if (currentHourPrefix) {
    const matchedIdx = hourlyTimes.findIndex(
      (t) => typeof t === "string" && t >= currentHourPrefix
    );
    if (matchedIdx >= 0) {
      startIndex = matchedIdx;
    }
  }

  const hourly: HourlyForecastItem[] = [];
  const maxHourlyIdx = Math.min(hourlyTimes.length, startIndex + 24);
  for (let i = startIndex; i < maxHourlyIdx; i++) {
    const time = safeString(hourlyTimes[i]);
    if (!time) continue;
    const isDayVal = safeNumber(getArrayItem(raw.hourly?.is_day, i));
    hourly.push({
      time,
      temperatureC: safeNumber(getArrayItem(raw.hourly?.temperature_2m, i)),
      apparentTemperatureC: safeNumber(getArrayItem(raw.hourly?.apparent_temperature, i)),
      precipitationProbability: safeNumber(
        getArrayItem(raw.hourly?.precipitation_probability, i)
      ),
      weatherCode: safeNumber(getArrayItem(raw.hourly?.weather_code, i)),
      windSpeedKmh: safeNumber(getArrayItem(raw.hourly?.wind_speed_10m, i)),
      uvIndex: safeNumber(getArrayItem(raw.hourly?.uv_index, i)),
      isDay: isDayVal === null ? true : isDayVal === 1,
    });
  }

  const dailyTimes = Array.isArray(raw.daily?.time) ? raw.daily.time : [];
  const daily: DailyForecastItem[] = [];
  for (let i = 0; i < Math.min(dailyTimes.length, 7); i++) {
    const date = safeString(dailyTimes[i]);
    if (!date) continue;
    daily.push({
      date,
      weatherCode: safeNumber(getArrayItem(raw.daily?.weather_code, i)),
      tempMaxC: safeNumber(getArrayItem(raw.daily?.temperature_2m_max, i)),
      tempMinC: safeNumber(getArrayItem(raw.daily?.temperature_2m_min, i)),
      precipitationProbabilityMax: safeNumber(
        getArrayItem(raw.daily?.precipitation_probability_max, i)
      ),
      uvIndexMax: safeNumber(getArrayItem(raw.daily?.uv_index_max, i)),
      windSpeedMaxKmh: safeNumber(getArrayItem(raw.daily?.wind_speed_10m_max, i)),
      sunrise: safeString(getArrayItem(raw.daily?.sunrise, i)),
      sunset: safeString(getArrayItem(raw.daily?.sunset, i)),
    });
  }

  const currentIsDayNum = safeNumber(raw.current.is_day);

  return {
    location: {
      ...location,
      timezone: safeString(raw.timezone) ?? location.timezone,
    },
    timezone: safeString(raw.timezone) ?? location.timezone ?? "UTC",
    timezoneAbbreviation: safeString(raw.timezone_abbreviation) ?? "",
    current: {
      temperatureC: safeNumber(raw.current.temperature_2m),
      apparentTemperatureC: safeNumber(raw.current.apparent_temperature),
      humidity: safeNumber(raw.current.relative_humidity_2m),
      windSpeedKmh: safeNumber(raw.current.wind_speed_10m),
      uvIndex: safeNumber(raw.current.uv_index),
      weatherCode: safeNumber(raw.current.weather_code),
      isDay: currentIsDayNum === null ? true : currentIsDayNum === 1,
      precipitationMm: safeNumber(raw.current.precipitation),
      observedAt,
    },
    hourly,
    daily,
    fetchedAt: new Date().toISOString(),
  };
}

interface OpenMeteoGeoResultRaw {
  id?: unknown;
  name?: unknown;
  country?: unknown;
  country_code?: unknown;
  admin1?: unknown;
  latitude?: unknown;
  longitude?: unknown;
  timezone?: unknown;
}

interface OpenMeteoGeocodingRaw {
  results?: unknown;
}

export async function searchOpenMeteoLocations(
  query: string
): Promise<LocationSuggestion[]> {
  const trimmed = query.trim();
  if (trimmed.length < 2) return [];

  const baseUrl = process.env.OPEN_METEO_GEOCODING_URL || DEFAULT_GEOCODING_URL;
  const params = new URLSearchParams({
    name: trimmed,
    count: "8",
    language: "vi",
    format: "json",
  });

  const raw = await fetchJsonWithHandling<OpenMeteoGeocodingRaw>(
    `${baseUrl}?${params.toString()}`,
    { next: { revalidate: 3600 } }
  );

  if (!raw || !Array.isArray(raw.results)) {
    return [];
  }

  const suggestions: LocationSuggestion[] = [];
  for (const item of raw.results as OpenMeteoGeoResultRaw[]) {
    const name = safeString(item.name);
    const latitude = safeNumber(item.latitude);
    const longitude = safeNumber(item.longitude);
    if (!name || latitude === null || longitude === null) continue;

    const idVal =
      typeof item.id === "number" || typeof item.id === "string"
        ? String(item.id)
        : `${latitude.toFixed(3)},${longitude.toFixed(3)}`;

    suggestions.push({
      id: idVal,
      name,
      country: safeString(item.country) ?? undefined,
      countryCode: safeString(item.country_code) ?? undefined,
      admin1: safeString(item.admin1) ?? undefined,
      latitude,
      longitude,
      timezone: safeString(item.timezone) ?? undefined,
    });
  }

  return suggestions;
}

interface NominatimReverseRaw {
  name?: unknown;
  display_name?: unknown;
  address?: {
    city?: unknown;
    town?: unknown;
    village?: unknown;
    suburb?: unknown;
    city_district?: unknown;
    state?: unknown;
    province?: unknown;
    country?: unknown;
    country_code?: unknown;
  };
}

export async function reverseGeocodeCoordinates(
  latitude: number,
  longitude: number
): Promise<LocationSuggestion> {
  const fallback: LocationSuggestion = {
    id: `geo-${latitude.toFixed(4)}-${longitude.toFixed(4)}`,
    name: "Vị trí hiện tại",
    admin1: `${latitude.toFixed(2)}°, ${longitude.toFixed(2)}°`,
    latitude,
    longitude,
  };

  try {
    const baseUrl = process.env.NOMINATIM_REVERSE_URL || DEFAULT_REVERSE_URL;
    const params = new URLSearchParams({
      format: "jsonv2",
      lat: latitude.toFixed(5),
      lon: longitude.toFixed(5),
      "accept-language": "vi",
      zoom: "10",
    });

    const raw = await fetchJsonWithHandling<NominatimReverseRaw>(
      `${baseUrl}?${params.toString()}`,
      {
        headers: {
          "User-Agent": "ModernWeatherApp/1.0 (https://vercel.com)",
        },
        next: { revalidate: 3600 },
      }
    );

    const addr = raw?.address;
    const primaryName =
      safeString(addr?.city) ||
      safeString(addr?.town) ||
      safeString(addr?.village) ||
      safeString(addr?.city_district) ||
      safeString(addr?.suburb) ||
      safeString(addr?.state) ||
      safeString(raw?.name);

    const admin1 = safeString(addr?.state) || safeString(addr?.province) || undefined;
    const country = safeString(addr?.country) || undefined;
    const countryCode = safeString(addr?.country_code)?.toUpperCase();

    if (!primaryName) return fallback;

    return {
      id: fallback.id,
      name: primaryName,
      admin1: admin1 && admin1 !== primaryName ? admin1 : undefined,
      country,
      countryCode,
      latitude,
      longitude,
    };
  } catch {
    return fallback;
  }
}
