"use client";

import { useCallback, useEffect, useSyncExternalStore } from "react";
import { STORAGE_KEYS } from "@/lib/constants";
import type { ThemeMode } from "@/types/weather";

const THEME_EVENT = "weather-app:theme-change";

function subscribe(callback: () => void): () => void {
  const handler = () => callback();
  const media = window.matchMedia("(prefers-color-scheme: light)");
  window.addEventListener("storage", handler);
  window.addEventListener(THEME_EVENT, handler);
  media.addEventListener("change", handler);
  return () => {
    window.removeEventListener("storage", handler);
    window.removeEventListener(THEME_EVENT, handler);
    media.removeEventListener("change", handler);
  };
}

function getSnapshot(): ThemeMode {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.theme);
    if (raw === "light" || raw === "dark") {
      return raw;
    }
    return window.matchMedia("(prefers-color-scheme: light)").matches
      ? "light"
      : "dark";
  } catch {
    return "dark";
  }
}

function getServerSnapshot(): ThemeMode {
  return "dark";
}

function applyThemeToDocument(theme: ThemeMode): void {
  const root = document.documentElement;
  root.classList.toggle("dark", theme === "dark");
  root.style.colorScheme = theme;
}

export function useThemeMode(): [ThemeMode, (theme: ThemeMode) => void] {
  const theme = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  useEffect(() => {
    applyThemeToDocument(theme);
  }, [theme]);

  const setTheme = useCallback((nextTheme: ThemeMode) => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.theme, nextTheme);
    } catch {
      // Ignore storage quota or privacy mode errors
    }
    applyThemeToDocument(nextTheme);
    window.dispatchEvent(new Event(THEME_EVENT));
  }, []);

  return [theme, setTheme];
}
