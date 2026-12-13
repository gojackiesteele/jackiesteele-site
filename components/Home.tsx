"use client";

import { type ReactNode, useEffect, useRef, useState, useSyncExternalStore } from "react";
import LakeScene, { CAPTIONS, type Caption, type SectionId, type Sky } from "./LakeScene";

const SECTIONS: { id: SectionId; label: string }[] = [
  { id: "about", label: "About" },
  { id: "work", label: "Work" },
  { id: "gallery", label: "Gallery" },
  { id: "contact", label: "Contact" },
];

// Current conditions for Minneapolis from Open-Meteo (free, no account or key).
const WEATHER_URL =
  "https://api.open-meteo.com/v1/forecast?latitude=44.98&longitude=-93.27" +
  "&current=temperature_2m,weather_code&temperature_unit=fahrenheit";

function describe(code: number): { label: string; sky: Sky } {
  if (code === 0) return { label: "Clear", sky: "clear" };
  if (code === 1) return { label: "Mostly clear", sky: "clear" };
  if (code === 2) return { label: "Partly cloudy", sky: "cloud" };
  if (code === 3) return { label: "Cloudy", sky: "cloud" };
  if (code === 45 || code === 48) return { label: "Foggy", sky: "cloud" };
  if (code >= 51 && code <= 57) return { label: "Drizzle", sky: "rain" };
  if (code >= 61 && code <= 67) return { label: "Rain", sky: "rain" };
  if (code >= 71 && code <= 77) return { label: "Snow", sky: "snow" };
  if (code >= 80 && code <= 82) return { label: "Showers", sky: "rain" };
  if (code === 85 || code === 86) return { label: "Snow showers", sky: "snow" };
  if (code >= 95) return { label: "Thunderstorms", sky: "rain" };
  return { label: "", sky: "clear" };
}

function subscribeHash(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}

function closeSection() {
  history.pushState(null, "", window.location.pathname + window.location.search);
  window.dispatchEvent(new HashChangeEvent("hashchange"));
}

function toggleTheme() {
  const root = document.documentElement;
  const next = root.dataset.theme === "light" ? "dark" : "light";
  root.dataset.theme = next;
  try {
    localStorage.setItem("theme", next);
  } catch {
    // Private browsing can block storage; the toggle still works for this visit.
  }
}

function toggleSound() {
  const root = document.documentElement;
  const next = root.dataset.sound === "off" ? "on" : "off";
  root.dataset.sound = next;
  try {
    localStorage.setItem("sound", next);
  } catch {
    // See toggleTheme.
  }
  // Lets the scene cut off anything that is still playing.
  window.dispatchEvent(new Event("soundchange"));
}

export default function Home({ sections }: { sections: Record<SectionId, ReactNode> }) {
  const hash = useSyncExternalStore(
    subscribeHash,
    () => window.location.hash.slice(1),
    () => "",
  );
  const open = SECTIONS.find((s) => s.id === hash)?.id ?? null;
  const panel = useRef<HTMLDivElement>(null);
  const [labels, setLabels] = useState(true);
  const [caption, setCaption] = useState<Caption>(CAPTIONS.intro);
  const [weather, setWeather] = useState<{ temp: number; label: string; sky: Sky } | null>(null);

  useEffect(() => {
    const stop = new AbortController();
    fetch(WEATHER_URL, { signal: stop.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error("weather unavailable"))))
      .then((data) => {
        const temp = Number(data?.current?.temperature_2m);
        const code = Number(data?.current?.weather_code);
        if (Number.isFinite(temp) && Number.isFinite(code)) {
          setWeather({ temp: Math.round(temp), ...describe(code) });
        }
      })
      .catch(() => {
        // The weather is a nice extra; the site works the same without it.
      });
    return () => stop.abort();
  }, []);

  useEffect(() => {
    if (!open) return;
    panel.current?.focus();
    function onKey(e: KeyboardEvent) {
      // The photo viewer handles its own Escape first.
      if (e.key === "Escape" && !document.querySelector(".lightbox")) closeSection();
    }
    window.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [open]);

  return (
    <div className="home">
      <main className="stage">
        <LakeScene sky={weather?.sky ?? "clear"} labels={labels} onCaption={setCaption} />

        <div className="intro">
          <h1>Hi, I&apos;m Jackie.</h1>
          <p>
            AI Solutions Engineer in Minneapolis. I help teams put GenAI and agentic automation to
            work, ride long miles, and keep one ear out for loons.
          </p>
        </div>

        <nav className="nav">
          {SECTIONS.map((s) => (
            <a key={s.id} href={`#${s.id}`} aria-current={open === s.id ? "page" : undefined}>
              {s.label}
            </a>
          ))}
          <button type="button" className="theme-toggle sound-toggle" onClick={toggleSound} aria-label="Turn sound on or off">
            <svg className="icon-sound-on" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4 9.5h3.5L12 5.5v13L7.5 14.5H4z" fill="currentColor" />
              <path d="M15.5 9a4.5 4.5 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
            <svg className="icon-sound-off" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4 9.5h3.5L12 5.5v13L7.5 14.5H4z" fill="currentColor" />
              <path d="M16 9.5l5 5M21 9.5l-5 5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </button>
          <button type="button" className="theme-toggle" onClick={toggleTheme} aria-label="Switch between light and dark mode">
            <svg className="icon-sun" viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="12" cy="12" r="4.5" fill="currentColor" />
              <path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
            <svg className="icon-moon" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z" fill="currentColor" />
            </svg>
          </button>
        </nav>
      </main>

      <footer className="bar">
        <p className="weather">
          <span className="weather-dot" />
          Minneapolis, MN
          {weather && (
            <>
              {" · "}
              {weather.temp}°F
              {weather.label && ` · ${weather.label}`}
            </>
          )}
        </p>
        <p className="scene-caption" aria-live="polite">
          {caption.text}{" "}
          {caption.to && (
            <a href={`#${caption.to}`} className="caption-link">
              {caption.link} →
            </a>
          )}
        </p>
        <button type="button" className="label-toggle" onClick={() => setLabels(!labels)} aria-pressed={labels}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z" />
            <circle cx="12" cy="12" r="2.8" />
            {labels && <path d="M4 3l16 18" />}
          </svg>
          {labels ? "Hide labels" : "Show labels"}
        </button>
      </footer>

      {open && (
        <div className="modal" onClick={closeSection}>
          <div
            ref={panel}
            className={`modal-panel modal-${open}`}
            role="dialog"
            aria-modal="true"
            aria-label={SECTIONS.find((s) => s.id === open)?.label}
            tabIndex={-1}
            onClick={(e) => e.stopPropagation()}
          >
            <button type="button" className="modal-close" aria-label="Close" onClick={closeSection}>
              ×
            </button>
            {sections[open]}
          </div>
        </div>
      )}
    </div>
  );
}
