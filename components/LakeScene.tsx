"use client";

import { useEffect, useRef, useState } from "react";
import { lakeBack, lakeFront } from "./lakeArt";

type AudioWindow = Window & { webkitAudioContext?: typeof AudioContext };

export type Sky = "clear" | "cloud" | "rain" | "snow";
export type SectionId = "about" | "work" | "gallery" | "contact";

type Moment = "intro" | "tremolo" | "wail" | "bike";

export type Caption = { text: string; to?: SectionId; link?: string };

export const CAPTIONS: Record<Moment, Caption> = {
  intro: { text: "Tap the loons, the bike and the skyline for sound." },
  tremolo: {
    text: "The tremolo: the laughing call, and what I'm known for.",
    to: "about",
    link: "More about me",
  },
  wail: {
    text: 'The wail: a long "where are you?" across the water.',
    to: "contact",
    link: "Come find me",
  },
  bike: {
    text: "Coasting on the lake path. That buzz is the freewheel.",
    to: "gallery",
    link: "See the gallery",
  },
};

// Labels that point at each tappable spot. Coordinates are in the scene's drawing units
// (the original art is 640 wide by 400 tall; the sky continues above it).
const LABELS: { to: SectionId; text: string; dot: [number, number]; pill: [number, number] }[] = [
  { to: "work", text: "Work", dot: [162, 138], pill: [286, 66] },
  { to: "about", text: "About me", dot: [176, 282], pill: [122, 366] },
  { to: "gallery", text: "Gallery", dot: [430, 301], pill: [398, 190] },
  { to: "contact", text: "Contact", dot: [548, 226], pill: [556, 172] },
];

// Tap areas, in the same drawing units: x, y, width, height.
const SPOTS = {
  skyline: [30, 84, 250, 118],
  loon: [64, 200, 214, 124],
  loonSmall: [490, 178, 120, 60],
  bike: [296, 236, 276, 162],
} as const;

function box([x, y, w, h]: readonly [number, number, number, number]) {
  return { "--x": x, "--y": y, "--w": w, "--h": h } as React.CSSProperties;
}

// Fixed positions so the weather looks the same on the server and in the browser.
const FLAKES = Array.from({ length: 36 }, (_, i) => ({
  x: (i * 97) % 640,
  delay: ((i * 37) % 60) / 10,
  size: 1.4 + (i % 3) * 0.7,
}));
const FLAKE_SPREAD = 2.6; // spreads the weather across wide screens

