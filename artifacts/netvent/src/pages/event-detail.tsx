import { Link, useParams } from "wouter";
import { useGetEvent, getGetEventQueryKey } from "@workspace/api-client-react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Calendar, MapPin } from "lucide-react";
import { HIDDEN_EVENT_IDS } from "@/lib/event-config";

const TEAL = "#3FA796";
const NAVY = "#0E1B2A";

export default function EventDetail() {
  const { eventId } = useParams<{ eventId: string }>();

  const { data: eventResponse, isLoading } = useGetEvent(eventId || "", {
    query: { enabled: !!eventId, queryKey: getGetEventQueryKey(eventId || "") },
  });
  const event = eventId && HIDDEN_EVENT_IDS.includes(eventId) ? undefined : eventResponse?.data;

  if (isLoading) {
    return <AppLayout><div className="container py-20 text-center" style={{ color: "#4A5568" }}>Loading event…</div></AppLayout>;
  }

  if (!event) {
    return (
      <AppLayout>
        <div className="container py-20 text-center" style={{ color: "#4A5568" }}>
          <p className="mb-4">Event not found.</p>
          <Link href="/events"><Button variant="outline" style={{ borderColor: TEAL, color: TEAL }}>Back to Events</Button></Link>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div style={{ background: "#f7fafa", minHeight: "calc(100vh - 16rem)", padding: "60px 24px" }}>
        <div style={{ maxWidth: 800, margin: "0 auto" }}>
          <Link href="/events">
            <button style={{ display: "inline-flex", alignItems: "center", gap: 6, color: TEAL, fontSize: 14, marginBottom: 32, background: "none", border: "none", cursor: "pointer", fontWeight: 600 }}>
              <ArrowLeft size={16} /> Back to Events
            </button>
          </Link>
          <div style={{ background: "white", borderRadius: 20, overflow: "hidden", boxShadow: "0 4px 24px rgba(0,0,0,0.08)" }}>
            <div style={{ height: 200, background: `linear-gradient(120deg, ${TEAL}, #2d8576)`, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Calendar size={64} style={{ color: "rgba(255,255,255,0.3)" }} />
            </div>
            <div style={{ padding: "40px" }}>
              <h1 style={{ fontSize: "2rem", fontWeight: 700, color: NAVY, marginBottom: 12 }}>{event.title}</h1>
              {event.venue && (
                <p style={{ display: "flex", alignItems: "center", gap: 6, color: "#718096", marginBottom: 8, fontSize: "0.95rem" }}>
                  <MapPin size={16} style={{ color: TEAL }} /> {event.venue}
                </p>
              )}
              {event.eventDate && (
                <p style={{ display: "flex", alignItems: "center", gap: 6, color: "#718096", marginBottom: 24, fontSize: "0.95rem" }}>
                  <Calendar size={16} style={{ color: TEAL }} />
                  {new Date(event.eventDate).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}
                </p>
              )}
              {event.description && (
                <p style={{ color: "#4A5568", lineHeight: 1.8, fontSize: "1rem" }}>{event.description}</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
