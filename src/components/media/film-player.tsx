"use client";

import { useEffect, useRef, useState } from "react";
import { Play, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { filmLength, filmSrc, type Film } from "@/content/films";

/** 1080p only where it shows: a large, dense screen with data saver off. Everything else gets 720p. */
function pickSrc(film: Film): string {
  if (typeof window === "undefined") return filmSrc(film);
  const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  const big = window.innerWidth * Math.min(window.devicePixelRatio || 1, 2) >= 1700;
  return filmSrc(film, big && !conn?.saveData ? 1080 : 720);
}

function Poster({ film, size }: { film: Film; size: "sm" | "md" | "lg" }) {
  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element -- fixed 16:9 posters, already sized for the web */}
      <img
        src={film.poster}
        alt=""
        loading="lazy"
        decoding="async"
        className="absolute inset-0 size-full object-cover transition-transform duration-[1200ms] ease-[var(--ease-out)] group-hover:scale-[1.035]"
      />
      <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-midnight/90 via-midnight/30 to-midnight/0" />
      <span
        aria-hidden
        className={cn(
          "absolute flex items-center justify-center rounded-full bg-brand text-white shadow-[0_12px_40px_-8px_rgb(207_27_24/0.7)] transition-transform duration-[var(--dur)] ease-[var(--ease-out)] group-hover:scale-110 group-focus-visible:scale-110",
          size === "lg" ? "left-1/2 top-1/2 size-16 -translate-x-1/2 -translate-y-1/2 sm:size-20 lg:size-24" : size === "md" ? "left-1/2 top-1/2 size-14 -translate-x-1/2 -translate-y-1/2" : "right-4 top-4 size-11",
        )}
      >
        <Play className={cn("translate-x-0.5 fill-current", size === "lg" ? "size-6 sm:size-8" : "size-5")} />
      </span>
      <span className={cn("absolute inset-x-0 bottom-0 text-left", size === "sm" ? "p-4" : "p-5 sm:p-7")}>
        <span className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[0.6875rem] uppercase tracking-[0.14em] text-white/80">
          <span>{film.kicker}</span>
          <span aria-hidden className="h-px w-5 bg-white/40" />
          <span className="tabular-nums">{filmLength(film.seconds)}</span>
          {film.subtitles ? <span className="rounded-full border border-white/30 px-2 py-0.5 normal-case tracking-normal">{film.subtitles} subtitles</span> : null}
        </span>
        <span
          className={cn(
            "mt-2 block font-display leading-[1.05] text-white text-balance",
            size === "lg" ? "text-[clamp(1.75rem,3.4vw,3rem)]" : size === "md" ? "text-[clamp(1.5rem,2.4vw,2.125rem)]" : "text-[1.375rem]",
          )}
        >
          {film.title}
        </span>
      </span>
    </>
  );
}

/**
 * A film that costs nothing until it is played: poster and play button first, then the stream with native controls.
 * With more than one version (e.g. Lao and English subtitles) a switch above the frame chooses between them.
 */
export function FilmPlayer({
  film,
  versions,
  size = "md",
  className,
}: {
  film: Film;
  versions?: Film[];
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const options = versions?.length ? versions : [film];
  const [current, setCurrent] = useState(options[0]);
  const [playing, setPlaying] = useState(false);
  const frame = cn("group relative block aspect-video w-full overflow-hidden rounded-[var(--radius)] bg-midnight", className);
  // Small cards in a grid keep their frames aligned: the switch goes under the frame instead of above it.
  const switcher = (
    <div role="group" aria-label="Subtitles" className="inline-flex rounded-full border border-line p-1 text-[0.8125rem] font-semibold">
      {options.map((v) => (
        <button
          key={v.slug}
          type="button"
          aria-pressed={v.slug === current.slug}
          onClick={() => {
            setCurrent(v);
            setPlaying(false);
          }}
          className={cn("min-h-9 rounded-full px-4 transition-colors", v.slug === current.slug ? "bg-fg text-bg" : "text-fg-muted hover:text-fg")}
        >
          {v.subtitles === "Lao" ? "ລາວ · Lao" : (v.subtitles ?? v.title)}
        </button>
      ))}
    </div>
  );

  return (
    <figure className="m-0">
      {options.length > 1 && size !== "sm" ? <div className="mb-3">{switcher}</div> : null}
      {playing ? (
        <div className={frame}>
          <video
            key={current.slug}
            src={pickSrc(current)}
            poster={current.poster}
            controls
            autoPlay
            playsInline
            preload="metadata"
            className="absolute inset-0 size-full bg-black object-contain"
            aria-label={current.title}
          />
        </div>
      ) : (
        <button type="button" onClick={() => setPlaying(true)} className={frame} aria-label={`Play film: ${current.title} (${filmLength(current.seconds)})`}>
          <Poster film={current} size={size} />
        </button>
      )}
      {options.length > 1 && size === "sm" ? <div className="mt-3">{switcher}</div> : null}
      {size !== "sm" ? <figcaption className="mt-3 max-w-2xl text-[0.9375rem] leading-relaxed text-fg-muted text-pretty">{current.summary}</figcaption> : null}
    </figure>
  );
}

/** A quiet "watch the film" link that opens the film full screen in a modal dialog (Esc or the close button ends it). */
export function FilmDialogButton({ film, label, className }: { film: Film; label?: string; className?: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={cn("group inline-flex min-h-11 items-center gap-3 text-left text-[0.9375rem] font-semibold text-fg", className)}
      >
        <span aria-hidden className="relative flex size-11 shrink-0 items-center justify-center rounded-full bg-brand text-white shadow-[0_10px_30px_-10px_rgb(207_27_24/0.8)] transition-transform duration-[var(--dur)] ease-[var(--ease-out)] group-hover:scale-110">
          <span className="absolute inset-0 animate-ping rounded-full bg-brand/30 [animation-duration:2.4s] motion-reduce:hidden" />
          <Play className="relative size-4 translate-x-px fill-current" />
        </span>
        <span>
          <span className="block">{label ?? `Watch: ${film.title}`}</span>
          <span className="block font-mono text-[0.6875rem] font-normal uppercase tracking-[0.14em] text-fg-subtle tabular-nums">{filmLength(film.seconds)} · film</span>
        </span>
      </button>
      <dialog
        ref={dialog}
        onClose={() => setOpen(false)}
        onClick={(e) => {
          if (e.target === e.currentTarget) setOpen(false);
        }}
        aria-label={film.title}
        className="m-auto w-[min(100vw-2rem,80rem)] max-w-none overflow-visible bg-transparent p-0 text-white backdrop:bg-midnight/90 backdrop:backdrop-blur-sm"
      >
        <div className="relative">
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="absolute -top-12 right-0 inline-flex min-h-11 items-center gap-2 rounded-full px-3 text-[0.875rem] font-semibold text-white/85 hover:text-white"
          >
            Close <X aria-hidden className="size-5" />
          </button>
          {open ? (
            <video
              src={pickSrc(film)}
              poster={film.poster}
              controls
              autoPlay
              playsInline
              className="aspect-video w-full rounded-[var(--radius)] bg-black"
              aria-label={film.title}
            />
          ) : null}
          <p className="mt-4 font-display text-[1.5rem] leading-tight">{film.title}</p>
          <p className="mt-1 max-w-2xl text-[0.9375rem] text-white/75">{film.summary}</p>
        </div>
      </dialog>
    </>
  );
}
