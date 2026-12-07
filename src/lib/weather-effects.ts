export type WeatherEffectType =
  | "sunny"
  | "clear-night"
  | "cloudy"
  | "rain"
  | "thunderstorm"
  | "snow"
  | "fog"
  | "none";

export type WeatherEffectIntensity = "light" | "normal" | "heavy";

export interface WeatherEffectConfig {
  type: WeatherEffectType;
  intensity: WeatherEffectIntensity;
  isPartlyCloudy: boolean;
}

const STATIC_EFFECT: WeatherEffectConfig = {
  type: "none",
  intensity: "normal",
  isPartlyCloudy: false,
};

/**
 * Maps an Open-Meteo WMO weather code and day/night flag to a background
 * animation effect configuration. Returns "none" for missing or unknown codes
 * so loading, error, and unrecognized states render a clean static background.
 */
export function getWeatherEffect(
  weatherCode: number | null | undefined,
  isDay = true
): WeatherEffectConfig {
  if (
    weatherCode === null ||
    weatherCode === undefined ||
    !Number.isFinite(weatherCode)
  ) {
    return STATIC_EFFECT;
  }

  switch (weatherCode) {
    case 0:
      return isDay
        ? { type: "sunny", intensity: "normal", isPartlyCloudy: false }
        : { type: "clear-night", intensity: "normal", isPartlyCloudy: false };

    case 1:
    case 2:
      return isDay
        ? { type: "sunny", intensity: "light", isPartlyCloudy: true }
        : { type: "cloudy", intensity: "light", isPartlyCloudy: true };

    case 3:
      return { type: "cloudy", intensity: "normal", isPartlyCloudy: false };

    case 45:
    case 48:
      return {
        type: "fog",
        intensity: weatherCode === 48 ? "heavy" : "normal",
        isPartlyCloudy: false,
      };

    case 51:
    case 53:
    case 55:
    case 56:
    case 57:
    case 61:
    case 80:
      return { type: "rain", intensity: "light", isPartlyCloudy: false };

    case 63:
    case 66:
    case 81:
      return { type: "rain", intensity: "normal", isPartlyCloudy: false };

    case 65:
    case 67:
    case 82:
      return { type: "rain", intensity: "heavy", isPartlyCloudy: false };

    case 71:
    case 77:
    case 85:
      return { type: "snow", intensity: "light", isPartlyCloudy: false };

    case 73:
      return { type: "snow", intensity: "normal", isPartlyCloudy: false };

    case 75:
    case 86:
      return { type: "snow", intensity: "heavy", isPartlyCloudy: false };

    case 95:
    case 96:
    case 99:
      return {
        type: "thunderstorm",
        intensity: weatherCode === 99 ? "heavy" : "normal",
        isPartlyCloudy: false,
      };

    default:
      return STATIC_EFFECT;
  }
}
