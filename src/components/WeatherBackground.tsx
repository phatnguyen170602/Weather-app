"use client";

import { useEffect, useState, useSyncExternalStore, type CSSProperties } from "react";
import {
  getWeatherEffect,
  type WeatherEffectConfig,
  type WeatherEffectIntensity,
} from "@/lib/weather-effects";

interface WeatherBackgroundProps {
  weatherCode: number | null | undefined;
  isDay: boolean;
  isReady: boolean;
}

type CssVarsStyle = CSSProperties & Record<`--${string}`, string | number>;

function subscribeReducedMotion(callback: () => void): () => void {
  const media = window.matchMedia("(prefers-reduced-motion: reduce)");
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
}

function getReducedMotionSnapshot(): boolean {
  try {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return false;
  }
}

function getReducedMotionServerSnapshot(): boolean {
  return false;
}

function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot
  );
}

/** Phát hiện màn hình nhỏ để giảm số hạt, giữ hoạt động mượt trên điện thoại. */
function useIsMobile(): boolean {
  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 640);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);
  return isMobile;
}

function getParticleCount(
  intensity: WeatherEffectIntensity,
  counts: { light: number; normal: number; heavy: number },
  isMobile: boolean
): number {
  const base = counts[intensity];
  return isMobile ? Math.floor(base * 0.55) : base;
}

/* ========================= Mưa: nhiều hạt, lớp sợi dài, phủ toàn màn hình ========================= */
interface RainDropSpec {
  id: number;
  leftPct: number;
  topPct: number;
  heightPx: number;
  durationSec: number;
  delaySec: number;
  opacity: number;
}

const RAIN_DROPS: RainDropSpec[] = Array.from({ length: 56 }, (_, i) => ({
  id: i,
  leftPct: (i * 7.3 + ((i % 3) * 2.1)) % 100,
  // Bắt đầu ở phần trên (0-28%) để sợi mưa rải đều từ trên xuống dưới toàn màn hình
  topPct: (i * 9.1 + 3) % 28,
  heightPx: 20 + (i % 6) * 10,
  durationSec: 1.0 + (i % 6) * 0.2,
  delaySec: -((i * 0.5) % 2.4),
  opacity: 0.4 + (i % 4) * 0.1,
}));

interface SnowFlakeSpec {
  id: number;
  leftPct: number;
  topPct: number;
  sizePx: number;
  durationSec: number;
  delaySec: number;
  driftPx: number;
  opacity: number;
}

const SNOW_FLAKES: SnowFlakeSpec[] = Array.from({ length: 52 }, (_, i) => ({
  id: i,
  leftPct: (i * 7.7 + ((i % 4) * 1.5)) % 100,
  topPct: (i * 10.3 + 4) % 30,
  sizePx: 2.5 + (i % 6) * 1.1,
  durationSec: 8 + (i % 7) * 1.8,
  delaySec: -((i * 1.4) % 10),
  driftPx: (i % 2 === 0 ? 1 : -1) * (10 + (i % 5) * 9),
  opacity: 0.55 + (i % 4) * 0.12,
}));

interface CloudSpec {
  id: number;
  topPct: number;
  widthPx: number;
  heightPx: number;
  durationSec: number;
  delaySec: number;
  opacityClass: string;
}

const CLOUDS: CloudSpec[] = [
  { id: 0, topPct: 2, widthPx: 400, heightPx: 130, durationSec: 62, delaySec: -18, opacityClass: "bg-white/60 dark:bg-slate-300/10" },
  { id: 1, topPct: 24, widthPx: 480, heightPx: 150, durationSec: 78, delaySec: -44, opacityClass: "bg-slate-200/55 dark:bg-slate-400/8" },
  { id: 2, topPct: 46, widthPx: 360, heightPx: 110, durationSec: 54, delaySec: -30, opacityClass: "bg-white/50 dark:bg-slate-300/10" },
  { id: 3, topPct: 68, widthPx: 440, heightPx: 140, durationSec: 70, delaySec: -52, opacityClass: "bg-slate-200/45 dark:bg-slate-400/8" },
  { id: 4, topPct: 12, widthPx: 320, heightPx: 95, durationSec: 50, delaySec: -10, opacityClass: "bg-white/55 dark:bg-slate-300/10" },
  { id: 5, topPct: 56, widthPx: 380, heightPx: 120, durationSec: 60, delaySec: -36, opacityClass: "bg-slate-200/50 dark:bg-slate-400/9" },
];

