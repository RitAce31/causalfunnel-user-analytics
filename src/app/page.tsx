"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  BarChart3,
  ExternalLink,
  Loader2,
  MousePointerClick,
  RefreshCw,
  Route,
} from "lucide-react";

type SessionSummary = {
  session_id: string;
  event_count: number;
  first_seen: string;
  last_seen: string;
  pages: string[];
};

type EventItem = {
  session_id: string;
  type: "page_view" | "click";
  page_url: string;
  timestamp: string;
  x?: number;
  y?: number;
};

type PageSummary = {
  page_url: string;
  total_events: number;
  clicks: number;
  last_seen: string;
};

type ClickPoint = {
  session_id: string;
  timestamp: string;
  x: number;
  y: number;
};

const formatDate = (value?: string) => {
  if (!value) return "No data";
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
};

const shortId = (value: string) => `${value.slice(0, 8)}...${value.slice(-4)}`;

async function fetchOverviewData() {
  const [sessionRes, pageRes] = await Promise.all([
    fetch("/api/sessions", { cache: "no-store" }),
    fetch("/api/pages", { cache: "no-store" }),
  ]);

  if (!sessionRes.ok || !pageRes.ok) {
    throw new Error("Unable to load analytics data.");
  }

  const sessionData = await sessionRes.json();
  const pageData = await pageRes.json();

  return {
    sessions: (sessionData.sessions || []) as SessionSummary[],
    pages: (pageData.pages || []) as PageSummary[],
  };
}

