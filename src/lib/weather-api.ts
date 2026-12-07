import type {
  ApiErrorPayload,
  LocationSuggestion,
  WeatherData,
  WeatherErrorCode,
} from "@/types/weather";

export class WeatherClientError extends Error {
  readonly code: WeatherErrorCode;
  readonly retryAfterSeconds?: number;

  constructor(
    message: string,
    code: WeatherErrorCode,
    retryAfterSeconds?: number
  ) {
    super(message);
    this.name = "WeatherClientError";
    this.code = code;
    this.retryAfterSeconds = retryAfterSeconds;
  }
}

async function requestJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  let response: Response;
  try {
    response = await fetch(url, {
      method: "GET",
      signal,
      headers: {
        Accept: "application/json",
      },
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw error;
    }
    throw new WeatherClientError(
      "Mất kết nối mạng hoặc không thể liên hệ máy chủ.",
      "NETWORK_ERROR"
    );
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    throw new WeatherClientError(
      "Phản hồi từ máy chủ không đúng định dạng.",
      "INVALID_RESPONSE"
    );
  }

  if (!response.ok) {
    const errPayload = payload as Partial<ApiErrorPayload>;
    throw new WeatherClientError(
      errPayload?.error || `Đã xảy ra lỗi (${response.status}).`,
      errPayload?.code || (response.status === 429 ? "RATE_LIMIT" : "UNKNOWN"),
      errPayload?.retryAfterSeconds
    );
  }

  return payload as T;
}

export async function fetchWeatherForLocation(
  location: LocationSuggestion,
  options: { fresh?: boolean; signal?: AbortSignal } = {}
): Promise<WeatherData> {
  const params = new URLSearchParams({
    lat: String(location.latitude),
    lon: String(location.longitude),
    id: location.id,
    name: location.name,
  });

  if (location.country) params.set("country", location.country);
  if (location.countryCode) params.set("countryCode", location.countryCode);
  if (location.admin1) params.set("admin1", location.admin1);
  if (location.timezone) params.set("timezone", location.timezone);
  if (options.fresh) params.set("fresh", "1");

  return requestJson<WeatherData>(
    `/api/weather?${params.toString()}`,
    options.signal
  );
}

export async function searchLocations(
  query: string,
  signal?: AbortSignal
): Promise<LocationSuggestion[]> {
  const params = new URLSearchParams({ q: query.trim() });
  const data = await requestJson<{ results: LocationSuggestion[] }>(
    `/api/geocode?${params.toString()}`,
    signal
  );
  return Array.isArray(data.results) ? data.results : [];
}

export async function resolveCoordinatesLocation(
  latitude: number,
  longitude: number,
  signal?: AbortSignal
): Promise<LocationSuggestion> {
  const params = new URLSearchParams({
    lat: String(latitude),
    lon: String(longitude),
  });
  return requestJson<LocationSuggestion>(
    `/api/reverse-geocode?${params.toString()}`,
    signal
  );
}
