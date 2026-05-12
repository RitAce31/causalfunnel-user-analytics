import type { EventType } from "./mongodb";

export type IncomingEvent = {
  session_id?: unknown;
  type?: unknown;
  page_url?: unknown;
  timestamp?: unknown;
  x?: unknown;
  y?: unknown;
};

export function isEventType(value: unknown): value is EventType {
  return value === "page_view" || value === "click";
}

export function cleanPageUrl(value: string) {
  return value.trim().slice(0, 2048);
}

export function parseTimestamp(value: unknown) {
  if (typeof value !== "string" && typeof value !== "number") {
    return new Date();
  }

  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? new Date() : parsed;
}

export function parseCoordinate(value: unknown) {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return undefined;
  }

  return Math.max(0, Math.round(value));
}
