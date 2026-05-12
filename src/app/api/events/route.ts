import { NextRequest, NextResponse } from "next/server";
import { getEventsCollection } from "@/lib/mongodb";
import {
  cleanPageUrl,
  isEventType,
  parseCoordinate,
  parseTimestamp,
  type IncomingEvent,
} from "@/lib/validation";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: corsHeaders });
}

export async function POST(request: NextRequest) {
  let body: IncomingEvent;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON payload." },
      { status: 400, headers: corsHeaders },
    );
  }

  if (typeof body.session_id !== "string" || body.session_id.trim().length < 8) {
    return NextResponse.json(
      { error: "session_id is required." },
      { status: 400, headers: corsHeaders },
    );
  }

  if (!isEventType(body.type)) {
    return NextResponse.json(
      { error: "type must be page_view or click." },
      { status: 400, headers: corsHeaders },
    );
  }

  if (typeof body.page_url !== "string" || body.page_url.trim().length === 0) {
    return NextResponse.json(
      { error: "page_url is required." },
      { status: 400, headers: corsHeaders },
    );
  }

  const x = parseCoordinate(body.x);
  const y = parseCoordinate(body.y);

  if (body.type === "click" && (x === undefined || y === undefined)) {
    return NextResponse.json(
      { error: "click events require numeric x and y coordinates." },
      { status: 400, headers: corsHeaders },
    );
  }

  const events = await getEventsCollection();
  const event = {
    session_id: body.session_id.trim(),
    type: body.type,
    page_url: cleanPageUrl(body.page_url),
    timestamp: parseTimestamp(body.timestamp),
    ...(body.type === "click" ? { x, y } : {}),
    user_agent: request.headers.get("user-agent") || undefined,
    created_at: new Date(),
  };

  const result = await events.insertOne(event);

  return NextResponse.json(
    { ok: true, id: result.insertedId.toString() },
    { status: 201, headers: corsHeaders },
  );
}
