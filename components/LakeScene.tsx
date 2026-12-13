"use client";

import { useRef, useState } from "react";
import { lakeBack, lakeFront } from "./lakeArt";

type AudioWindow = Window & { webkitAudioContext?: typeof AudioContext };

const TREMOLO_TEXT =
  "The tremolo: the laughing call, and what I'm known for. Tap the little loon for the wail.";
const WAIL_TEXT =
  'The wail: a long "where are you?" across the water at dusk. Tap the big loon for the tremolo.';
const BIKE_TEXT = "Coasting on the lake path. That buzz is the freewheel.";

export default function LakeScene() {
  const audio = useRef<AudioContext | null>(null);
  const tremoloClip = useRef<HTMLAudioElement | null>(null);
  const [caption, setCaption] = useState("Tap a loon or the bike (sound on).");
  const [bigWide, setBigWide] = useState(false);
  const [smallWide, setSmallWide] = useState(false);

  function ctx(): AudioContext | null {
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
    setCaption(TREMOLO_TEXT);
    setBigWide(!bigWide);
  }

  function onSmallLoon() {
    try {
      playWail();
    } catch {
      // See onBigLoon.
    }
    setCaption(WAIL_TEXT);
    setSmallWide(!smallWide);
  }

  function onBike() {
    try {
      playFreewheel();
    } catch {
      // See onBigLoon.
    }
    setCaption(BIKE_TEXT);
  }

  const r = bigWide ? 44 : 26;
  const r2 = smallWide ? 26 : 15;

  return (
    <div className="scene">
      <div className="scene-frame">
        <svg
          viewBox="0 0 640 400"
          role="img"
          aria-label="Two common loons with black and white checkered backs float on a lake at dusk in front of the Minneapolis skyline, beside a paved path with a white road bike"
        >
          <g dangerouslySetInnerHTML={{ __html: lakeBack }} />
          <ellipse className="ripple" cx="160" cy="304" rx={r} ry={r / 5} fill="none" stroke="#c99bb8" strokeWidth="1.5" opacity=".6" />
          <ellipse className="ripple" cx="160" cy="304" rx={r * 1.7} ry={r / 3} fill="none" stroke="#c99bb8" strokeWidth="1" opacity=".35" />
          <ellipse className="ripple" cx="555" cy="237" rx={r2} ry={r2 / 5} fill="none" stroke="#c99bb8" strokeWidth="1.2" opacity=".6" />
          <ellipse className="ripple" cx="555" cy="237" rx={r2 * 1.7} ry={r2 / 3} fill="none" stroke="#c99bb8" strokeWidth="0.8" opacity=".35" />
          <g dangerouslySetInnerHTML={{ __html: lakeFront }} />
        </svg>
        <button type="button" className="hotspot hotspot-loon" onClick={onBigLoon} aria-label="Play the loon's tremolo call" />
        <button type="button" className="hotspot hotspot-loon-small" onClick={onSmallLoon} aria-label="Play the loon's wail call" />
        <button type="button" className="hotspot hotspot-bike" onClick={onBike} aria-label="Spin the bike's freewheel" />
      </div>
      <p className="scene-caption" aria-live="polite">{caption}</p>
    </div>
  );
}
