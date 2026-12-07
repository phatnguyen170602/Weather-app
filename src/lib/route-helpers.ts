import { NextResponse } from "next/server";
import { UpstreamApiError } from "@/lib/open-meteo";
import type { ApiErrorPayload } from "@/types/weather";

export function parseCoordinates(
  latParam: string | null,
  lonParam: string | null
): { latitude: number; longitude: number } | null {
  if (latParam === null || lonParam === null) return null;
  const latitude = Number(latParam);
  const longitude = Number(lonParam);

  if (
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude) ||
    latitude < -90 ||
    latitude > 90 ||
    longitude < -180 ||
    longitude > 180
  ) {
    return null;
  }

  return { latitude, longitude };
}

export function jsonErrorResponse(
  error: string,
  code: ApiErrorPayload["code"],
  status: number,
  retryAfterSeconds?: number
): NextResponse<ApiErrorPayload> {
  const headers: HeadersInit = {};
  if (retryAfterSeconds) {
    headers["Retry-After"] = String(retryAfterSeconds);
  }
  return NextResponse.json(
    { error, code, retryAfterSeconds },
    { status, headers }
  );
}

export function handleUpstreamRouteError(
  error: unknown
): NextResponse<ApiErrorPayload> {
  if (error instanceof UpstreamApiError) {
    return jsonErrorResponse(
      error.message,
      error.code,
      error.status,
      error.retryAfterSeconds
    );
  }

  return jsonErrorResponse(
    "Đã xảy ra lỗi không mong muốn khi xử lý dữ liệu thời tiết.",
    "UNKNOWN",
    500
  );
}