interface StarSpec {
  id: number;
  leftPct: number;
  topPct: number;
  sizePx: number;
  durationSec: number;
  delaySec: number;
}

const STARS: StarSpec[] = Array.from({ length: 48 }, (_, i) => ({
  id: i,
  leftPct: (i * 11.9 + 4) % 96 + 2,
  topPct: (i * 13.1 + 5) % 88 + 4,
  sizePx: i % 5 === 0 ? 3 : i % 7 === 0 ? 2.5 : 2,
  durationSec: 4 + (i % 5) * 1.3,
  delaySec: -((i * 0.9) % 5.5),
}));

function RainLayer({
  intensity,
  isMobile,
}: {
  intensity: WeatherEffectIntensity;
  isMobile: boolean;
}) {
  const count = getParticleCount(
    intensity,
    { light: 18, normal: 32, heavy: 56 },
    isMobile
  );
  const drops = RAIN_DROPS.slice(0, count);

  return (
    <div className="absolute inset-0">
      {drops.map((drop) => {
        const style: CssVarsStyle = {
          left: `${drop.leftPct}%`,
          top: `${drop.topPct}%`,
          height: `${drop.heightPx}px`,
          "--duration": `${drop.durationSec}s`,
          "--delay": `${drop.delaySec}s`,
          "--drop-opacity": drop.opacity,
        };
        return (
          <span
            key={drop.id}
            style={style}
            className="weather-anim-rain absolute w-[1.5px] rounded-full bg-gradient-to-b from-transparent via-sky-600/60 to-sky-700/80 dark:via-sky-300/55 dark:to-sky-200/80"
          />
        );
      })}
    </div>
  );
}

function SnowLayer({
  intensity,
  isMobile,
}: {
  intensity: WeatherEffectIntensity;
  isMobile: boolean;
}) {
  const count = getParticleCount(
    intensity,
    { light: 18, normal: 30, heavy: 52 },
    isMobile
  );
  const flakes = SNOW_FLAKES.slice(0, count);

  return (
    <div className="absolute inset-0">
      {flakes.map((flake) => {
        const style: CssVarsStyle = {
          left: `${flake.leftPct}%`,
          top: `${flake.topPct}%`,
          width: `${flake.sizePx}px`,
          height: `${flake.sizePx}px`,
          "--duration": `${flake.durationSec}s`,
          "--delay": `${flake.delaySec}s`,
          "--snow-drift": `${flake.driftPx}px`,
          "--flake-opacity": flake.opacity,
        };
        return (
          <span
            key={flake.id}
            style={style}
            className="weather-anim-snow absolute rounded-full bg-white/95 shadow-[0_0_6px_rgba(14,165,233,0.35)] dark:bg-sky-100/85 dark:shadow-[0_0_6px_rgba(255,255,255,0.35)]"
          />
        );
      })}
    </div>
  );
}

function CloudLayer({ count = 6 }: { count?: number }) {
  const clouds = CLOUDS.slice(0, count);

  return (
    <div className="absolute inset-0">
      {clouds.map((cloud) => {
        const style: CssVarsStyle = {
          top: `${cloud.topPct}%`,
          width: `${cloud.widthPx}px`,
          height: `${cloud.heightPx}px`,
          "--duration": `${cloud.durationSec}s`,
          "--delay": `${cloud.delaySec}s`,
        };
        return (
          <div
            key={cloud.id}
            style={style}
            className={`weather-anim-cloud absolute left-0 rounded-full blur-3xl ${cloud.opacityClass}`}
          />
        );
      })}
    </div>
  );
}

