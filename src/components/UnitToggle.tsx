"use client";

import type { TemperatureUnit } from "@/types/weather";

interface UnitToggleProps {
  unit: TemperatureUnit;
  onChange: (unit: TemperatureUnit) => void;
}

export function UnitToggle({ unit, onChange }: UnitToggleProps) {
  return (
    <div
      role="group"
      aria-label="Chọn đơn vị nhiệt độ"
      className="inline-flex items-center rounded-xl border border-slate-200/80 bg-white/75 p-1 shadow-sm backdrop-blur-md dark:border-white/20 dark:bg-slate-900/60"
    >
      {(["C", "F"] as const).map((option) => {
        const active = unit === option;
        return (
          <button
            key={option}
            type="button"
            onClick={() => onChange(option)}
            aria-pressed={active}
            aria-label={option === "C" ? "Hiển thị độ C" : "Hiển thị độ F"}
            className={`rounded-lg px-3 py-1.5 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 dark:focus-visible:outline-sky-300 ${
              active
                ? "bg-slate-900 text-white shadow-sm dark:bg-white dark:text-slate-950"
                : "text-slate-700 hover:bg-slate-900/5 hover:text-slate-950 dark:text-slate-200 dark:hover:bg-white/10 dark:hover:text-white"
            }`}
          >
            °{option}
          </button>
        );
      })}
    </div>
  );
}
