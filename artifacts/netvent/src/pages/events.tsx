import { useState } from "react";
import { Link } from "wouter";
import { MAIN_EVENT, registerLinkProps, HIDDEN_EVENT_IDS } from "@/lib/event-config";
import { useListEvents } from "@workspace/api-client-react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Calendar, MapPin, Users, Award, Mic, Sparkles } from "lucide-react";
import { format } from "date-fns";

const TEAL = "#00CCC4";

// Parse metadata out of the event description
function parseEventMeta(description: string | null | undefined) {
  if (!description) {
    return {
      footfall: null as string | null,
      footfallLabel: null as string | null,
      dateRange: null as string | null,
      committeesOrFormat: null as string | null,
      committeesLabel: null as string | null,
      chiefGuest: null as string | null,
      sponsors: null as string | null,
      isComingSoon: false,
    };
  }

  const grab = (re: RegExp) => {
    const m = description.match(re);
    return m ? m[1].trim() : null;
  };

  const footfallMatch = description.match(/Footfall:\s*([\d,]+\+?)/i);
  const playersMatch = description.match(/Players:\s*([\d,]+\+?)/i);
  const teamsMatch = description.match(/Teams:\s*([\d,]+\+?)/i);
  const dateRange = grab(/Dates?:\s*([^|]+?)(?:\s*\||$)/i);
  const committees = grab(/Committees?:\s*([^|]+?)(?:\s*\||$)/i);
  const fmt = grab(/Format:\s*([^|]+?)(?:\s*\||$)/i);
  const chiefGuest = grab(/Chief Guest:\s*([^|]+?)(?:\s*\||$)/i);
  const sponsors = grab(/Sponsors?:\s*([^|]+?)(?:\s*\.\s*[A-Z]|$)/i);

  let footfall: string | null = null;
  let footfallLabel: string | null = null;
  if (footfallMatch) {
    footfall = footfallMatch[1].trim();
    footfallLabel = "Footfall";
  } else if (playersMatch) {
    footfall = playersMatch[1].trim();
    footfallLabel = teamsMatch ? `Players · ${teamsMatch[1].trim()} Teams` : "Players";
  }

  const committeesOrFormat = committees || fmt;
  const committeesLabel = committees ? "Committees" : fmt ? "Format" : null;
  const isComingSoon = /coming soon/i.test(description);

  return {
    footfall,
    footfallLabel,
    dateRange,
    committeesOrFormat,
    committeesLabel,
    chiefGuest,
    sponsors: sponsors ? sponsors.replace(/\.$/, "") : null,
    isComingSoon,
  };
}

// Safe date formatter
function safeFormat(dateStr: string | Date | null | undefined, fmt: string): string | null {
  if (!dateStr) return null;
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return null;
    return format(d, fmt);
  } catch { return null; }
}

const MUN3_ID = "netvent-mun-3-vadodara";

