"use client";

import { useEffect, useRef, useState } from "react";
import { ART } from "./lakeArt";

type AudioWindow = Window & { webkitAudioContext?: typeof AudioContext };

export type Sky = "clear" | "cloud" | "rain" | "snow";
export type SectionId = "about" | "work" | "gallery" | "contact";

type Point = readonly [number, number];
type Box = readonly [number, number, number, number];

// Everything placed on top of the art, in the art's own drawing units. There are two
// arrangements of the same scene: "wide" for desktops and landscape screens, and "tall"
// (bigger loons and bike, stacked) for phones held upright.
type Layout = {
  viewBox: string;
  labels: { to: SectionId; text: string; dot: Point; pill: Point }[];
  // Tap areas: x, y, width, height.
  spots: { skyline: Box; loon: Box; loonSmall: Box; bike: Box; dogs: Box };
  ripples: { big: Point; small: Point };
  clouds: string[];
  weather: { centre: number; spread: number; top: number };
};

const LAYOUTS: Record<"wide" | "tall", Layout> = {
  wide: {
    viewBox: "50 -110 560 510",
    labels: [
      { to: "work", text: "Work", dot: [162, 138], pill: [286, 66] },
      { to: "about", text: "About me", dot: [176, 282], pill: [122, 366] },
      { to: "gallery", text: "Gallery", dot: [430, 301], pill: [398, 190] },
      { to: "contact", text: "Contact", dot: [548, 226], pill: [556, 160] },
    ],
    spots: {
      skyline: [30, 84, 250, 118],
      loon: [64, 200, 214, 124],
      loonSmall: [490, 178, 120, 60],
      bike: [296, 236, 276, 162],
      dogs: [194, 318, 100, 80],
    },
    ripples: { big: [160, 304], small: [555, 237] },
    clouds: ["translate(60 -70)", "translate(250 -20) scale(0.8)", "translate(-330 20) scale(0.8)", "translate(520 -40)"],
    weather: { centre: 320, spread: 2.6, top: -130 },
  },
  tall: {
    viewBox: "0 -50 400 450",
    labels: [
      { to: "work", text: "Work", dot: [150, 78], pill: [318, 96] },
      { to: "about", text: "About me", dot: [95, 236], pill: [60, 286] },
      { to: "gallery", text: "Gallery", dot: [219, 300], pill: [248, 226] },
      { to: "contact", text: "Contact", dot: [336, 172], pill: [336, 218] },
    ],
    spots: {
      skyline: [8, 18, 264, 130],
      loon: [2, 152, 216, 118],
      loonSmall: [274, 128, 122, 64],
      bike: [120, 236, 276, 162],
      dogs: [4, 306, 116, 92],
    },
    ripples: { big: [100, 254], small: [340, 186] },
    clouds: ["translate(-190 -120)", "translate(-40 -190) scale(0.8)", "translate(40 -60) scale(0.7)"],
    weather: { centre: 200, spread: 1.4, top: -330 },
  },
};

const CLOUD = "M250 78 a20 20 0 0 1 36 -12 a26 26 0 0 1 48 6 a18 18 0 0 1 4 36 h-84 a16 16 0 0 1 -4 -30z";

function at([x, y]: Point) {
  return { "--x": x, "--y": y } as React.CSSProperties;
}

function box([x, y, w, h]: Box) {
  return { "--x": x, "--y": y, "--w": w, "--h": h } as React.CSSProperties;
}

// Fixed positions so the weather looks the same on the server and in the browser.
const FLAKES = Array.from({ length: 36 }, (_, i) => ({
  x: (i * 97) % 640,
  delay: ((i * 37) % 60) / 10,
  size: 1.4 + (i % 3) * 0.7,
}));

