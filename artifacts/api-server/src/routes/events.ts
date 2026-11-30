import { Router } from "express";
import { db, eventsTable, eventPhotosTable, eventSponsorsTable, eventRsvpsTable, memberProfilesTable } from "@workspace/db";
import { eq, and, sql, gte, lt, desc, asc } from "drizzle-orm";
import { requireAuth, type AuthRequest } from "../middlewares/auth";
const router = Router();
router.get("/v1/events", async (req, res) => {
  const { status, page = "1", limit = "20" } = req.query as Record<string, string>;
  const pageNum = Math.max(1, parseInt(page));
  const limitNum = Math.min(50, parseInt(limit));
  const offset = (pageNum - 1) * limitNum;

  // Derive upcoming/past from eventDate (not from stored status column, which may be stale)
  const now = new Date();
  const where =
    status === "PAST"
      ? lt(eventsTable.eventDate, now)
      : status === "UPCOMING"
      ? gte(eventsTable.eventDate, now)
      : undefined;

  // Past → newest first, Upcoming → soonest first
  const orderBy = status === "PAST" ? desc(eventsTable.eventDate) : asc(eventsTable.eventDate);

  const events = await db.select().from(eventsTable).where(where).orderBy(orderBy).limit(limitNum).offset(offset);
  const [countResult] = await db.select({ count: sql<number>`count(*)` }).from(eventsTable).where(where);
  const total = Number(countResult.count);
  const data = events.map(e => ({ ...e, rsvpCount: 0, hasRsvped: false }));
  res.json({ success: true, data, pagination: { page: pageNum, limit: limitNum, total, totalPages: Math.ceil(total / limitNum) } });
});
router.get("/v1/events/:eventId", async (req, res) => {
  const eventId = String(req.params.eventId);
  const [event] = await db.select().from(eventsTable).where(eq(eventsTable.id, eventId)).limit(1);
  if (!event) {
    res.status(404).json({ success: false, error: { code: "NOT_FOUND", message: "Event not found" } });
    return;
  }
  const photos = await db.select().from(eventPhotosTable).where(eq(eventPhotosTable.eventId, event.id));
  const sponsors = await db.select().from(eventSponsorsTable).where(eq(eventSponsorsTable.eventId, event.id));
  const [rsvpCount] = await db.select({ count: sql<number>`count(*)` }).from(eventRsvpsTable).where(eq(eventRsvpsTable.eventId, event.id));
  res.json({ success: true, data: { ...event, photos, sponsors, rsvpCount: Number(rsvpCount.count), hasRsvped: false } });
});
router.post("/v1/events/:eventId/rsvp", requireAuth, async (req: AuthRequest, res) => {
  const eventId = String(req.params.eventId);
  const [profile] = await db.select().from(memberProfilesTable).where(eq(memberProfilesTable.userId, req.user!.id)).limit(1);
  if (!profile || profile.status !== "APPROVED") {
    res.status(403).json({ success: false, error: { code: "FORBIDDEN", message: "Must be an approved member to RSVP" } });
    return;
  }
  const [existing] = await db.select().from(eventRsvpsTable).where(and(eq(eventRsvpsTable.eventId, eventId), eq(eventRsvpsTable.memberProfileId, profile.id))).limit(1);
  if (existing) {
    await db.delete(eventRsvpsTable).where(and(eq(eventRsvpsTable.eventId, eventId), eq(eventRsvpsTable.memberProfileId, profile.id)));
    res.json({ success: true, message: "RSVP cancelled" });
  } else {
    await db.insert(eventRsvpsTable).values({ eventId, memberProfileId: profile.id });
    res.json({ success: true, message: "RSVP confirmed" });
  }
});