export default function Events() {
  const [tab, setTab] = useState<"UPCOMING" | "PAST">("UPCOMING");
  const [posterOpen, setPosterOpen] = useState(false);
  const { data: rawEvents, isLoading } = useListEvents({ status: tab });
  const baseList = (rawEvents?.data ?? []).filter((e) => !HIDDEN_EVENT_IDS.includes(e.id));
  const mun3 = {
    id: MUN3_ID,
    title: MAIN_EVENT.name,
    description: null,
    venue: MAIN_EVENT.venue,
    eventDate: null,
    status: "UPCOMING",
    coverImageUrl: "/events/mun-3-banner.jpg",
  } as any;
  const eventsData = { data: tab === "UPCOMING" ? [mun3, ...baseList] : baseList };

  return (
    <AppLayout>
      <div className="bg-muted/30 py-12 border-b border-border/50">
        <div className="container mx-auto px-4">
          <h1 className="font-heading text-4xl font-bold mb-4">Events & Gatherings</h1>
          <p className="text-xl text-muted-foreground">
            Meet the Parivaar in real life and online. Learn, connect, and grow.
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        <Tabs value={tab} onValueChange={(v) => setTab(v as any)} className="w-full">
          <TabsList className="mb-8">
            <TabsTrigger value="UPCOMING" className="text-base px-6">Upcoming</TabsTrigger>
            <TabsTrigger value="PAST" className="text-base px-6">Past</TabsTrigger>
          </TabsList>

          <TabsContent value={tab} className="mt-0">
            {isLoading ? (
              <div className="text-center py-20 text-muted-foreground">Loading events...</div>
            ) : eventsData?.data && eventsData.data.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
                {eventsData.data.map((event) => {
                  const meta = parseEventMeta(event.description);
                  const isUpcoming = event.status === "UPCOMING";

                  return (
                    <Card
                      key={event.id}
                      className="overflow-hidden border-border/50 shadow-sm hover:shadow-md transition-shadow duration-300 flex flex-col h-full"
                    >
                      {/* Cover image */}
                      <div className="aspect-[16/9] bg-muted relative flex-shrink-0">
                        {event.coverImageUrl ? (
                          <img
                            src={event.coverImageUrl}
                            alt={event.title}
                            className={`w-full h-full object-cover ${event.id === MUN3_ID ? "cursor-zoom-in" : ""}`}
                            onClick={event.id === MUN3_ID ? () => setPosterOpen(true) : undefined}
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center"
                            style={{ background: "linear-gradient(135deg, #0E1B2A, #00CCC4)" }}>
                            <Calendar className="w-12 h-12 opacity-30 text-white" />
                          </div>
                        )}

                        {!isUpcoming && (
                          <div className="absolute top-4 left-4 backdrop-blur px-3 py-1 rounded-md text-sm font-semibold shadow-sm"
                            style={{ background: "rgba(255,255,255,0.95)", color: "#0E1B2A", border: "1px solid rgba(0,0,0,0.08)" }}>
                            {meta.dateRange || safeFormat(event.eventDate, "MMM d, yyyy") || ""}
                          </div>
                        )}
                      </div>

                      {/* Body */}
                      <CardContent className="p-6 flex-1 flex flex-col">
                        <h3 className="font-heading font-bold text-xl mb-2 line-clamp-2">
                          {event.title}
                        </h3>

                        {isUpcoming ? (
                          /* Upcoming: simple description only */
                          event.id === MUN3_ID ? (
                            <div className="space-y-2 text-sm">
                              <p className="font-semibold" style={{ color: "#B8860B" }}>{MAIN_EVENT.dates}</p>
                              <p className="flex items-start text-muted-foreground">
                                <MapPin className="w-4 h-4 mr-2.5 mt-0.5 flex-shrink-0 text-primary" />
                                <span className="leading-snug">{MAIN_EVENT.venue}</span>
                              </p>
                              <p className="text-muted-foreground">Early bird registrations are open.</p>
                            </div>
                          ) : (
                            <div className="text-sm text-muted-foreground leading-relaxed" />
                          )
                        ) : (
                          /* Past: full metadata */
                          <div className="space-y-2.5 text-sm text-muted-foreground">
                            {event.venue && (
                              <div className="flex items-start">
                                <MapPin className="w-4 h-4 mr-2.5 mt-0.5 flex-shrink-0 text-primary" />
                                <span className="leading-snug">{event.venue}</span>
                              </div>
                            )}
                            {meta.footfall && (
                              <div className="flex items-start">
                                <Users className="w-4 h-4 mr-2.5 mt-0.5 flex-shrink-0 text-primary" />
                                <span className="leading-snug">
                                  <span className="font-semibold text-foreground">{meta.footfall}</span>{" "}
                                  {meta.footfallLabel}
                                </span>
                              </div>
                            )}
                            {meta.committeesOrFormat && (
                              <div className="flex items-start">
                                <Award className="w-4 h-4 mr-2.5 mt-0.5 flex-shrink-0 text-primary" />
                                <span className="leading-snug">
                                  <span className="font-semibold text-foreground">{meta.committeesLabel}:</span>{" "}
                                  {meta.committeesOrFormat}
                                </span>
                              </div>
                            )}
                            {meta.chiefGuest && (
                              <div className="flex items-start">
                                <Mic className="w-4 h-4 mr-2.5 mt-0.5 flex-shrink-0 text-primary" />
                                <span className="leading-snug">
                                  <span className="font-semibold text-foreground">Chief Guest:</span>{" "}
                                  {meta.chiefGuest}
                                </span>
                              </div>
                            )}
                            {meta.sponsors && (
                              <div className="mt-5 pt-4 border-t border-border/50">
                                <div className="flex items-start">
                                  <Sparkles className="w-4 h-4 mr-2.5 mt-0.5 flex-shrink-0 text-primary" />
                                  <div className="flex-1">
                                    <p className="text-xs font-bold uppercase tracking-wider text-primary mb-1">Sponsors</p>
                                    <p className="text-xs text-muted-foreground leading-relaxed">{meta.sponsors}</p>
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>
                        )}

                        {/* Buttons */}
                        <div className="mt-4 pt-4 border-t border-border/50 flex gap-2 flex-wrap">
                          {event.id !== MUN3_ID && (
                            <Link href={`/events/${event.id}`}>
                              <button className="flex-1 px-4 py-2.5 rounded-lg text-sm font-semibold border transition-colors"
                                style={{ borderColor: "#00CCC4", color: "#00CCC4", background: "transparent" }}>
                                View Details
                              </button>
                            </Link>
                          )}
                          {event.id === MUN3_ID && (
                            <button onClick={() => setPosterOpen(true)}
                              className="px-4 py-2.5 rounded-lg text-sm font-semibold border transition-colors"
                              style={{ borderColor: "#D4A017", color: "#B8860B", background: "transparent" }}>
                              View poster
                            </button>
                          )}
                          {event.id === MUN3_ID && (
                            <a {...registerLinkProps} style={{ flex: 1 }}>
                              <button className="w-full px-4 py-2.5 rounded-lg text-sm font-semibold text-white transition-colors"
                                style={{ background: "#D4A017" }}>
                                Register Now
                              </button>
                            </a>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-20 bg-muted/20 rounded-xl border border-dashed border-border">
                <Calendar className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
                <h3 className="font-heading text-xl font-bold mb-2">No events found</h3>
                <p className="text-muted-foreground">
                  {tab === "UPCOMING" ? "We are planning new events. Check back soon!" : "No past events to show."}
                </p>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>

      {posterOpen && (
        <div onClick={() => setPosterOpen(false)}
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 cursor-zoom-out"
          style={{ background: "rgba(5,10,20,0.88)" }}>
          <img src="/events/mun-3-poster.jpg" alt="NetVent MUN 3.0 poster"
            className="max-h-[92vh] max-w-full rounded-xl shadow-2xl" />
        </div>
      )}
    </AppLayout>
  );
}
