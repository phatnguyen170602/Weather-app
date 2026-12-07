import { NextRequest, NextResponse } from "next/server";
import { searchOpenMeteoLocations } from "@/lib/open-meteo";
import { handleUpstreamRouteError } from "@/lib/route-helpers";

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get("q")?.trim() ?? "";
  if (query.length < 2) {
    return NextResponse.json({ results: [] });
  }

  try {
    const results = await searchOpenMeteoLocations(query);
    return NextResponse.json(
      { results },
      {
        headers: {
          "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=600",
        },
      }
    );
  } catch (error) {
    return handleUpstreamRouteError(error);
  }
}