export default function DashboardPage() {
  const [sessions, setSessions] = useState<SessionSummary[]>([]);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [pages, setPages] = useState<PageSummary[]>([]);
  const [clicks, setClicks] = useState<ClickPoint[]>([]);
  const [selectedSession, setSelectedSession] = useState("");
  const [selectedPage, setSelectedPage] = useState("");
  const [loading, setLoading] = useState(true);
  const [eventsLoading, setEventsLoading] = useState(false);
  const [heatmapLoading, setHeatmapLoading] = useState(false);
  const [error, setError] = useState("");

  const totals = useMemo(() => {
    const totalEvents = sessions.reduce((sum, session) => sum + session.event_count, 0);
    const totalClicks = pages.reduce((sum, page) => sum + page.clicks, 0);
    return { totalEvents, totalClicks };
  }, [sessions, pages]);

  async function loadOverview() {
    setLoading(true);
    setError("");

    try {
      const data = await fetchOverviewData();

      setSessions(data.sessions);
      setPages(data.pages);
      setSelectedSession((current) => current || data.sessions[0]?.session_id || "");
      setSelectedPage((current) => current || data.pages[0]?.page_url || "");
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let isActive = true;

    fetchOverviewData()
      .then((data) => {
        if (!isActive) return;
        setSessions(data.sessions);
        setPages(data.pages);
        setSelectedSession((current) => current || data.sessions[0]?.session_id || "");
        setSelectedPage((current) => current || data.pages[0]?.page_url || "");
      })
      .catch((loadError) => {
        if (!isActive) return;
        setError(loadError instanceof Error ? loadError.message : "Something went wrong.");
      })
      .finally(() => {
        if (!isActive) return;
        setLoading(false);
      });

    return () => {
      isActive = false;
    };
  }, []);

  useEffect(() => {
    if (!selectedSession) {
      return;
    }

    async function loadSessionEvents() {
      setEventsLoading(true);
      try {
        const response = await fetch(
          `/api/sessions/${encodeURIComponent(selectedSession)}/events`,
          { cache: "no-store" },
        );
        const data = await response.json();
        setEvents(data.events || []);
      } finally {
        setEventsLoading(false);
      }
    }

    loadSessionEvents();
  }, [selectedSession]);

  useEffect(() => {
    if (!selectedPage) {
      return;
    }

    async function loadHeatmap() {
      setHeatmapLoading(true);
      try {
        const response = await fetch(
          `/api/heatmap?page_url=${encodeURIComponent(selectedPage)}`,
          { cache: "no-store" },
        );
        const data = await response.json();
        setClicks(data.clicks || []);
      } finally {
        setHeatmapLoading(false);
      }
    }

    loadHeatmap();
  }, [selectedPage]);

  return (
    <main className="min-h-screen bg-[#f6f7f9] text-[#15171a]">
      <div className="mx-auto grid min-h-screen max-w-7xl grid-cols-1 lg:grid-cols-[260px_1fr]">
        <aside className="border-b border-[#dde1e7] bg-white px-5 py-5 lg:border-b-0 lg:border-r">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-md bg-[#1f6feb] text-white">
              <BarChart3 className="size-5" />
            </div>
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#667085]">
                CausalFunnel
              </p>
              <h1 className="text-lg font-semibold text-[#101828]">User Analytics</h1>
            </div>
          </div>

          <nav className="mt-8 grid gap-2 text-sm font-medium">
            <a href="#sessions" className="rounded-md bg-[#eef4ff] px-3 py-2 text-[#1f5fbf]">
              Sessions
            </a>
            <a href="#heatmap" className="rounded-md px-3 py-2 text-[#475467] hover:bg-[#f2f4f7]">
              Heatmap
            </a>
            <Link
              href="/demo"
              className="inline-flex items-center justify-between rounded-md px-3 py-2 text-[#475467] hover:bg-[#f2f4f7]"
            >
              Demo page
              <ExternalLink className="size-4" />
            </Link>
          </nav>
        </aside>

        <section className="px-5 py-6 sm:px-8">
          <header className="flex flex-col gap-4 border-b border-[#dde1e7] pb-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm font-medium text-[#667085]">Assessment dashboard</p>
              <h2 className="mt-1 text-3xl font-semibold tracking-tight text-[#101828]">
                Session tracking overview
              </h2>
            </div>
            <button
              onClick={loadOverview}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-md border border-[#cfd6df] bg-white px-4 text-sm font-semibold text-[#344054] hover:bg-[#f8fafc]"
            >
              <RefreshCw className="size-4" />
              Refresh
            </button>
          </header>

          {error ? (
            <div className="mt-6 rounded-md border border-[#f2b8ad] bg-[#fff3f0] px-4 py-3 text-sm text-[#a33121]">
              {error} Check `MONGODB_URI` in `.env.local`.
            </div>
          ) : null}

          <div className="mt-6 grid gap-4 md:grid-cols-3">
            <Metric title="Sessions" value={sessions.length} icon={<Activity className="size-5" />} />
            <Metric title="Total events" value={totals.totalEvents} icon={<Route className="size-5" />} />
            <Metric
              title="Tracked clicks"
              value={totals.totalClicks}
              icon={<MousePointerClick className="size-5" />}
            />
          </div>

          <section id="sessions" className="mt-8 grid gap-5 xl:grid-cols-[420px_1fr]">
            <div className="rounded-lg border border-[#dde1e7] bg-white">
              <div className="border-b border-[#dde1e7] px-4 py-3">
                <h3 className="font-semibold text-[#101828]">Sessions</h3>
              </div>
              <div className="max-h-[520px] overflow-auto">
                {loading ? <LoadingRow label="Loading sessions" /> : null}
                {!loading && sessions.length === 0 ? (
                  <EmptyState text="Open the demo page to start collecting events." />
                ) : null}
                {sessions.map((session) => (
                  <button
                    key={session.session_id}
                    onClick={() => setSelectedSession(session.session_id)}
                    className={`block w-full border-b border-[#eef0f3] px-4 py-4 text-left last:border-b-0 ${
                      selectedSession === session.session_id ? "bg-[#eef4ff]" : "hover:bg-[#f8fafc]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-mono text-sm font-semibold text-[#101828]">
                        {shortId(session.session_id)}
                      </span>
                      <span className="rounded-full bg-white px-2 py-1 text-xs font-semibold text-[#344054] ring-1 ring-[#d0d5dd]">
                        {session.event_count} events
                      </span>
                    </div>
                    <p className="mt-2 truncate text-xs text-[#667085]">
                      Last seen {formatDate(session.last_seen)}
                    </p>
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-lg border border-[#dde1e7] bg-white">
              <div className="flex items-center justify-between border-b border-[#dde1e7] px-4 py-3">
                <h3 className="font-semibold text-[#101828]">User journey</h3>
                {eventsLoading ? <Loader2 className="size-4 animate-spin text-[#667085]" /> : null}
              </div>
              <div className="max-h-[520px] overflow-auto p-4">
                {!selectedSession ? <EmptyState text="Select a session to inspect its journey." /> : null}
                {selectedSession && events.length === 0 && !eventsLoading ? (
                  <EmptyState text="No events found for this session." />
                ) : null}
                <div className="grid gap-3">
                  {events.map((event, index) => (
                    <div
                      key={`${event.timestamp}-${index}`}
                      className="rounded-md border border-[#e4e7ec] bg-[#fbfcfe] p-4"
                    >
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-center gap-3">
                          <span className="flex size-9 items-center justify-center rounded-md bg-white ring-1 ring-[#d0d5dd]">
                            {event.type === "click" ? (
                              <MousePointerClick className="size-4 text-[#1f6feb]" />
                            ) : (
                              <Route className="size-4 text-[#16775f]" />
                            )}
                          </span>
                          <div>
                            <p className="text-sm font-semibold text-[#101828]">
                              {event.type === "click" ? "Click" : "Page view"}
                            </p>
                            <p className="text-xs text-[#667085]">{formatDate(event.timestamp)}</p>
                          </div>
                        </div>
                        {event.type === "click" ? (
                          <span className="text-xs font-semibold text-[#475467]">
                            x {event.x}, y {event.y}
                          </span>
                        ) : null}
                      </div>
                      <p className="mt-3 break-all text-xs text-[#667085]">{event.page_url}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          <section id="heatmap" className="mt-8 rounded-lg border border-[#dde1e7] bg-white">
            <div className="flex flex-col gap-3 border-b border-[#dde1e7] px-4 py-4 md:flex-row md:items-center md:justify-between">
              <div>
                <h3 className="font-semibold text-[#101828]">Heatmap</h3>
                <p className="mt-1 text-sm text-[#667085]">
                  Click coordinates plotted against a 1440 by 900 viewport.
                </p>
              </div>
              <select
                value={selectedPage}
                onChange={(event) => setSelectedPage(event.target.value)}
                className="h-10 min-w-0 rounded-md border border-[#cfd6df] bg-white px-3 text-sm text-[#344054] md:w-[420px]"
              >
                <option value="">Select page URL</option>
                {pages.map((page) => (
                  <option key={page.page_url} value={page.page_url}>
                    {page.page_url}
                  </option>
                ))}
              </select>
            </div>

            <div className="p-4">
              <div className="mb-4 flex flex-wrap gap-3 text-sm text-[#475467]">
                <span className="rounded-full bg-[#eef4ff] px-3 py-1 font-semibold text-[#1f5fbf]">
                  {clicks.length} clicks
                </span>
                {heatmapLoading ? (
                  <span className="inline-flex items-center gap-2">
                    <Loader2 className="size-4 animate-spin" />
                    Loading heatmap
                  </span>
                ) : null}
              </div>
              <div className="relative aspect-[16/10] overflow-hidden rounded-lg border border-[#d0d5dd] bg-[linear-gradient(#eef1f5_1px,transparent_1px),linear-gradient(90deg,#eef1f5_1px,transparent_1px)] bg-[size:48px_48px]">
                <div className="absolute left-6 top-6 rounded-md bg-white/90 px-3 py-2 text-xs font-semibold text-[#475467] shadow-sm ring-1 ring-[#d0d5dd]">
                  Page viewport preview
                </div>
                {clicks.map((click, index) => {
                  const left = Math.min(100, (click.x / 1440) * 100);
                  const top = Math.min(100, (click.y / 900) * 100);
                  return (
                    <span
                      key={`${click.session_id}-${click.timestamp}-${index}`}
                      title={`${click.x}, ${click.y}`}
                      className="absolute size-4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#e84c3d] opacity-80 ring-4 ring-[#e84c3d]/20"
                      style={{ left: `${left}%`, top: `${top}%` }}
                    />
                  );
                })}
                {!selectedPage || clicks.length === 0 ? (
                  <div className="absolute inset-0 grid place-items-center px-4 text-center text-sm text-[#667085]">
                    {selectedPage
                      ? "No click data for this page yet."
                      : "Select a tracked page to view click positions."}
                  </div>
                ) : null}
              </div>
            </div>
          </section>
        </section>
      </div>
    </main>
  );
}

function Metric({
  title,
  value,
  icon,
}: {
  title: string;
  value: number;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-lg border border-[#dde1e7] bg-white p-4">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-[#667085]">{title}</p>
        <span className="flex size-9 items-center justify-center rounded-md bg-[#f2f4f7] text-[#344054]">
          {icon}
        </span>
      </div>
      <p className="mt-3 text-3xl font-semibold text-[#101828]">{value}</p>
    </div>
  );
}

function EmptyState({ text }: { text: string }) {
  return (
    <div className="grid min-h-36 place-items-center rounded-md border border-dashed border-[#cfd6df] p-6 text-center text-sm text-[#667085]">
      {text}
    </div>
  );
}

function LoadingRow({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-2 px-4 py-5 text-sm text-[#667085]">
      <Loader2 className="size-4 animate-spin" />
      {label}
    </div>
  );
}
