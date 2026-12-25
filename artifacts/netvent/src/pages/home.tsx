import { useState, useEffect, useRef } from "react";
import { Link } from "wouter";
import { MAIN_EVENT, registerLinkProps } from "@/lib/event-config";
import { AppLayout } from "@/components/layout/AppLayout";
import { ArrowRight } from "lucide-react";

// -----------------------------------------------------------------------------
// HERO IMAGES: gallery photos in /public/gallery/ (to change, edit the paths below)
// -----------------------------------------------------------------------------
const HERO_IMAGES = [
  { src: "/gallery/gallery-03.jpg", objectPosition: "50% 35%" },
  { src: "/gallery/hero-mun2.jpg", objectPosition: "50% 55%" },
  { src: "/gallery/gallery-02.jpg", objectPosition: "50% 40%" },
  { src: "/gallery/hero-spl.jpg", objectPosition: "50% 40%" },
  { src: "/gallery/gallery-01.jpg", objectPosition: "50% 80%" },
];

const NAVY = "#0A1628";
const CREAM = "#F6F4EE";
const GOLD = "#D4A017";
const TEAL = "#3FA796";
const INK = "#0E1B2A";
const BODY = "#4A5568";

const SPONSORS = [
  "Harsha Engineers",
  "New Edge",
  "Kangen",
  "Urban Jungle",
  "Madhuvan Group",
  "Decathlon",
  "Rasna",
  "Woogom",
  "Neutron Jeans",
];

// Gentle reveal for a whole block (used once per section, not for every line)
function useReveal(delay = 0) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setTimeout(() => setVisible(true), delay); observer.disconnect(); } },
      { threshold: 0.12 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [delay]);
  const style: React.CSSProperties = {
    opacity: visible ? 1 : 0,
    transform: visible ? "translateY(0)" : "translateY(22px)",
    transition: "opacity 0.7s ease, transform 0.7s cubic-bezier(.2,.7,.2,1)",
  };
  return { ref, style };
}

function useCountUp(target: number, suffix = "", duration = 2000) {
  const ref = useRef<HTMLDivElement>(null);
  const [display, setDisplay] = useState("0");
  const hasRun = useRef(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasRun.current) {
          hasRun.current = true;
          const start = Date.now();
          const tick = () => {
            const p = Math.min((Date.now() - start) / duration, 1);
            const eased = 1 - Math.pow(1 - p, 3);
            if (p < 1) { setDisplay(String(Math.floor(eased * target))); requestAnimationFrame(tick); }
            else setDisplay(target + suffix);
          };
          requestAnimationFrame(tick);
          observer.disconnect();
        }
      },
      { threshold: 0.5 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [target, suffix, duration]);
  return { ref, display };
}

