"use client";

import { useEffect, useState } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMap,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { useFavorites } from "@/hooks/useFavorites";
import { formatTemperature } from "@/lib/formatters";
import type { LocationSuggestion, TemperatureUnit, WeatherData } from "@/types/weather";

const OPENSTREETMAP_TILE_URL =
  "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png";
const OPENSTREETMAP_ATTRIBUTION =
  '&copy; <a href="https://openstreetmap.org" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors';

interface WeatherMapProps {
  weather: WeatherData | null;
  unit: TemperatureUnit;
  isLoading: boolean;
  error: string | null;
}

function WeatherMarker({
  location,
  weather,
  unit,
}: {
  location: LocationSuggestion;
  weather: WeatherData | null;
  unit: TemperatureUnit;
}) {
  const isCurrent =
    weather?.location.id === location.id;

  const currentTemp = weather?.current?.temperatureC;
  const currentWeatherCode = weather?.current?.weatherCode;
  const conditionLabel =
    currentWeatherCode !== null && currentTemp !== null
      ? `Nhiệt độ ${formatTemperature(currentTemp, unit)}`
      : "Không có dữ liệu thời tiết";

  return (
    <Marker position={[location.latitude, location.longitude]}>
      <Popup>
        <div className="px-2 py-1 text-sm leading-none">
          <div className="font-semibold text-slate-900 dark:text-white">
            {location.name}
            {isCurrent && <span className="ml-2 text-[10px] uppercase tracking-wider text-sky-600 dark:text-sky-300">• Hiện tại</span>}
          </div>
          <div className="mt-0.5 text-slate-600 dark:text-slate-300">
            {conditionLabel}
          </div>
        </div>
      </Popup>
    </Marker>
  );
}

function FlyTo({ lat, lng, zoom }: { lat: number; lng: number; zoom: number }) {
  const map = useMap();
  useEffect(() => {
    map.flyTo([lat, lng], zoom);
  }, [map, lat, lng, zoom]);
  return null;
}

