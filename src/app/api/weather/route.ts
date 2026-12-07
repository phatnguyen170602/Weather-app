import { NextRequest, NextResponse } from "next/server";
import { fetchOpenMeteoForecast } from "@/lib/open-meteo";
import {
  handleUpstreamRouteError,
  jsonErrorResponse,
  parseCoordinates,
} from "@/lib/route-helpers";
import type { LocationSuggestion } from "@/types/weather";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const coords = parseCoordinates(
    searchParams.get("lat"),
    searchParams.get("lon")
  );

  if (!coords) {
    return jsonErrorResponse(
      "Tọa độ địa điểm không hợp lệ.",
      "INVALID_RESPONSE",
      400
    );
  }

  const location: LocationSuggestion = {
    id: searchParams.get("id") || `${coords.latitude},${coords.longitude}`,
    name: searchParams.get("name")?.trim() || "Địa điểm đã chọn",
    country: searchParams.get("country")?.trim() || undefined,
    countryCode: searchParams.get("countryCode")?.trim() || undefined,
    admin1: searchParams.get("admin1")?.trim() || undefined,
    timezone: searchParams.get("timezone")?.trim() || undefined,
    latitude: coords.latitude,
    longitude: coords.longitude,
  };

  const fresh = searchParams.get("fresh") === "1";

  try {
    const data = await fetchOpenMeteoForecast(location, fresh);
    return NextResponse.json(data, {
      headers: {
        "Cache-Control": fresh
          ? "no-store"
          : "public, s-maxage=180, stale-while-revalidate=60",
      },
    });
  } catch (error) {
    return handleUpstreamRouteError(error);
  }
}