// ---------------------------------------------------------------------------
// 1. HERO
// ---------------------------------------------------------------------------
function HeroSection() {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setCurrent((c) => (c + 1) % HERO_IMAGES.length), 6500);
    return () => clearInterval(t);
  }, []);

  const word = "PARIVAAR".split("");

  return (
    <section className="relative overflow-hidden" style={{ background: NAVY, minHeight: "100svh" }}>
      {HERO_IMAGES.map((img, i) => (
        <img
          key={img.src}
          src={img.src}
          alt=""
          aria-hidden={i !== current}
          className="absolute inset-0 w-full h-full object-cover"
          style={{
            objectPosition: img.objectPosition,
            opacity: i === current ? 1 : 0,
            transform: i === current ? "scale(1.06)" : "scale(1)",
            transition: "opacity 1.4s ease-in-out, transform 9s ease-out",
          }}
        />
      ))}
      {/* dark layers so the words are easy to read */}
      <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, rgba(10,22,40,0.55) 0%, rgba(10,22,40,0.35) 35%, rgba(10,22,40,0.92) 100%)" }} />
      <div className="absolute inset-0" style={{ background: "linear-gradient(90deg, rgba(10,22,40,0.65) 0%, rgba(10,22,40,0) 70%)" }} />

      <div className="relative container mx-auto px-5 flex flex-col justify-end"
        style={{ minHeight: "100svh", paddingTop: "130px", paddingBottom: "clamp(48px, 8vh, 88px)" }}>

        <p className="nv-hand" style={{ color: GOLD, fontSize: "clamp(1.9rem, 4.5vw, 3rem)", lineHeight: 1, marginBottom: "0.4rem", transform: "rotate(-2deg)", transformOrigin: "left bottom" }}>
          Bharat ka apna
        </p>

        <h1 aria-label="Parivaar" className="font-heading" style={{
          color: CREAM, fontWeight: 800, lineHeight: 0.9, letterSpacing: "-0.03em",
          fontSize: "clamp(3.4rem, 15.5vw, 12.5rem)", margin: 0,
        }}>
          {word.map((ch, i) => (
            <span key={i} aria-hidden="true" className="nv-drop" style={{ animationDelay: `${300 + i * 75}ms` }}>{ch}</span>
          ))}
        </h1>

        <p className="nv-rise" style={{ color: "rgba(246,244,238,0.85)", fontSize: "clamp(1.05rem, 2vw, 1.4rem)", maxWidth: "34rem", marginTop: "1.4rem", lineHeight: 1.5, animationDelay: "1100ms" }}>
          India's youth community for events, ideas and people worth knowing.
        </p>

        <div className="nv-rise flex flex-wrap items-center gap-x-7 gap-y-4" style={{ marginTop: "2rem", animationDelay: "1300ms" }}>
          <a {...registerLinkProps}
            className="inline-flex items-center gap-2 rounded-full font-semibold transition-transform hover:-translate-y-0.5"
            style={{ background: GOLD, color: NAVY, padding: "0.95rem 1.8rem", fontSize: "1.02rem" }}>
            Register for {MAIN_EVENT.shortName} <ArrowRight className="w-4 h-4" />
          </a>
          <Link href="/join" className="font-semibold underline underline-offset-[6px] decoration-1 transition-colors hover:text-white"
            style={{ color: "rgba(246,244,238,0.9)", fontSize: "1.02rem" }}>
            Join the Parivaar
          </Link>
        </div>

        <p className="nv-rise" style={{ color: "rgba(246,244,238,0.6)", fontSize: "0.9rem", marginTop: "1.6rem", animationDelay: "1500ms" }}>
          {MAIN_EVENT.dates} &nbsp;·&nbsp; {MAIN_EVENT.venue}
        </p>

        <div className="absolute right-5 bottom-8 hidden sm:flex items-center gap-2">
          {HERO_IMAGES.map((_, i) => (
            <button key={i} onClick={() => setCurrent(i)} aria-label={`Photo ${i + 1}`}
              style={{ width: i === current ? 28 : 8, height: 8, borderRadius: 9999, background: i === current ? GOLD : "rgba(246,244,238,0.45)", transition: "all .3s" }} />
          ))}
        </div>
      </div>

      <style>{`
        .nv-hand { font-family: var(--font-hand); font-weight: 700; }
        .nv-drop { display: inline-block; animation: nv-drop .8s cubic-bezier(.2,.8,.2,1) both; }
        .nv-rise { animation: nv-rise .9s cubic-bezier(.2,.8,.2,1) both; }
        @keyframes nv-drop { from { opacity: 0; transform: translateY(-0.55em) rotate(-5deg); } to { opacity: 1; transform: none; } }
        @keyframes nv-rise { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: none; } }
        @media (prefers-reduced-motion: reduce) { .nv-drop, .nv-rise { animation: none; } }
      `}</style>
    </section>
  );
}

