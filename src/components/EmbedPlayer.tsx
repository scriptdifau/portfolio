"use client";

import { useEffect, useRef, useState } from "react";
import { parseEmbed } from "@/lib/embed";

const ORIGIN = { vimeo: "https://player.vimeo.com", youtube: "https://www.youtube-nocookie.com" } as const;

// Video Vimeo/YouTube, come i video caricati sul sito: prima si vede solo la copertina (leggera, nessun cookie di terzi);
// quando il video compare scorrendo la pagina parte da solo, senza audio, e si ferma quando esce dallo schermo.
// Dopo il clic sul play parte con l'audio. A fine video si torna alla copertina (niente schermate finali di Vimeo/YouTube).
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
  const [silent, setSilent] = useState(true); // partenza automatica = senza audio
  const [ended, setEnded] = useState(false);
  const [visible, setVisible] = useState(false);
  const [thumbOk, setThumbOk] = useState(true);
  const box = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const embed = parseEmbed(url);
  const provider = embed?.provider;

  const send = (message: Record<string, unknown>) => {
    if (!provider) return;
    frame.current?.contentWindow?.postMessage(JSON.stringify(message), ORIGIN[provider]);
  };
  const command = (action: "play" | "pause") => {
    if (provider === "vimeo") send({ method: action });
    else send({ event: "command", func: action === "play" ? "playVideo" : "pauseVideo", args: [] });
  };

  // Visibile a schermo (almeno metà del riquadro)
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.5 });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Parte da solo (senza audio) la prima volta che si vede; poi si ferma/riprende con lo scorrimento
  useEffect(() => {
    if (visible && !playing && !ended) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSilent(true);
      setPlaying(true);
    } else if (playing) {
      command(visible ? (silent ? "play" : "pause") : "pause");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  // Fine del video: si torna alla copertina
  useEffect(() => {
    if (!playing || !provider) return;
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== ORIGIN[provider] || e.source !== frame.current?.contentWindow) return;
      let data: { event?: string; info?: unknown } | null = null;
      try {
        data = typeof e.data === "string" ? JSON.parse(e.data) : e.data;
      } catch {
        return;
      }
      const finished =
        (provider === "vimeo" && data?.event === "finish") ||
        (provider === "youtube" && data?.event === "onStateChange" && data.info === 0);
      if (finished) {
        setPlaying(false);
        setEnded(true);
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [playing, provider]);

  if (!embed) return null;

  // Il player si accorda con la pagina per segnalare la fine del video
  const subscribe = () => {
    if (embed.provider === "vimeo") send({ method: "addEventListener", value: "finish" });
    else send({ event: "listening", id: 1, channel: "widget" });
  };

  const src = embed.embedUrl + (silent ? (embed.provider === "vimeo" ? "&muted=1" : "&mute=1") : "");
  // YouTube: se manca la versione HD si passa a quella standard
  const poster = embed.provider === "youtube" && !thumbOk ? `https://i.ytimg.com/vi/${embed.id}/hqdefault.jpg` : thumb;

  return (
    <div ref={box} className="relative w-full overflow-hidden bg-black" style={{ aspectRatio: String(ratio) }}>
      {playing ? (
        <iframe
          ref={frame}
          onLoad={subscribe}
          src={src}
          title={title || "Video"}
          allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
          allowFullScreen
          className="absolute inset-0 h-full w-full border-0"
        />
      ) : (
        <button
          type="button"
          onClick={() => {
            setSilent(false);
            setEnded(false);
            setPlaying(true);
          }}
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
