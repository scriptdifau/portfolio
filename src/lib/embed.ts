// Video ospitati su Vimeo o YouTube: il sito li mostra con una copertina e carica il player solo al clic.
export type Embed = {
  provider: "vimeo" | "youtube";
  id: string;
  hash?: string; // video Vimeo "non in elenco"
  url: string; // indirizzo pubblico normalizzato (è quello salvato nel database)
  embedUrl: string; // indirizzo del player
};

// Riconosce i principali formati di indirizzo, compreso quello di gestione di Vimeo (vimeo.com/manage/videos/ID).
export function parseEmbed(input: string): Embed | null {
  let u: URL;
  try {
    u = new URL(input.trim());
  } catch {
    return null;
  }
  const host = u.hostname.replace(/^www\./, "").replace(/^m\./, "");
  const parts = u.pathname.split("/").filter(Boolean);

  if (host === "vimeo.com" || host === "player.vimeo.com") {
    const i = parts.findIndex((p) => /^\d+$/.test(p));
    if (i === -1) return null;
    const id = parts[i];
    const next = parts[i + 1];
    const hash = u.searchParams.get("h") ?? (next && /^[a-z0-9]{8,}$/i.test(next) ? next : undefined);
    const embedUrl = `https://player.vimeo.com/video/${id}?${hash ? `h=${hash}&` : ""}autoplay=1&dnt=1&title=0&byline=0&portrait=0`;
    return { provider: "vimeo", id, hash, url: `https://vimeo.com/${id}${hash ? `/${hash}` : ""}`, embedUrl };
  }

  let id: string | null = null;
  if (host === "youtu.be") id = parts[0] ?? null;
  else if (host === "youtube.com" || host === "youtube-nocookie.com") {
    if (parts[0] === "watch") id = u.searchParams.get("v");
    else if (["embed", "shorts", "live", "v"].includes(parts[0])) id = parts[1] ?? null;
  }
  if (id && /^[\w-]{11}$/.test(id)) {
    return {
      provider: "youtube",
      id,
      url: `https://www.youtube.com/watch?v=${id}`,
      embedUrl: `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1&playsinline=1&enablejsapi=1`,
    };
  }
  return null;
}

// Copertina e proporzioni del video (Vimeo: dal servizio oEmbed; YouTube: immagine standard, sempre 16:9).
export async function embedInfo(embed: Embed): Promise<{ thumb: string | null; ratio: number }> {
  if (embed.provider === "youtube") {
    return { thumb: `https://i.ytimg.com/vi/${embed.id}/maxresdefault.jpg`, ratio: 16 / 9 };
  }
  try {
    const res = await fetch(`https://vimeo.com/api/oembed.json?url=${encodeURIComponent(embed.url)}`, {
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return { thumb: null, ratio: 16 / 9 };
    const data = (await res.json()) as { thumbnail_url?: string; width?: number; height?: number };
    return {
      thumb: data.thumbnail_url ? data.thumbnail_url.replace(/_\d+x\d+/, "_1280") : null,
      ratio: data.width && data.height ? data.width / data.height : 16 / 9,
    };
  } catch {
    return { thumb: null, ratio: 16 / 9 };
  }
}
