import { NextResponse } from "next/server";
import { getEventsCollection } from "@/lib/mongodb";

export async function GET(
  _request: Request,
  context: { params: Promise<{ sessionId: string }> },
) {
  const { sessionId } = await context.params;
  const events = await getEventsCollection();
  const items = await events
    .find({ session_id: decodeURIComponent(sessionId) })
    .sort({ timestamp: 1, created_at: 1 })
    .project({ _id: 0 })
    .toArray();

  return NextResponse.json({ events: items });
}