// ---------------------------------------------------------------------------
// 2. NUMBERS
// ---------------------------------------------------------------------------
function StatItem({ value, suffix, label }: { value: number; suffix: string; label: string }) {
  const { ref, display } = useCountUp(value, suffix);
  return (
    <div ref={ref} className="px-3 text-center">
      <div className="font-heading" style={{ fontWeight: 800, fontSize: "clamp(2.8rem, 7vw, 5rem)", color: CREAM, lineHeight: 1, letterSpacing: "-0.03em" }}>
        {display}
      </div>
      <p style={{ color: GOLD, fontSize: "0.8rem", fontWeight: 600, letterSpacing: "0.18em", textTransform: "uppercase", marginTop: "0.9rem" }}>
        {label}
      </p>
    </div>
  );
}

function StatsBanner() {
  const reveal = useReveal();
  return (
    <section style={{ background: NAVY, borderTop: "1px solid rgba(246,244,238,0.08)" }}>
      <div ref={reveal.ref} style={reveal.style} className="container mx-auto px-4 py-16 md:py-20">
        <p className="nv-hand text-center" style={{ color: GOLD, fontSize: "1.7rem", marginBottom: "2.2rem", fontFamily: "var(--font-hand)", fontWeight: 700 }}>
          NetVent so far
        </p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-y-12 md:gap-y-0 md:divide-x" style={{ ["--tw-divide-opacity" as any]: 1 }}>
          <StatItem value={1000} suffix="+" label="Youth connected" />
          <StatItem value={3} suffix="" label="Cities" />
          <StatItem value={75} suffix="+" label="Parivaar members" />
          <StatItem value={4} suffix="" label="Events organised" />
        </div>
      </div>
      <style>{`.divide-x > * { border-color: rgba(246,244,238,0.12); }`}</style>
    </section>
  );
}

