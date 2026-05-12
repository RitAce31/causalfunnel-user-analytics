import { NextResponse } from "next/server";
import { getEventsCollection } from "@/lib/mongodb";

export async function GET() {
  const events = await getEventsCollection();
  const sessions = await events
    .aggregate([
      {
        $group: {
          _id: "$session_id",
          event_count: { $sum: 1 },
          first_seen: { $min: "$timestamp" },
          last_seen: { $max: "$timestamp" },
          pages: { $addToSet: "$page_url" },
        },
      },
      { $sort: { last_seen: -1 } },
      { $limit: 100 },
      {
        $project: {
          _id: 0,
          session_id: "$_id",
          event_count: 1,
          first_seen: 1,
          last_seen: 1,
          pages: 1,
        },
      },
    ])
    .toArray();

  return NextResponse.json({ sessions });
}
