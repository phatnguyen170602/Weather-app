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
      className="inline-flex items-center rounded-xl border border-white/20 bg-slate-900/60 p-1 backdrop-blur-md"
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
            className={`rounded-lg px-3 py-1.5 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300 ${
              active
                ? "bg-white text-slate-950 shadow-sm"
                : "text-slate-200 hover:bg-white/10 hover:text-white"
            }`}
          >
            °{option}
          </button>
        );
      })}
    </div>
  );
}
