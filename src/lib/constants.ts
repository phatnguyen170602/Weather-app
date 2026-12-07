import type { LocationSuggestion } from "@/types/weather";

export const DEFAULT_LOCATION: LocationSuggestion = {
  id: "1581130",
  name: "Hà Nội",
  country: "Việt Nam",
  countryCode: "VN",
  admin1: "Hà Nội",
  latitude: 21.0245,
  longitude: 105.8412,
  timezone: "Asia/Bangkok",
};

export const POPULAR_LOCATIONS: LocationSuggestion[] = [
  DEFAULT_LOCATION,
  {
    id: "1566083",
    name: "TP. Hồ Chí Minh",
    country: "Việt Nam",
    countryCode: "VN",
    admin1: "TP. Hồ Chí Minh",
    latitude: 10.823,
    longitude: 106.6296,
    timezone: "Asia/Bangkok",
  },
  {
    id: "1583992",
    name: "Đà Nẵng",
    country: "Việt Nam",
    countryCode: "VN",
    admin1: "Đà Nẵng",
    latitude: 16.0678,
    longitude: 108.2208,
    timezone: "Asia/Bangkok",
  },
  {
    id: "1850147",
    name: "Tokyo",
    country: "Nhật Bản",
    countryCode: "JP",
    admin1: "Tokyo",
    latitude: 35.6895,
    longitude: 139.6917,
    timezone: "Asia/Tokyo",
  },
  {
    id: "2643743",
    name: "London",
    country: "Vương quốc Anh",
    countryCode: "GB",
    admin1: "Greater London",
    latitude: 51.5085,
    longitude: -0.1257,
    timezone: "Europe/London",
  },
];

/** Auto-refresh every 10 minutes to stay near real-time without spamming Open-Meteo. */
export const AUTO_REFRESH_INTERVAL_MS = 10 * 60 * 1000;

/** Minimum gap between automatic refreshes when returning to a background tab. */
export const MIN_AUTO_REFRESH_GAP_MS = 60 * 1000;

export const STORAGE_KEYS = {
  unit: "weather-app:temperature-unit",
  lastLocation: "weather-app:last-location",
  theme: "weather-app:theme-mode",
  favorites: "weather-app:favorites",
} as const;