function FogLayer({
  intensity,
  isMobile,
}: {
  intensity: WeatherEffectIntensity;
  isMobile: boolean;
}) {
  const baseOpacity =
    intensity === "heavy" ? "opacity-80 dark:opacity-65" : "opacity-65 dark:opacity-50";
  // Đảm bảo sương phủ toàn chiều dọc màn hình (đầu - giữa - cuối)
  const layerCount = isMobile ? 3 : 4;

  return (
    <div className={`absolute inset-0 ${baseOpacity}`}>
      <div
        style={{ "--duration": "20s", "--delay": "-2s" } as CssVarsStyle}
        className="weather-anim-fog absolute -left-[15%] top-[0%] h-48 w-[140%] rounded-full bg-gradient-to-r from-transparent via-white/70 to-transparent blur-3xl dark:via-slate-300/16"
      />
      <div
        style={{ "--duration": "24s", "--delay": "-10s" } as CssVarsStyle}
        className="weather-anim-fog absolute -left-[15%] top-[30%] h-52 w-[140%] rounded-full bg-gradient-to-r from-transparent via-slate-200/70 to-transparent blur-3xl dark:via-zinc-300/14"
      />
      <div
        style={{ "--duration": "22s", "--delay": "-6s" } as CssVarsStyle}
        className="weather-anim-fog absolute -left-[15%] top-[60%] h-48 w-[140%] rounded-full bg-gradient-to-r from-transparent via-white/65 to-transparent blur-3xl dark:via-slate-400/13"
      />
      {layerCount > 3 && (
        <div
          style={{ "--duration": "26s", "--delay": "-14s" } as CssVarsStyle}
          className="weather-anim-fog absolute -left-[15%] bottom-[0%] h-56 w-[140%] rounded-full bg-gradient-to-r from-transparent via-slate-200/65 to-transparent blur-3xl dark:via-zinc-300/12"
        />
      )}
    </div>
  );
}

function SunnyLayer({ isPartlyCloudy }: { isPartlyCloudy: boolean }) {
  return (
    <div className="absolute inset-0">
      <div className="weather-anim-sun-pulse absolute -right-24 -top-24 h-[420px] w-[420px] rounded-full bg-amber-300/40 blur-3xl dark:bg-amber-400/20" />

      <div
        aria-hidden="true"
        className="weather-anim-sun-rays absolute -right-40 -top-40 h-[560px] w-[560px] rounded-full opacity-35 blur-xl dark:opacity-20"
        style={{
          background:
            "conic-gradient(from 0deg, transparent 0deg, rgba(251, 191, 36, 0.35) 18deg, transparent 42deg, transparent 90deg, rgba(251, 191, 36, 0.25) 108deg, transparent 132deg, transparent 180deg, rgba(251, 191, 36, 0.3) 198deg, transparent 222deg, transparent 270deg, rgba(251, 191, 36, 0.25) 288deg, transparent 312deg)",
        }}
      />

      {isPartlyCloudy && <CloudLayer count={2} />}
    </div>
  );
}

/* ========================= Trời quang ban đêm: ánh sáng phủ toàn màn hình, sao rõ, nhấp nháy nhẹ ========================= */
function ClearNightLayer({ isMobile }: { isMobile: boolean }) {
  const starCount = isMobile ? 32 : 48;
  return (
    <div className="absolute inset-0">
      {/* Ánh trăng diffuse lớn, trải chính giữa thay vì bị kẹt ở một góc */}
      <div
        className="absolute -top-[25%] -left-[25%] h-[150vh] w-[150vh] rounded-full bg-indigo-400/10 blur-[140px] dark:bg-indigo-400/8"
      />
      {STARS.slice(0, starCount).map((star) => {
        const style: CssVarsStyle = {
          left: `${star.leftPct}%`,
          top: `${star.topPct}%`,
          width: `${star.sizePx}px`,
          height: `${star.sizePx}px`,
          "--duration": `${star.durationSec}s`,
          "--delay": `${star.delaySec}s`,
        };
        return (
          <span
            key={star.id}
            style={style}
            className="weather-anim-star absolute rounded-full bg-indigo-500/60 shadow-[0_0_6px_rgba(99,102,241,0.45)] dark:bg-indigo-100 dark:shadow-[0_0_6px_rgba(224,231,255,0.7)]"
          />
        );
      })}
    </div>
  );
}