export default function LakeScene({ sky, labels }: { sky: Sky; labels: boolean }) {
  const audio = useRef<AudioContext | null>(null);
  const tremoloClip = useRef<HTMLAudioElement | null>(null);
  // How many times each thing has been tapped. Each tap replays its little animation.
  const [bigCalls, setBigCalls] = useState(0);
  const [smallCalls, setSmallCalls] = useState(0);
  const [rides, setRides] = useState(0);
  const [sparkles, setSparkles] = useState(0);
  const [pets, setPets] = useState(0);
  const openWork = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(openWork.current), []);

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
            // Sound is a bonus; the scene works the same if audio is unavailable.
          }
        });
      } catch {
        // Sound is a bonus; the scene works the same if audio is unavailable.
      }
    }
    setBigCalls(bigCalls + 1);
  }

  function onSmallLoon() {
    try {
      playWail();
    } catch {
      // See onBigLoon.
    }
    setSmallCalls(smallCalls + 1);
  }

  function onSkyline() {
    try {
      playClimb();
    } catch {
      // See onBigLoon.
    }
    // Let a few windows sparkle before Work opens over them.
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setSparkles(sparkles + 1);
    window.clearTimeout(openWork.current);
    openWork.current = window.setTimeout(() => {
      window.location.hash = "work";
    }, still ? 0 : 850);
  }

  function onBike() {
    try {
      playFreewheel();
    } catch {
      // See onBigLoon.
    }
    setRides(rides + 1);
  }

  // Alternating class names restart a CSS animation on every tap.
  const replay = (name: string, count: number) => (count === 0 ? "" : `${name}-${count % 2 ? "a" : "b"}`);
  const motion = [replay("big", bigCalls), replay("small", smallCalls), replay("ride", rides), replay("city", sparkles), replay("pet", pets)].join(" ");
  const r = bigCalls % 2 ? 44 : 26;
  const r2 = smallCalls % 2 ? 26 : 15;

  return (
    <>
      {(["wide", "tall"] as const).map((name) => {
        const l = LAYOUTS[name];
        const [bx, by] = l.ripples.big;
        const [sx, sy] = l.ripples.small;
        const flakeX = (x: number) => (x - 320) * l.weather.spread + l.weather.centre;
        return (
          <div key={name} className={`scene scene-${name} ${motion}`}>
            <svg
              viewBox={l.viewBox}
              preserveAspectRatio="xMidYMax meet"
              role="img"
              aria-label="Two common loons with black and white checkered backs float on a lake in front of the Minneapolis skyline, beside a paved path with a white road bike and two Boston terriers"
            >
              <g dangerouslySetInnerHTML={{ __html: ART[name].back }} />
              <ellipse className="ripple" cx={bx} cy={by} rx={r} ry={r / 5} fill="none" stroke="var(--ripple)" strokeWidth="1.5" opacity=".6" />
              <ellipse className="ripple" cx={bx} cy={by} rx={r * 1.7} ry={r / 3} fill="none" stroke="var(--ripple)" strokeWidth="1" opacity=".35" />
              <ellipse className="ripple" cx={sx} cy={sy} rx={r2} ry={r2 / 5} fill="none" stroke="var(--ripple)" strokeWidth="1.2" opacity=".6" />
              <ellipse className="ripple" cx={sx} cy={sy} rx={r2 * 1.7} ry={r2 / 3} fill="none" stroke="var(--ripple)" strokeWidth="0.8" opacity=".35" />
              {(sky === "cloud" || sky === "rain" || sky === "snow") && (
                <g className="clouds">
                  {l.clouds.map((t) => (
                    <path key={t} d={CLOUD} transform={t} />
                  ))}
                </g>
              )}
              <g dangerouslySetInnerHTML={{ __html: ART[name].front }} />
              {sky === "snow" && (
                <g className="snow">
                  {FLAKES.map((f, i) => (
                    <circle key={i} cx={flakeX(f.x)} cy={l.weather.top} r={f.size} style={{ animationDelay: `-${f.delay}s` }} />
                  ))}
                </g>
              )}
              {sky === "rain" && (
                <g className="rain">
                  {FLAKES.map((f, i) => (
                    <path key={i} d={`M${flakeX(f.x)} ${l.weather.top} l-4 14`} style={{ animationDelay: `-${f.delay / 4}s` }} />
                  ))}
                </g>
              )}
              {labels && (
                <g className="label-art">
                  {l.labels.map((label) => (
                    <g key={label.to}>
                      <path d={`M${label.dot[0]} ${label.dot[1]} L${label.pill[0]} ${label.pill[1]}`} />
                      <circle cx={label.dot[0]} cy={label.dot[1]} r="6.5" />
                    </g>
                  ))}
                </g>
              )}
            </svg>
            <button type="button" className="hotspot hot-city" style={box(l.spots.skyline)} onClick={onSkyline} aria-label="Play a rising chime and open Work" />
            <button type="button" className="hotspot hot-big" style={box(l.spots.loon)} onClick={onBigLoon} aria-label="Play the loon's tremolo call" />
            <button type="button" className="hotspot hot-small" style={box(l.spots.loonSmall)} onClick={onSmallLoon} aria-label="Play the loon's wail call" />
            <button type="button" className="hotspot hot-dogs" style={box(l.spots.dogs)} onClick={() => setPets(pets + 1)} aria-label="Say hi to Hamilton and Skylar, Jackie's dogs" />
            <button type="button" className="hotspot hot-bike" style={box(l.spots.bike)} onClick={onBike} aria-label="Spin the bike's freewheel" />
            {labels &&
              l.labels.map((label) => (
                <a key={label.to} href={`#${label.to}`} className="scene-label" style={at(label.pill)}>
                  {label.text}
                </a>
              ))}
          </div>
        );
      })}
    </>
  );
}
