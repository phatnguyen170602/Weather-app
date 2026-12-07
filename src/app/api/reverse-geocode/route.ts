import { NextRequest, NextResponse } from "next/server";
import { reverseGeocodeCoordinates } from "@/lib/open-meteo";
import {
  handleUpstreamRouteError,
  jsonErrorResponse,
  parseCoordinates,
} from "@/lib/route-helpers";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const coords = parseCoordinates(
    searchParams.get("lat"),
    searchParams.get("lon")
  );

  if (!coords) {
    return jsonErrorResponse(
      "Tọa độ định vị không hợp lệ.",
      "INVALID_RESPONSE",
      400
    );
  }

  try {
    const location = await reverseGeocodeCoordinates(
      coords.latitude,
      coords.longitude
    );
    return NextResponse.json(location, {
      headers: {
        "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=600",
      },
    });
  } catch (error) {
    return handleUpstreamRouteError(error);
  }
}
