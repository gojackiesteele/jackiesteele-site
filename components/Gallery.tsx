"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { trapFocus } from "./trapFocus";
import { photos } from "./photos";

export default function Gallery() {
  const [open, setOpen] = useState<number | null>(null);
  const count = photos.length;

  const step = useCallback(
    (by: number) => setOpen((i) => (i === null ? i : (i + by + count) % count)),
    [count],
  );

  const viewer = useRef<HTMLDivElement>(null);
  const isOpen = open !== null;

  const opener = useRef<HTMLElement | null>(null);

  // Hand keyboard focus back to the photo that was opened.
  useEffect(() => {
    if (isOpen) return;
    opener.current?.focus();
    opener.current = null;
  }, [isOpen]);

  useEffect(() => {
    if (open === null) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Tab") trapFocus(e, viewer.current);
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    }
    window.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [open, step]);

  const current = open === null ? null : photos[open];

  return (
    <>
      <div className="grid">
        {photos.map((p, i) => (
          <button
            key={p.src}
            type="button"
            className="tile"
            onClick={(e) => {
              opener.current = e.currentTarget;
              setOpen(i);
            }}
            aria-label={`View larger: ${p.alt}`}
          >
            <Image
              src={p.src}
              alt={p.alt}
              fill
              sizes="(min-width: 1000px) 190px, 33vw"
              style={{ objectFit: "cover", objectPosition: p.position }}
            />
          </button>
        ))}
      </div>

      {current && open !== null && (
        <div
          ref={viewer}
          className="lightbox"
          role="dialog"
          aria-modal="true"
          aria-label="Photo viewer"
          onClick={() => setOpen(null)}
        >
          <div className="lightbox-photo">
            <Image
              key={current.src}
              src={current.src}
              alt={current.alt}
              fill
              sizes="92vw"
              style={{ objectFit: "contain" }}
            />
          </div>
          <button
            type="button"
            className="lightbox-close"
            aria-label="Close"
            autoFocus
            onClick={() => setOpen(null)}
          >
            ×
          </button>
          <button
            type="button"
            className="lightbox-prev"
            aria-label="Previous photo"
            onClick={(e) => {
              e.stopPropagation();
              step(-1);
            }}
          >
            ‹
          </button>
          <button
            type="button"
            className="lightbox-next"
            aria-label="Next photo"
            onClick={(e) => {
              e.stopPropagation();
              step(1);
            }}
          >
            ›
          </button>
          <p className="lightbox-count" aria-live="polite">
            {open + 1} / {count}
          </p>
        </div>
      )}
    </>
  );
}
