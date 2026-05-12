import { NextResponse } from "next/server";
import { getEventsCollection } from "@/lib/mongodb";

export async function GET() {
  const events = await getEventsCollection();
  const pages = await events
    .aggregate([
      {
        $group: {
          _id: "$page_url",
          total_events: { $sum: 1 },
          clicks: { $sum: { $cond: [{ $eq: ["$type", "click"] }, 1, 0] } },
          last_seen: { $max: "$timestamp" },
        },
      },
      { $sort: { last_seen: -1 } },
      {
        $project: {
          _id: 0,
          page_url: "$_id",
          total_events: 1,
          clicks: 1,
          last_seen: 1,
        },
      },
    ])
    .toArray();

  return NextResponse.json({ pages });
}
