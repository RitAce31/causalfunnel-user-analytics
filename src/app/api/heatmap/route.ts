import { NextRequest, NextResponse } from "next/server";
import { getEventsCollection } from "@/lib/mongodb";

export async function GET(request: NextRequest) {
  const pageUrl = request.nextUrl.searchParams.get("page_url");

  if (!pageUrl) {
    return NextResponse.json({ error: "page_url is required." }, { status: 400 });
  }

  const events = await getEventsCollection();
  const clicks = await events
    .find({ type: "click", page_url: pageUrl })
    .sort({ timestamp: 1 })
    .project({ _id: 0, x: 1, y: 1, timestamp: 1, session_id: 1 })
    .toArray();

  return NextResponse.json({ page_url: pageUrl, clicks });
}
