"use client";

import { useCallback, useSyncExternalStore } from "react";
import { STORAGE_KEYS } from "@/lib/constants";
import type { LocationSuggestion } from "@/types/weather";

const FAVORITES_EVENT = "weather-app:favorites-change";

function locationsEqual(a: LocationSuggestion, b: LocationSuggestion): boolean {
  // Ưu tiên so sánh bằng định danh ổn định (id). Nếu thiếu id, so sánh tọa độ.
  if (a.id && b.id && a.id === b.id) return true;
  return (
    Number.isFinite(a.latitude) &&
    Number.isFinite(a.longitude) &&
    Number.isFinite(b.latitude) &&
    Number.isFinite(b.longitude) &&
    a.latitude === b.latitude &&
    a.longitude === b.longitude
  );
}

function parseFavorites(raw: string | null): LocationSuggestion[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is LocationSuggestion =>
        typeof item?.name === "string" &&
        typeof item?.latitude === "number" &&
        typeof item?.longitude === "number" &&
        Number.isFinite(item.latitude) &&
        Number.isFinite(item.longitude)
    );
  } catch {
    return [];
  }
}

function subscribe(callback: () => void): () => void {
  // SSR: window chưa được định nghĩa
  if (typeof window === "undefined") {
    return () => {};
  }
  const handler = () => callback();
  window.addEventListener("storage", handler);
  window.addEventListener(FAVORITES_EVENT, handler);
  return () => {
    window.removeEventListener("storage", handler);
    window.removeEventListener(FAVORITES_EVENT, handler);
  };
}

let lastRaw: string | null = null;
let lastSnapshot: LocationSuggestion[] = [];

function getSnapshot(): LocationSuggestion[] {
  // SSR: window chưa được định nghĩa, trả về mảng rỗng
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.favorites);
    // Trả về cùng tham chiếu mảng nếu dữ liệu không đổi, tránh infinite loop trong React 19
    if (raw === lastRaw) {
      return lastSnapshot;
    }
    const parsed = parseFavorites(raw);
    lastRaw = raw;
    lastSnapshot = parsed;
    return parsed;
  } catch {
    return [];
  }
}

// Trả về tham chiếu mảng ổn định để tránh infinite loop trong React 19 dev mode
const EMPTY_SERVER_SNAPSHOT: LocationSuggestion[] = [];

function getServerSnapshot(): LocationSuggestion[] {
  return EMPTY_SERVER_SNAPSHOT;
}

export function useFavorites(): [
  LocationSuggestion[],
  (location: LocationSuggestion) => void,
  (location: LocationSuggestion) => boolean
] {
  const favorites = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const toggleFavorite = useCallback(
    (location: LocationSuggestion) => {
      // SSR: window chưa được định nghĩa
      if (typeof window === "undefined") return;
      try {
        const exists = favorites.some((fav) => locationsEqual(fav, location));
        let next: LocationSuggestion[];
        if (exists) {
          next = favorites.filter((fav) => !locationsEqual(fav, location));
        } else {
          next = [...favorites, location];
        }
        window.localStorage.setItem(STORAGE_KEYS.favorites, JSON.stringify(next));
        window.dispatchEvent(new Event(FAVORITES_EVENT));
      } catch {
        // Ignore storage quota or privacy mode errors
      }
    },
    [favorites]
  );

  const isFavorite = useCallback(
    (location: LocationSuggestion) => {
      return favorites.some((fav) => locationsEqual(fav, location));
    },
    [favorites]
  );

  return [favorites, toggleFavorite, isFavorite];
}