export default function LakeScene({
  sky,
  labels,
  onCaption,
}: {
  sky: Sky;
  labels: boolean;
  onCaption: (caption: Caption) => void;
}) {
  const audio = useRef<AudioContext | null>(null);
  const tremoloClip = useRef<HTMLAudioElement | null>(null);
  const [bigWide, setBigWide] = useState(false);
  const [smallWide, setSmallWide] = useState(false);

  // When a visitor turns sound off, stop whatever is still ringing.
  useEffect(() => {
    function onSoundChange() {
      if (document.documentElement.dataset.sound !== "off") return;
      tremoloClip.current?.pause();
      void audio.current?.suspend();
    }
    window.addEventListener("soundchange", onSoundChange);
    return () => window.removeEventListener("soundchange", onSoundChange);
  }, []);

  const muted = () => document.documentElement.dataset.sound === "off";

  function ctx(): AudioContext | null {
    if (muted()) return null;
    const Ctor = window.AudioContext ?? (window as AudioWindow).webkitAudioContext;
    if (!Ctor) return null;
    if (!audio.current) audio.current = new Ctor();
    void audio.current.resume();
    return audio.current;
  }

  // The wail and freewheel are synthesized; the tremolo below is a fallback for the recording.
  function playTremolo() {
    const a = ctx();
    if (!a) return;
    const t = a.currentTime + 0.02;
    const tone = a.createOscillator();
    const pitchWobble = a.createOscillator();
    const pitchDepth = a.createGain();
    const volumeWobble = a.createOscillator();
    const volumeDepth = a.createGain();
    const out = a.createGain();
    tone.type = "sine";
    tone.frequency.setValueAtTime(980, t);
    tone.frequency.linearRampToValueAtTime(1080, t + 0.5);
    tone.frequency.linearRampToValueAtTime(940, t + 1.4);
    pitchWobble.frequency.value = 12;
    pitchDepth.gain.value = 140;
    pitchWobble.connect(pitchDepth).connect(tone.frequency);
    volumeWobble.frequency.value = 12;
    volumeDepth.gain.value = 0.12;
    volumeWobble.connect(volumeDepth).connect(out.gain);
    out.gain.setValueAtTime(0, t);
    out.gain.linearRampToValueAtTime(0.3, t + 0.08);
    out.gain.setValueAtTime(0.3, t + 1.2);
    out.gain.linearRampToValueAtTime(0, t + 1.5);
    tone.connect(out).connect(a.destination);
    for (const osc of [tone, pitchWobble, volumeWobble]) {
      osc.start(t);
      osc.stop(t + 1.6);
    }
  }

  function playWail() {
    const a = ctx();
    if (!a) return;
    const t = a.currentTime + 0.02;
    const tone = a.createOscillator();
    const vibrato = a.createOscillator();
    const vibratoDepth = a.createGain();
    const out = a.createGain();
    tone.type = "sine";
    tone.frequency.setValueAtTime(560, t);
    tone.frequency.exponentialRampToValueAtTime(900, t + 0.7);
    tone.frequency.setValueAtTime(900, t + 1.3);
    tone.frequency.exponentialRampToValueAtTime(760, t + 2.2);
    vibrato.frequency.value = 5;
    vibratoDepth.gain.value = 9;
    vibrato.connect(vibratoDepth).connect(tone.frequency);
    out.gain.setValueAtTime(0, t);
    out.gain.linearRampToValueAtTime(0.35, t + 0.25);
    out.gain.setValueAtTime(0.35, t + 1.9);
    out.gain.linearRampToValueAtTime(0, t + 2.4);
    tone.connect(out).connect(a.destination);
    tone.start(t);
    vibrato.start(t);
    tone.stop(t + 2.5);
    vibrato.stop(t + 2.5);
  }

  // Five soft notes stepping upward, one for each job on the Work timeline.
  function playClimb() {
    const a = ctx();
    if (!a) return;
    const start = a.currentTime + 0.02;
    [523.25, 587.33, 659.25, 783.99, 1046.5].forEach((pitch, i) => {
      const t = start + i * 0.14;
      const last = i === 4;
      const ring = last ? 1.1 : 0.55;
      // A warm, rounded tone: the note itself plus a quiet octave above it.
      for (const [ratio, level] of [[1, 0.2], [2, 0.04]]) {
        const tone = a.createOscillator();
        const out = a.createGain();
        tone.type = "sine";
        tone.frequency.value = pitch * ratio;
        out.gain.setValueAtTime(0, t);
        out.gain.linearRampToValueAtTime(level, t + 0.02);
        out.gain.exponentialRampToValueAtTime(0.0001, t + ring);
        tone.connect(out).connect(a.destination);
        tone.start(t);
        tone.stop(t + ring + 0.05);
      }
    });
  }

  function playFreewheel() {
    const a = ctx();
    if (!a) return;
    const length = Math.floor(a.sampleRate * 0.004);
    const click = a.createBuffer(1, length, a.sampleRate);
    const data = click.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, 3);
    }
    const filter = a.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 3400;
    filter.Q.value = 1.8;
    const out = a.createGain();
    const start = a.currentTime + 0.02;
    out.gain.setValueAtTime(1, start);
    out.gain.linearRampToValueAtTime(0.25, start + 1.8);
    filter.connect(out).connect(a.destination);
    // Clicks start fast and slow down, like a wheel coasting.
    let t = start;
    let gap = 0.006;
    while (t < start + 1.8) {
      const src = a.createBufferSource();
      src.buffer = click;
      src.playbackRate.value = 0.85 + Math.random() * 0.3;
      src.connect(filter);
      src.start(t);
      t += gap;
      gap *= 1.03;
    }
  }

  function onBigLoon() {
    // Jackie's own tremolo recording; the synthesized call is only a fallback.
    if (!muted()) {
      try {
        if (!tremoloClip.current) tremoloClip.current = new Audio("/sounds/tremolo.mp3");
        const clip = tremoloClip.current;
        clip.currentTime = 0;
        clip.play().catch(() => {
          try {
            playTremolo();
          } catch {
            // Sound is a bonus; the caption still updates if audio is unavailable.
          }
        });
      } catch {
        // Sound is a bonus; the caption still updates if audio is unavailable.
      }
    }
    onCaption(CAPTIONS.tremolo);
    setBigWide(!bigWide);
  }

  function onSmallLoon() {
    try {
      playWail();
    } catch {
      // See onBigLoon.
    }
    onCaption(CAPTIONS.wail);
    setSmallWide(!smallWide);
  }

  function onSkyline() {
    try {
      playClimb();
    } catch {
      // See onBigLoon.
    }
    window.location.hash = "work";
  }

  function onBike() {
    try {
      playFreewheel();
    } catch {
      // See onBigLoon.
    }
    onCaption(CAPTIONS.bike);
  }

  const r = bigWide ? 44 : 26;
  const r2 = smallWide ? 26 : 15;

  return (
    <div className="scene">
      <svg
        viewBox="50 -110 560 510"
        preserveAspectRatio="xMidYMax meet"
        role="img"
        aria-label="Two common loons with black and white checkered backs float on a lake in front of the Minneapolis skyline, beside a paved path with a white road bike"
      >
        <g dangerouslySetInnerHTML={{ __html: lakeBack }} />
        <ellipse className="ripple" cx="160" cy="304" rx={r} ry={r / 5} fill="none" stroke="var(--ripple)" strokeWidth="1.5" opacity=".6" />
        <ellipse className="ripple" cx="160" cy="304" rx={r * 1.7} ry={r / 3} fill="none" stroke="var(--ripple)" strokeWidth="1" opacity=".35" />
        <ellipse className="ripple" cx="555" cy="237" rx={r2} ry={r2 / 5} fill="none" stroke="var(--ripple)" strokeWidth="1.2" opacity=".6" />
        <ellipse className="ripple" cx="555" cy="237" rx={r2 * 1.7} ry={r2 / 3} fill="none" stroke="var(--ripple)" strokeWidth="0.8" opacity=".35" />
        {(sky === "cloud" || sky === "rain" || sky === "snow") && (
          <g className="clouds">
            <path d="M250 78 a20 20 0 0 1 36 -12 a26 26 0 0 1 48 6 a18 18 0 0 1 4 36 h-84 a16 16 0 0 1 -4 -30z" transform="translate(60 -70)" />
            <path d="M468 62 a16 16 0 0 1 29 -10 a21 21 0 0 1 39 5 a15 15 0 0 1 3 29 h-68 a13 13 0 0 1 -3 -24z" />
            <path d="M468 62 a16 16 0 0 1 29 -10 a21 21 0 0 1 39 5 a15 15 0 0 1 3 29 h-68 a13 13 0 0 1 -3 -24z" transform="translate(-560 20)" />
            <path d="M250 78 a20 20 0 0 1 36 -12 a26 26 0 0 1 48 6 a18 18 0 0 1 4 36 h-84 a16 16 0 0 1 -4 -30z" transform="translate(520 -40)" />
          </g>
        )}
        <g dangerouslySetInnerHTML={{ __html: lakeFront }} />
        {sky === "snow" && (
          <g className="snow">
            {FLAKES.map((f, i) => (
              <circle key={i} cx={(f.x - 320) * FLAKE_SPREAD + 320} cy="-130" r={f.size} style={{ animationDelay: `-${f.delay}s` }} />
            ))}
          </g>
        )}
        {sky === "rain" && (
          <g className="rain">
            {FLAKES.map((f, i) => (
              <path key={i} d={`M${(f.x - 320) * FLAKE_SPREAD + 320} -130 l-4 14`} style={{ animationDelay: `-${f.delay / 4}s` }} />
            ))}
          </g>
        )}
        {labels && (
          <g className="label-art">
            {LABELS.map((l) => (
              <g key={l.to}>
                <path d={`M${l.dot[0]} ${l.dot[1]} L${l.pill[0]} ${l.pill[1]}`} />
                <circle cx={l.dot[0]} cy={l.dot[1]} r="6.5" />
              </g>
            ))}
          </g>
        )}
      </svg>
      <button type="button" className="hotspot" style={box(SPOTS.skyline)} onClick={onSkyline} aria-label="Play a rising chime and open Work" />
      <button type="button" className="hotspot" style={box(SPOTS.loon)} onClick={onBigLoon} aria-label="Play the loon's tremolo call" />
      <button type="button" className="hotspot" style={box(SPOTS.loonSmall)} onClick={onSmallLoon} aria-label="Play the loon's wail call" />
      <button type="button" className="hotspot" style={box(SPOTS.bike)} onClick={onBike} aria-label="Spin the bike's freewheel" />
      {labels &&
        LABELS.map((l) => (
          <a
            key={l.to}
            href={`#${l.to}`}
            className="scene-label"
            style={{ "--x": l.pill[0], "--y": l.pill[1] } as React.CSSProperties}
          >
            {l.text}
          </a>
        ))}
    </div>
  );
}