// ---------------------------------------------------------------------------
// 3. WHAT IS NETVENT
// ---------------------------------------------------------------------------
function WhatIsNetVent() {
  const left = useReveal();
  const right = useReveal(150);
  return (
    <section style={{ background: CREAM }} className="py-20 md:py-28 px-5">
      <div className="container mx-auto max-w-6xl grid md:grid-cols-2 gap-14 md:gap-20 items-center">
        <div ref={left.ref} style={left.style}>
          <p className="font-semibold" style={{ color: TEAL, fontSize: "0.82rem", letterSpacing: "0.2em", textTransform: "uppercase", marginBottom: "1rem" }}>
            What is NetVent
          </p>
          <h2 className="font-heading" style={{ fontWeight: 800, color: INK, fontSize: "clamp(2.2rem, 5vw, 3.6rem)", lineHeight: 1.02, marginBottom: "1.6rem" }}>
            Networking through <span style={{ color: TEAL }}>events.</span>
          </h2>
          <div className="space-y-5" style={{ color: BODY, fontSize: "1.08rem", lineHeight: 1.75 }}>
            <p>We host Model UN conferences, community nights and special events, all built around one idea: getting the right people into the same room.</p>
            <p>These are not boring gatherings. They are rooms where ideas get shared, conversations mean something, and a chat today can turn into your next big collaboration.</p>
          </div>

          <h3 className="font-heading" style={{ fontWeight: 800, color: INK, fontSize: "clamp(1.5rem, 3vw, 2rem)", margin: "2.6rem 0 1rem" }}>
            And then, the <span style={{ color: TEAL }}>Parivaar.</span>
          </h3>
          <div className="space-y-5" style={{ color: BODY, fontSize: "1.08rem", lineHeight: 1.75 }}>
            <p>NetVent is more than events. It is a youth community with the ambition of professionals and the warmth of a family. You don't attend and go home. You join a network that stays with you.</p>
            <p>Peers who celebrate your wins, back you on the hard days and push you further. No forced networking. Real relationships that last long after the event ends.</p>
          </div>
          <p style={{ fontFamily: "var(--font-hand)", fontWeight: 700, color: "#B8860B", fontSize: "clamp(2rem, 4vw, 2.8rem)", marginTop: "1.6rem", transform: "rotate(-1.5deg)", transformOrigin: "left" }}>
            It becomes your Parivaar.
          </p>
        </div>

        <div ref={right.ref} style={right.style} className="relative mx-auto w-full max-w-[520px]">
          <img src="/gallery/gallery-04.jpg" alt="NetVent Model UN delegates"
            className="w-full object-cover shadow-xl" style={{ aspectRatio: "5/4", borderRadius: "1.6rem" }} />
          <img src="/gallery/nv-04.jpg" alt="A delegate speaking at NetVent MUN"
            className="absolute object-cover shadow-2xl"
            style={{ width: "44%", aspectRatio: "4/5", right: "-4%", bottom: "-12%", borderRadius: "1.2rem", border: `6px solid ${CREAM}`, objectPosition: "50% 30%" }} />
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// 4. FOUNDERS
// ---------------------------------------------------------------------------
function FounderCard({ name, title, quote, photoSrc, face, delay, zoom = 1.18 }: {
  name: string; title: string; quote: string; photoSrc: string; face: string; delay: number; zoom?: number;
}) {
  const reveal = useReveal(delay);
  const [imgErr, setImgErr] = useState(false);
  return (
    <div ref={reveal.ref} style={reveal.style} className="text-center md:text-left">
      <div className="mx-auto md:mx-0 overflow-hidden"
        style={{ width: "min(100%, 300px)", aspectRatio: "4/5", borderRadius: "999px 999px 28px 28px", background: "linear-gradient(135deg, #1a3040, #3FA796)" }}>
        {!imgErr ? (
          <img src={photoSrc} alt={name} onError={() => setImgErr(true)}
            className="w-full h-full object-cover"
            style={{ objectPosition: face, transform: `scale(${zoom})`, transformOrigin: face }} />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <span className="font-heading" style={{ fontSize: "5rem", color: "rgba(255,255,255,0.3)", fontWeight: 800 }}>{name.charAt(0)}</span>
          </div>
        )}
      </div>
      <h3 className="font-heading" style={{ color: CREAM, fontWeight: 800, fontSize: "1.8rem", marginTop: "1.6rem" }}>{name}</h3>
      <p style={{ color: GOLD, fontWeight: 600, fontSize: "0.9rem", letterSpacing: "0.12em", textTransform: "uppercase", margin: "0.3rem 0 1.2rem" }}>{title}</p>
      <blockquote style={{ color: "rgba(246,244,238,0.78)", fontSize: "1.02rem", lineHeight: 1.7, maxWidth: "30rem" }} className="mx-auto md:mx-0">
        "{quote}"
      </blockquote>
    </div>
  );
}

function FoundersDesk() {
  const head = useReveal();
  return (
    <section className="py-20 md:py-28 px-5" style={{ background: NAVY }}>
      <div className="container mx-auto max-w-5xl">
        <div ref={head.ref} style={head.style} className="text-center mb-14 md:mb-20">
          <p className="nv-hand-label" style={{ fontFamily: "var(--font-hand)", fontWeight: 700, color: GOLD, fontSize: "1.7rem" }}>meet the two behind it</p>
          <h2 className="font-heading" style={{ fontWeight: 800, color: CREAM, fontSize: "clamp(2rem, 5vw, 3.4rem)", lineHeight: 1.05 }}>
            From the Founders' Desk
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-16 md:gap-14 items-start">
          <FounderCard
            name="Parth Kasat" title="Founder" delay={0}
            quote="NetVent began with a simple ideology: just as human evolution relied on the building of societies, today's youth need strong communities to come together and create something meaningful. Ultimately, we believe that true power lies in connection and networking."
            photoSrc="/founders/parth.jpg" face="36% 22%" zoom={1.9}
          />
          <FounderCard
            name="Vedant Kasat" title="Co-Founder" delay={150}
            quote="Every event has taught me one thing: people aren't just looking for certificates or networking. They're looking for genuine connections. That's what we're trying to build with NetVent."
            photoSrc="/founders/vedant.jpg" face="52% 24%"
          />
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// 5. PARTNERS
// ---------------------------------------------------------------------------
function SponsorsCarousel() {
  const loop = [...SPONSORS, ...SPONSORS];
  return (
    <section className="py-14" style={{ background: CREAM, borderBottom: "1px solid rgba(14,27,42,0.08)" }}>
      <p className="text-center" style={{ color: TEAL, fontSize: "0.8rem", fontWeight: 700, letterSpacing: "0.28em", textTransform: "uppercase", marginBottom: "1.8rem" }}>
        Our partners
      </p>
      <div className="relative w-full overflow-hidden" style={{
        maskImage: "linear-gradient(to right, transparent 0%, black 8%, black 92%, transparent 100%)",
        WebkitMaskImage: "linear-gradient(to right, transparent 0%, black 8%, black 92%, transparent 100%)",
      }}>
        <div className="flex items-center gap-14 py-2 nv-marquee" style={{ width: "max-content" }}>
          {loop.map((name, i) => (
            <div key={`${name}-${i}`} className="flex items-center gap-14 flex-shrink-0">
              <span className="font-heading whitespace-nowrap select-none"
                style={{ fontWeight: 700, fontSize: "clamp(1.2rem, 2.2vw, 1.7rem)", color: "rgba(14,27,42,0.5)", letterSpacing: "-0.01em" }}>
                {name}
              </span>
              <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: GOLD }} />
            </div>
          ))}
        </div>
      </div>
      <style>{`
        .nv-marquee { animation: nv-marquee 45s linear infinite; }
        .nv-marquee:hover { animation-play-state: paused; }
        @keyframes nv-marquee { 0% { transform: translateX(0); } 100% { transform: translateX(-50%); } }
        @media (prefers-reduced-motion: reduce) { .nv-marquee { animation: none; } }
      `}</style>
    </section>
  );
}

// ---------------------------------------------------------------------------
// 6. FINAL CALL
// ---------------------------------------------------------------------------
function CTABanner() {
  const reveal = useReveal();
  return (
    <section className="py-16 md:py-24 px-5" style={{ background: CREAM }}>
      <div ref={reveal.ref} style={reveal.style} className="container mx-auto max-w-5xl">
        <div className="text-center" style={{ background: NAVY, borderRadius: "2rem", padding: "clamp(3rem, 8vw, 5.5rem) 1.5rem" }}>
          <p style={{ fontFamily: "var(--font-hand)", fontWeight: 700, color: GOLD, fontSize: "clamp(1.7rem, 3.5vw, 2.3rem)", transform: "rotate(-2deg)" }}>come say hi</p>
          <h2 className="font-heading" style={{ fontWeight: 800, color: CREAM, fontSize: "clamp(2.2rem, 6vw, 4rem)", lineHeight: 1.02, margin: "0.3rem 0 1.2rem" }}>
            Your Parivaar is waiting.
          </h2>
          <p style={{ color: "rgba(246,244,238,0.7)", fontSize: "1.1rem", maxWidth: "30rem", margin: "0 auto 2.2rem", lineHeight: 1.6 }}>
            Join young people from across Bharat who are building, learning and showing up for each other.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-7 gap-y-4">
            <Link href="/join" className="inline-flex items-center gap-2 rounded-full font-semibold transition-transform hover:-translate-y-0.5"
              style={{ background: GOLD, color: NAVY, padding: "0.95rem 1.9rem", fontSize: "1.02rem" }}>
              Join the Parivaar <ArrowRight className="w-4 h-4" />
            </Link>
            <Link href="/events" className="font-semibold underline underline-offset-[6px] decoration-1 transition-colors hover:text-white"
              style={{ color: "rgba(246,244,238,0.9)", fontSize: "1.02rem" }}>
              Explore events
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <AppLayout>
      <HeroSection />
      <StatsBanner />
      <WhatIsNetVent />
      <FoundersDesk />
      <SponsorsCarousel />
      <CTABanner />
    </AppLayout>
  );
}
