"use client";

import type { ThemeMode } from "@/types/weather";

interface ThemeToggleProps {
  theme: ThemeMode;
  onChange: (theme: ThemeMode) => void;
}

export function ThemeToggle({ theme, onChange }: ThemeToggleProps) {
  const isDark = theme === "dark";

  return (
    <div
      role="group"
      aria-label="Chọn giao diện sáng hoặc tối"
      className="inline-flex items-center rounded-xl border border-slate-200/80 bg-white/75 p-1 shadow-sm backdrop-blur-md dark:border-white/20 dark:bg-slate-900/60"
    >
      <button
        type="button"
        onClick={() => onChange("light")}
        aria-pressed={!isDark}
        aria-label="Chế độ sáng"
        title="Chế độ sáng"
        className={`inline-flex items-center justify-center rounded-lg px-2.5 py-2 transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 dark:focus-visible:outline-sky-300 ${
          !isDark
            ? "bg-slate-900 text-white shadow-sm"
            : "text-slate-300 hover:bg-white/10 hover:text-white"
        }`}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          className="h-4 w-4"
        >
          <circle cx="12" cy="12" r="4" />
          <path
            d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"
            strokeLinecap="round"
          />
        </svg>
      </button>

      <button
        type="button"
        onClick={() => onChange("dark")}
        aria-pressed={isDark}
        aria-label="Chế độ tối"
        title="Chế độ tối"
        className={`inline-flex items-center justify-center rounded-lg px-2.5 py-2 transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 dark:focus-visible:outline-sky-300 ${
          isDark
            ? "bg-white text-slate-950 shadow-sm"
            : "text-slate-700 hover:bg-slate-900/5 hover:text-slate-950"
        }`}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          className="h-4 w-4"
        >
          <path
            d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
    </div>
  );
}