// Fallback when DB is unreachable (e.g. quota exceeded): serve static events so the page still loads
const FALLBACK_EVENTS = [
  { id: "48052118-4b66-4e60-b7aa-3e3ec17501fe", title: "NetVent MUN — Maiden Edition, Ahmedabad", description: "Footfall: 200+ | Dates: 13–14 April 2024 | Committees: Lok Sabha, UNW, UNHRC, IP | Sponsors: Harsha Engineers, New Edge, Kangen. The one that started it all.", venue: "Silver Cloud Hotel, Ahmedabad", eventDate: "2024-04-13T09:00:00.000Z", status: "PAST", coverImageUrl: "/events/mun-ahmedabad-2024.jpg", createdAt: "2026-07-31T10:21:45.000Z" },
  { id: "42c2f759-9f7d-4c02-9740-f7060400a9eb", title: "NetVent MUN — Maiden Edition, Vadodara", description: "Footfall: 140+ | Dates: 26–27 April 2025 | Sponsors: Kangen Alkaline Water, Urban Jungle, Madhuvan Group.", venue: "Royal Orchid, Vadodara", eventDate: "2025-04-26T09:00:00.000Z", status: "PAST", coverImageUrl: "/events/mun-vadodara-2025.jpg", createdAt: "2026-07-31T10:21:45.000Z" },
  { id: "8fa3e571-c6df-48c6-9cf6-d13db1a7edff", title: "Sattvic Premier League", description: "Footfall: 200+ | Dates: 14–15 June 2025 | Sponsors: Decathlon, Rasna, Woogom, Neutron Jeans + 5 more.", venue: "Grid Turf, Ahmedabad", eventDate: "2025-06-14T09:00:00.000Z", status: "PAST", coverImageUrl: "/events/sattvic-football.jpg", createdAt: "2026-07-31T10:21:45.000Z" },
  { id: "48553d2c-4cbb-4186-865c-cfbb972e9bfa", title: "NetVent MUN Vadodara 2.0", description: "Footfall: 150+ | Dates: 13–14 June 2026 | Sponsors: Reach the Globe, Jay Printers, Blue Ocean, Suvik, Collate.", venue: "Navrachana University, Vadodara", eventDate: "2026-06-13T09:00:00.000Z", status: "PAST", coverImageUrl: "/events/mun-vadodara-2-2026.jpg", createdAt: "2026-07-31T10:21:45.000Z" },
  { id: "0c915525-59ed-437c-896d-d043d5535c63", title: "NetVentrepreneur Vadodara", description: "Business Beyond Boundaries | Dates: 31st October - 1st November 2026 | Committees: The Board Room, The Floor, The Crisis Cabinet, Shark Tank, The Launchpad | Venue: Vadodara (TBA) | Early Bird Fee: ₹1800", venue: "Vadodara", eventDate: "2026-10-31T09:00:00.000Z", status: "UPCOMING", coverImageUrl: "/events/netventrepreneur.jpg", createdAt: "2026-08-07T07:38:23.000Z" },
  { id: "5f2d26cc-cec9-4e89-8692-9d8097513951", title: "NetVent Ahmedabad", description: null, venue: "Ahmedabad", eventDate: "2026-12-01T09:00:00.000Z", status: "UPCOMING", coverImageUrl: null, createdAt: "2026-08-07T07:38:23.000Z" },
  { id: "1c1e3e07-d51f-4062-a08b-b911f6f0caac", title: "NetVent Pune", description: null, venue: "Pune", eventDate: "2027-01-15T09:00:00.000Z", status: "UPCOMING", coverImageUrl: null, createdAt: "2026-08-07T07:38:23.000Z" },
];

router.use((err: unknown, req: any, res: any, next: any) => {
  if (req.method === "GET" && req.path === "/v1/events") {
    const now = Date.now();
    const status = String(req.query.status || "");
    let list = FALLBACK_EVENTS.filter(e => status === "PAST" ? new Date(e.eventDate).getTime() < now : status === "UPCOMING" ? new Date(e.eventDate).getTime() >= now : true);
    list = list.sort((a, b) => status === "PAST" ? new Date(b.eventDate).getTime() - new Date(a.eventDate).getTime() : new Date(a.eventDate).getTime() - new Date(b.eventDate).getTime());
    const data = list.map(e => ({ ...e, rsvpCount: 0, hasRsvped: false }));
    res.json({ success: true, data, pagination: { page: 1, limit: 20, total: data.length, totalPages: 1 } });
    return;
  }
  const m = req.path.match(/^\/v1\/events\/([^/]+)$/);
  if (req.method === "GET" && m) {
    const ev = FALLBACK_EVENTS.find(e => e.id === m[1]);
    if (ev) {
      res.json({ success: true, data: { ...ev, photos: [], sponsors: [], rsvpCount: 0, hasRsvped: false } });
      return;
    }
  }
  next(err);
});

export default router;
