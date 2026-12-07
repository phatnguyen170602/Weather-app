export type TemperatureUnit = "C" | "F";

export type ThemeMode = "dark" | "light";

export type WeatherConditionGroup =
  | "clear-day"
  | "clear-night"
  | "partly-cloudy"
  | "cloudy"
  | "fog"
  | "drizzle"
  | "rain"
  | "snow"
  | "thunderstorm";

export interface LocationSuggestion {
  id: string;
  name: string;
  country?: string;
  countryCode?: string;
  admin1?: string;
  latitude: number;
  longitude: number;
  timezone?: string;
}

export interface CurrentWeather {
  temperatureC: number | null;
  apparentTemperatureC: number | null;
  humidity: number | null;
  windSpeedKmh: number | null;
  uvIndex: number | null;
  weatherCode: number | null;
  isDay: boolean;
  precipitationMm: number | null;
  observedAt: string | null;
}

export interface HourlyForecastItem {
  time: string;
  temperatureC: number | null;
  apparentTemperatureC: number | null;
  precipitationProbability: number | null;
  weatherCode: number | null;
  windSpeedKmh: number | null;
  uvIndex: number | null;
  isDay: boolean;
}

export interface DailyForecastItem {
  date: string;
  weatherCode: number | null;
  tempMaxC: number | null;
  tempMinC: number | null;
  precipitationProbabilityMax: number | null;
  uvIndexMax: number | null;
  windSpeedMaxKmh: number | null;
  sunrise: string | null;
  sunset: string | null;
}

export interface WeatherData {
  location: LocationSuggestion;
  timezone: string;
  timezoneAbbreviation: string;
  current: CurrentWeather;
  hourly: HourlyForecastItem[];
  daily: DailyForecastItem[];
  fetchedAt: string;
}

export type WeatherErrorCode =
  | "NETWORK_ERROR"
  | "RATE_LIMIT"
  | "NOT_FOUND"
  | "INVALID_RESPONSE"
  | "TIMEOUT"
  | "LOCATION_DENIED"
  | "LOCATION_UNAVAILABLE"
  | "LOCATION_TIMEOUT"
  | "LOCATION_UNSUPPORTED"
  | "UNKNOWN";

export interface ApiErrorPayload {
  error: string;
  code: WeatherErrorCode;
  retryAfterSeconds?: number;
}
