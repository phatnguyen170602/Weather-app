"use client";

import { useEffect, useId, useRef, useState } from "react";
import { searchLocations, WeatherClientError } from "@/lib/weather-api";
import type { LocationSuggestion } from "@/types/weather";

interface SearchBarProps {
  selectedLocationId?: string;
  onSelectLocation: (location: LocationSuggestion) => void;
  favorites: LocationSuggestion[];
  onSelectFavorite: (location: LocationSuggestion) => void;
}

export function SearchBar({
  selectedLocationId,
  onSelectLocation,
  favorites,
  onSelectFavorite,
}: SearchBarProps) {
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<LocationSuggestion[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listboxId = useId();
  const inputId = useId();

  useEffect(() => {
    const handlePointerDown = (event: PointerEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      return;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setIsSearching(true);
      setSearchError(null);
      try {
        const results = await searchLocations(trimmed, controller.signal);
        setSuggestions(results);
        setHasSearched(true);
        setIsOpen(true);
        setHighlightedIndex(results.length > 0 ? 0 : -1);
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }
        const message =
          error instanceof WeatherClientError
            ? error.message
            : "Không thể tìm kiếm địa điểm lúc này.";
        setSearchError(message);
        setSuggestions([]);
        setHasSearched(true);
        setIsOpen(true);
      } finally {
        if (!controller.signal.aborted) {
          setIsSearching(false);
        }
      }
    }, 350);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  const handleChoose = (location: LocationSuggestion) => {
    onSelectLocation(location);
    setQuery("");
    setSuggestions([]);
    setHasSearched(false);
    setIsOpen(false);
    setHighlightedIndex(-1);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Escape") {
      setIsOpen(false);
      setHighlightedIndex(-1);
      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (!isOpen && (suggestions.length > 0 || hasSearched)) {
        setIsOpen(true);
      }
      if (suggestions.length > 0) {
        setHighlightedIndex((prev) =>
          prev < suggestions.length - 1 ? prev + 1 : 0
        );
      }
      return;
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      if (suggestions.length > 0) {
        setHighlightedIndex((prev) =>
          prev > 0 ? prev - 1 : suggestions.length - 1
        );
      }
      return;
    }

    if (event.key === "Enter" && isOpen && suggestions.length > 0) {
      event.preventDefault();
      const target =
        highlightedIndex >= 0 && highlightedIndex < suggestions.length
          ? suggestions[highlightedIndex]
          : suggestions[0];
      if (target) {
        handleChoose(target);
      }
    }
  };

  const activeDescendantId =
    isOpen && highlightedIndex >= 0 && suggestions[highlightedIndex]
      ? `${listboxId}-option-${highlightedIndex}`
      : undefined;

  return (
    <div ref={containerRef} className="w-full space-y-2.5">
      <div className="relative">
        <label htmlFor={inputId} className="sr-only">
          Tìm kiếm thành phố hoặc địa điểm
        </label>
        <div className="relative flex items-center">
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="pointer-events-none absolute left-3.5 h-4 w-4 text-slate-400 dark:text-slate-300"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" strokeLinecap="round" />
          </svg>

          <input
            ref={inputRef}
            id={inputId}
            type="text"
            value={query}
            onChange={(e) => {
              const nextValue = e.target.value;
              setQuery(nextValue);
              if (nextValue.trim().length >= 2) {
                setIsOpen(true);
              } else {
                setSuggestions([]);
                setSearchError(null);
                setHasSearched(false);
                setIsSearching(false);
                setHighlightedIndex(-1);
                setIsOpen(false);
              }
            }}
            onFocus={() => {
              if (query.trim().length >= 2 && (hasSearched || suggestions.length > 0)) {
                setIsOpen(true);
              }
            }}
            onKeyDown={handleKeyDown}
            placeholder="Tìm thành phố (ví dụ: Hà Nội, Đà Lạt, Tokyo...)"
            role="combobox"
            aria-autocomplete="list"
            aria-expanded={isOpen}
            aria-controls={listboxId}
            aria-activedescendant={activeDescendantId}
            aria-label="Tìm kiếm thành phố"
            autoComplete="off"
            className="w-full rounded-2xl border border-slate-200/80 bg-white/80 py-3 pl-10 pr-20 text-sm text-slate-900 placeholder:text-slate-400 shadow-sm backdrop-blur-md transition focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/30 dark:border-white/20 dark:bg-slate-900/65 dark:text-white dark:placeholder:text-slate-400 dark:focus:border-sky-300 dark:focus:ring-sky-300/40"
          />

          <div className="absolute right-3 flex items-center gap-1.5">
            {isSearching && (
              <span
                role="status"
                aria-label="Đang tìm kiếm"
                className="h-4 w-4 animate-spin rounded-full border-2 border-slate-300 border-t-slate-700 dark:border-slate-400 dark:border-t-white"
              />
            )}
            {query.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setSuggestions([]);
                  setHasSearched(false);
                  setSearchError(null);
                  setIsOpen(false);
                  inputRef.current?.focus();
                }}
                aria-label="Xóa từ khóa tìm kiếm"
                className="rounded-lg px-2 py-1 text-xs font-medium text-slate-600 transition hover:bg-slate-900/5 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white dark:focus-visible:outline-sky-300"
              >
                Xóa
              </button>
            )}
          </div>
        </div>

        {isOpen && (
          <div
            id={listboxId}
            role="listbox"
            aria-label="Gợi ý địa điểm"
            className="absolute z-30 mt-2 max-h-80 w-full overflow-y-auto rounded-2xl border border-slate-200/90 bg-white/95 p-1.5 shadow-xl backdrop-blur-xl dark:border-white/20 dark:bg-slate-900/95 dark:shadow-2xl"
          >
            {searchError && (
              <div className="px-3.5 py-3 text-sm text-rose-700 dark:text-rose-200">
                {searchError}
              </div>
            )}

            {!searchError &&
              (isSearching || !hasSearched) &&
              suggestions.length === 0 && (
                <div className="px-3.5 py-3 text-sm text-slate-600 dark:text-slate-300">
                  Đang tìm kiếm địa điểm...
                </div>
              )}

            {!searchError &&
              !isSearching &&
              hasSearched &&
              suggestions.length === 0 && (
                <div className="px-3.5 py-4 text-center text-sm text-slate-600 dark:text-slate-300">
                  Không tìm thấy địa điểm nào khớp với &ldquo;{query.trim()}
                  &rdquo;. Hãy thử tên thành phố khác (không dấu hoặc tiếng Anh).
                </div>
              )}

            {!searchError &&
              suggestions.map((item, idx) => {
                const isHighlighted = idx === highlightedIndex;
                const region = [item.admin1, item.country]
                  .filter(Boolean)
                  .join(", ");

                return (
                  <button
                    key={item.id}
                    id={`${listboxId}-option-${idx}`}
                    type="button"
                    role="option"
                    aria-selected={isHighlighted}
                    onMouseEnter={() => setHighlightedIndex(idx)}
                    onClick={() => handleChoose(item)}
                    className={`flex w-full items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-left transition ${
                      isHighlighted
                        ? "bg-sky-500/15 text-slate-950 dark:bg-sky-400/20 dark:text-white"
                        : "text-slate-800 hover:bg-slate-900/5 dark:text-slate-100 dark:hover:bg-white/10"
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                        {item.name}
                      </p>
                      {region && (
                        <p className="truncate text-xs text-slate-500 dark:text-slate-300">
                          {region}
                        </p>
                      )}
                    </div>
                    <span className="shrink-0 font-mono text-[11px] text-slate-400 dark:text-slate-400">
                      {item.latitude.toFixed(2)}°, {item.longitude.toFixed(2)}°
                    </span>
                  </button>
                );
              })}
          </div>
        )}
      </div>

      <div
        aria-label="Địa điểm yêu thích"
        className="flex flex-wrap items-center gap-1.5"
      >
        {favorites.length === 0 ? (
          <p className="mr-1 text-xs font-medium text-slate-500 dark:text-slate-400">
            Chưa có địa điểm yêu thích — nhấn ☆ để lưu thành phố này
          </p>
        ) : (
          <>
            <span className="mr-1 text-xs font-medium text-slate-600 dark:text-slate-300">
              Địa điểm yêu thích:
            </span>
            {favorites.map((city) => {
              const isCurrent = selectedLocationId === city.id;
              return (
                <button
                  key={city.id}
                  type="button"
                  onClick={() => onSelectFavorite(city)}
                  aria-pressed={isCurrent}
                  className={`rounded-full border px-3 py-1 text-xs font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 dark:focus-visible:outline-sky-300 ${
                    isCurrent
                      ? "border-sky-500/50 bg-sky-500/15 text-sky-900 dark:border-sky-300/60 dark:bg-sky-400/25 dark:text-white"
                      : "border-slate-200/80 bg-white/70 text-slate-700 hover:bg-white hover:text-slate-950 dark:border-white/15 dark:bg-white/10 dark:text-slate-200 dark:hover:bg-white/20 dark:hover:text-white"
                  }`}
                >
                  {city.name}
                </button>
              );
            })}
          </>
        )}
      </div>
    </div>
  );
}
