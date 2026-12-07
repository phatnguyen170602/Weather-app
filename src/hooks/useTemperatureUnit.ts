"use client";

import { useCallback, useSyncExternalStore } from "react";
import { STORAGE_KEYS } from "@/lib/constants";
import type { TemperatureUnit } from "@/types/weather";

const UNIT_EVENT = "weather-app:unit-change";

function subscribe(callback: () => void): () => void {
  const handler = () => callback();
  window.addEventListener("storage", handler);
  window.addEventListener(UNIT_EVENT, handler);
  return () => {
    window.removeEventListener("storage", handler);
    window.removeEventListener(UNIT_EVENT, handler);
  };
}

function getSnapshot(): TemperatureUnit {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.unit);
    return raw === "F" ? "F" : "C";
  } catch {
    return "C";
  }
}

function getServerSnapshot(): TemperatureUnit {
  return "C";
}

export function useTemperatureUnit(): [
  TemperatureUnit,
  (unit: TemperatureUnit) => void
] {
  const unit = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const setUnit = useCallback((nextUnit: TemperatureUnit) => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.unit, nextUnit);
      window.dispatchEvent(new Event(UNIT_EVENT));
    } catch {
      // Ignore storage quota or privacy mode errors
    }
  }, []);

  return [unit, setUnit];
}