function ReducedMotionAmbient({
  effect,
  isMobile,
}: {
  effect: WeatherEffectConfig;
  isMobile: boolean;
}) {
  switch (effect.type) {
    case "sunny":
      return (
        <div className="absolute -right-20 -top-20 h-96 w-96 rounded-full bg-amber-300/30 blur-3xl dark:bg-amber-400/15" />
      );
    case "clear-night":
      return (
        <div
          className="absolute -top-[25%] -left-[25%] h-[120vh] w-[120vh] rounded-full bg-indigo-400/10 blur-[120px] dark:bg-indigo-400/8"
        />
      );
    case "cloudy":
    case "fog":
      return (
        <div className="absolute inset-x-0 top-0 h-72 bg-gradient-to-b from-white/35 to-transparent blur-2xl dark:from-slate-400/10" />
      );
    case "rain":
    case "thunderstorm":
      return (
        <div className="absolute inset-x-0 top-0 h-80 bg-gradient-to-b from-sky-400/15 to-transparent blur-2xl dark:from-blue-500/10" />
      );
    case "snow":
      return (
        <div className="absolute inset-x-0 top-0 h-80 bg-gradient-to-b from-white/40 to-transparent blur-2xl dark:from-sky-200/10" />
      );
    default:
      return null;
  }
}

export function WeatherBackground({
  weatherCode,
  isDay,
  isReady,
}: WeatherBackgroundProps) {
  const reducedMotion = usePrefersReducedMotion();
  const isMobile = useIsMobile();
  const [flashOpacity, setFlashOpacity] = useState(0);

  const effect: WeatherEffectConfig = isReady
    ? getWeatherEffect(weatherCode, isDay)
    : { type: "none", intensity: "normal", isPartlyCloudy: false };

  const shouldAnimateLightning =
    effect.type === "thunderstorm" && !reducedMotion;

  useEffect(() => {
    if (!shouldAnimateLightning) {
      return;
    }

    const activeTimers = new Set<number>();
    let cancelled = false;

    const addTimer = (fn: () => void, ms: number) => {
      const id = window.setTimeout(() => {
        activeTimers.delete(id);
        if (!cancelled) {
          fn();
        }
      }, ms);
      activeTimers.add(id);
    };

    const scheduleNextStrike = () => {
      // Khoảng cách ngẫu nhiên dịu nhạt (5s - 11s), tránh chớp liên tục gây khó chịu
      const nextDelay = 5000 + Math.random() * 6000;
      addTimer(() => {
        setFlashOpacity(0.24);
        addTimer(() => setFlashOpacity(0), 120);
        addTimer(() => setFlashOpacity(0.14), 210);
        addTimer(() => {
          setFlashOpacity(0);
          scheduleNextStrike();
        }, 360);
      }, nextDelay);
    };

    scheduleNextStrike();

    return () => {
      cancelled = true;
      for (const id of activeTimers) {
        window.clearTimeout(id);
      }
      activeTimers.clear();
    };
  }, [shouldAnimateLightning]);

  const activeFlash = shouldAnimateLightning ? flashOpacity : 0;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
    >
      {effect.type === "none" ? null : reducedMotion ? (
        <ReducedMotionAmbient effect={effect} isMobile={isMobile} />
      ) : (
        <>
          {effect.type === "sunny" && (
            <SunnyLayer isPartlyCloudy={effect.isPartlyCloudy} />
          )}
          {effect.type === "clear-night" && (
            <ClearNightLayer isMobile={isMobile} />
          )}
          {effect.type === "cloudy" && <CloudLayer />}
          {effect.type === "fog" && (
            <FogLayer intensity={effect.intensity} isMobile={isMobile} />
          )}
          {effect.type === "rain" && (
            <RainLayer intensity={effect.intensity} isMobile={isMobile} />
          )}
          {effect.type === "snow" && (
            <SnowLayer intensity={effect.intensity} isMobile={isMobile} />
          )}
          {effect.type === "thunderstorm" && (
            <>
              <CloudLayer count={2} />
              <RainLayer intensity={effect.intensity} isMobile={isMobile} />
              <div
                className="absolute inset-0 bg-indigo-100 transition-opacity duration-100 dark:bg-sky-100"
                style={{ opacity: activeFlash }}
              />
            </>
          )}
        </>
      )}

      {/* Lớp mềm nhẹ phía sau nội dung giúp chữ, nút, thẻ thời tiết vẫn dễ đọc trên mọi chủ đề */}
      <div className="absolute inset-0 bg-gradient-to-b from-white/10 via-transparent to-slate-900/5 dark:from-slate-950/15 dark:via-transparent dark:to-slate-950/35" />
    </div>
  );
}