export function WeatherMap({ weather, unit, isLoading, error }: WeatherMapProps) {
  const [favorites] = useFavorites();
  const [center, setCenter] = useState<[number, number]>([
    weather?.location.latitude ?? 21.0245,
    weather?.location.longitude ?? 105.8412,
  ]);
  const [zoom, setZoom] = useState(weather ? 10 : 5);
  const [mapError, setMapError] = useState<string | null>(null);

  const allLocations: LocationSuggestion[] = [];
  if (weather?.location) {
    allLocations.push(weather.location);
  }
  favorites.forEach((fav) => {
    const exists = allLocations.some(
      (loc) => loc.latitude === fav.latitude && loc.longitude === fav.longitude
    );
    if (!exists) allLocations.push(fav);
  });

  if (isLoading) {
    return (
      <section
        aria-labelledby="weather-map-heading"
        className="rounded-3xl border border-slate-200/80 bg-white/75 p-5 sm:p-6 shadow-lg shadow-slate-900/5 backdrop-blur-xl dark:border-white/15 dark:bg-slate-900/55 dark:shadow-xl"
      >
        <h2
          id="weather-map-heading"
          className="text-base font-semibold text-slate-900 dark:text-white sm:text-lg mb-4"
        >
          Bản đồ thời tiết
        </h2>
        <div className="flex h-[300px] items-center justify-center rounded-2xl border border-slate-200/80 bg-white/60 dark:border-white/10 dark:bg-white/5">
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Đang tải bản đồ...
          </p>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section
        aria-labelledby="weather-map-heading"
        className="rounded-3xl border border-slate-200/80 bg-white/75 p-5 sm:p-6 shadow-lg shadow-slate-900/5 backdrop-blur-xl dark:border-white/15 dark:bg-slate-900/55 dark:shadow-xl"
      >
        <h2
          id="weather-map-heading"
          className="text-base font-semibold text-slate-900 dark:text-white sm:text-lg mb-4"
        >
          Bản đồ thời tiết
        </h2>
        <div className="rounded-2xl border border-rose-200 bg-rose-50/60 p-4 dark:border-rose-900/20 dark:bg-rose-900/10">
          <p className="text-sm text-rose-800 dark:text-rose-200">
            Không thể tải bản đồ: {error}
          </p>
        </div>
      </section>
    );
  }

  if (mapError) {
    return (
      <section
        aria-labelledby="weather-map-heading"
        className="rounded-3xl border border-slate-200/80 bg-white/75 p-5 sm:p-6 shadow-lg shadow-slate-900/5 backdrop-blur-xl dark:border-white/15 dark:bg-slate-900/55 dark:shadow-xl"
      >
        <h2
          id="weather-map-heading"
          className="text-base font-semibold text-slate-900 dark:text-white sm:text-lg mb-4"
        >
          Bản đồ thời tiết
        </h2>
        <div className="rounded-2xl border border-rose-200 bg-rose-50/60 p-4 dark:border-rose-900/20 dark:bg-rose-900/10">
          <p className="text-sm text-rose-800 dark:text-rose-200">
            Lỗi hiển thị bản đồ: {mapError}
          </p>
        </div>
      </section>
    );
  }

  const hasData = Boolean(weather);

  return (
    <section
      aria-labelledby="weather-map-heading"
      className="rounded-3xl border border-slate-200/80 bg-white/75 p-5 sm:p-6 shadow-lg shadow-slate-900/5 backdrop-blur-xl dark:border-white/15 dark:bg-slate-900/55 dark:shadow-xl"
    >
      <h2
        id="weather-map-heading"
        className="text-base font-semibold text-slate-900 dark:text-white sm:text-lg mb-3"
      >
        Bản đồ thời tiết
      </h2>

      <div className="flex flex-wrap items-center gap-2 mb-3">
        <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
          Lớp hiển thị:
        </span>
        <button
          type="button"
          className="rounded-full border border-slate-200/80 bg-white/70 px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:bg-white dark:border-white/15 dark:bg-white/10 dark:text-slate-200 dark:hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 dark:focus-visible:outline-sky-300"
          aria-pressed="true"
          aria-label="Bản đồ đường phố OpenStreetMap"
        >
          Bản đồ đường
        </button>
        <button
          type="button"
          disabled
          className="rounded-full border border-slate-300/40 bg-slate-100/50 px-2.5 py-1 text-xs font-medium text-slate-400 cursor-not-allowed dark:border-white/10 dark:bg-white/5 dark:text-slate-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-500"
          aria-label="Lớp mưa (chưa có dữ liệu từ Open-Meteo)"
          title="Open-Meteo chỉ cung cấp dữ liệu thời tiết theo điểm, không có lớp bản đồ mưa raster."
        >
          Mưa
        </button>
        <button
          type="button"
          disabled
          className="rounded-full border border-slate-300/40 bg-slate-100/50 px-2.5 py-1 text-xs font-medium text-slate-400 cursor-not-allowed dark:border-white/10 dark:bg-white/5 dark:text-slate-500 cursor-not-allowed"
          aria-label="Lớp mây (chưa có dữ liệu từ Open-Meteo)"
        >
          Mây
        </button>
        <button
          type="button"
          disabled
          className="rounded-full border border-slate-300/40 bg-slate-100/50 px-2.5 py-1 text-xs font-medium text-slate-400 cursor-not-allowed dark:border-white/10 dark:bg-white/5 dark:text-slate-500 cursor-not-allowed"
          aria-label="Lớp nhiệt độ (chưa có dữ liệu từ Open-Meteo)"
        >
          Nhiệt độ
        </button>
      </div>

      <div className="relative h-[340px] sm:h-[420px] w-full rounded-2xl overflow-hidden border border-slate-200/80 dark:border-white/15">
        <MapContainer
          center={center}
          zoom={zoom}
          zoomControl={true}
          attributionControl={true}
          style={{ height: "100%", width: "100%" }}
        >
          <TileLayer
            url={OPENSTREETMAP_TILE_URL}
            attribution={OPENSTREETMAP_ATTRIBUTION}
          />

          {allLocations.map((loc) => {
            const isCurrent = weather?.location.id === loc.id;
            return (
              <WeatherMarker
                key={loc.id}
                location={loc}
                weather={isCurrent ? weather : null}
                unit={unit}
              />
            );
          })}

          {hasData && (
            <FlyTo
              lat={weather!.location.latitude}
              lng={weather!.location.longitude}
              zoom={10}
            />
          )}
        </MapContainer>

        {!hasData && (
          <div className="absolute inset-0 flex flex-col items-center justify-center rounded-2xl bg-white/80 dark:bg-slate-900/80">
            <p className="text-sm text-slate-600 dark:text-slate-300 mb-2">
              Chưa có dữ liệu thành phố
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 text-center max-w-xs">
              Tìm kiếm một thành phố trên trang chủ để xem vị trí trên bản đồ.
            </p>
          </div>
        )}
      </div>

      {favorites.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          <span className="text-xs font-medium text-slate-600 dark:text-slate-300 mr-2">
            Chọn nhanh:
          </span>
          {favorites.map((fav) => {
            const isCurrent = weather?.location.id === fav.id;
            return (
              <button
                key={fav.id}
                type="button"
                onClick={() => {
                  setCenter([fav.latitude, fav.longitude]);
                  setZoom(10);
                }}
                aria-label={`Xem ${fav.name} trên bản đồ`}
                className={`rounded-full border px-3 py-1 text-xs font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 ${
                  isCurrent
                    ? "border-sky-500/50 bg-sky-500/15 text-sky-900 dark:border-sky-300/60 dark:bg-sky-400/25 dark:text-white"
                    : "border-slate-200/80 bg-white/70 text-slate-700 hover:bg-white hover:text-slate-950 dark:border-white/15 dark:bg-white/10 dark:text-slate-200 dark:hover:bg-white/20 dark:hover:text-white"
                }`}
              >
                {fav.name}
              </button>
            );
          })}
        </div>
      )}

      <p className="mt-3 text-[11px] text-slate-500 dark:text-slate-400">
        Bản đồ sử dụng các ô Mosaic từ OpenStreetMap. Open-Meteo cung cấp dữ liệu thời
        tiết theo từng điểm tọa độ, nên lớp mưa/mây/nhiệt độ dạng bản đồ raster hiện
        chưa có sẵn từ nguồn này. Các nút "Mưa / Mây / Nhiệt độ" trên bản đồ chỉ là
        chỗ trống, không hiển thị dữ liệu mô phỏng.
      </p>
    </section>
  );
}