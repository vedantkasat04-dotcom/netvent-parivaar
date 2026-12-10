import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { MAIN_EVENT, registerLinkProps } from "@/lib/event-config";

const KEY = "nvp_reminder_hidden_until";
const HIDE_ROUTES = ["/login", "/signup", "/dashboard", "/forgot-password", "/reset-password"];
const DAY = 24 * 60 * 60 * 1000;

function hiddenUntil(): number {
  try { return Number(localStorage.getItem(KEY) || 0); } catch { return 0; }
}
function hideFor(ms: number) {
  try { localStorage.setItem(KEY, String(Date.now() + ms)); } catch {}
}

export function ScrollReminder() {
  const [location] = useLocation();
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (HIDE_ROUTES.some(r => location.startsWith(r)) || Date.now() < hiddenUntil()) {
      setShow(false);
      return;
    }
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (max > 0 && window.scrollY / max > 0.4) setShow(true);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, [location]);

  if (!show) return null;

  return (
    <div
      role="complementary"
      style={{
        position: "fixed", left: 12, right: 12, bottom: 12, zIndex: 900,
        maxWidth: 560, margin: "0 auto",
        background: "#0E1B2A", color: "white",
        borderRadius: 14, padding: "10px 12px 10px 16px",
        display: "flex", alignItems: "center", gap: 12,
        boxShadow: "0 10px 30px rgba(0,0,0,0.3)",
      }}
    >
      <span style={{ flex: 1, fontSize: 14, lineHeight: 1.35 }}>
        <strong style={{ color: "#D4A017" }}>Register Now.</strong> {MAIN_EVENT.shortName} is waiting for you.
      </span>
      <a
        {...registerLinkProps}
        onClick={() => hideFor(7 * DAY)}
        style={{ background: "#D4A017", color: "white", fontWeight: 700, fontSize: 13, padding: "8px 14px", borderRadius: 999, textDecoration: "none", whiteSpace: "nowrap" }}
      >
        Register
      </a>
      <button
        aria-label="Dismiss"
        onClick={() => { hideFor(DAY); setShow(false); }}
        style={{ background: "transparent", border: "none", color: "rgba(255,255,255,0.7)", fontSize: 20, cursor: "pointer", lineHeight: 1 }}
      >
        ×
      </button>
    </div>
  );
}
