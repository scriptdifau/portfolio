"use client";

import { useState } from "react";
import { parseEmbed } from "@/lib/embed";

// Video Vimeo/YouTube: si vede solo la copertina (leggera, nessun cookie di terzi) e il player parte al clic.
export function EmbedPlayer({
  url,
  thumb,
  ratio = 16 / 9,
  title = "",
}: {
  url: string;
  thumb?: string | null;
  ratio?: number;
  title?: string;
}) {
  const [playing, setPlaying] = useState(false);
  const [thumbOk, setThumbOk] = useState(true);
  const embed = parseEmbed(url);
  if (!embed) return null;

  // YouTube: se manca la versione HD si passa a quella standard
  const poster = embed.provider === "youtube" && !thumbOk ? `https://i.ytimg.com/vi/${embed.id}/hqdefault.jpg` : thumb;

  return (
    <div className="relative w-full overflow-hidden bg-black" style={{ aspectRatio: String(ratio) }}>
      {playing ? (
        <iframe
          src={embed.embedUrl}
          title={title || "Video"}
          allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
          allowFullScreen
          className="absolute inset-0 h-full w-full border-0"
        />
      ) : (
        <button
          type="button"
          onClick={() => setPlaying(true)}
          aria-label={`Riproduci${title ? `: ${title}` : " il video"}`}
          className="group absolute inset-0 block h-full w-full cursor-pointer"
        >
          {poster && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={poster}
              alt=""
              loading="lazy"
              onLoad={(e) => {
                // YouTube risponde con una miniatura di 120 px quando la versione HD non esiste
                if (embed.provider === "youtube" && e.currentTarget.naturalWidth <= 120) setThumbOk(false);
              }}
              onError={() => setThumbOk(false)}
              className="h-full w-full object-cover"
            />
          )}
          <span className="absolute inset-0 flex items-center justify-center">
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[var(--accent)] text-black transition-transform group-hover:scale-110 md:h-20 md:w-20">
              <svg viewBox="0 0 24 24" className="ml-1 h-7 w-7 md:h-9 md:w-9" fill="currentColor" aria-hidden>
                <path d="M8 5v14l11-7z" />
              </svg>
            </span>
          </span>
        </button>
      )}
    </div>
  );
}
