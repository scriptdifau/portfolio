// Scelta della versione di una foto da mostrare.
// - File nella cartella "web" dell'archivio: sono già ridimensionati in tre misure, preparate una volta sola:
//   <nome>-s.webp (640 px), <nome>-m.webp (1280 px), <nome>-l.webp (2000 px). Nel sito è salvato l'indirizzo "-l";
//   qui si sceglie la misura giusta in base alla larghezza richiesta. Nessun servizio di ridimensionamento, nessun costo.
//   Anche i caricamenti dall'admin vengono preparati così direttamente nel browser (vedi Uploader).
// - Altri file (GIF animate, vecchi file): restano com'erano, nessuna trasformazione di Supabase (non serve il piano Pro).
const PUBLIC = "/storage/v1/object/public/";
const WEB = /^(.*\/media\/web\/[^/]+)-l\.webp$/;

export function supabaseImageUrl(src: string, width: number): string | null {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!base || !src.startsWith(`${base}${PUBLIC}`)) return null;

  const web = WEB.exec(src);
  if (!web) return null;
  const size = width <= 640 ? "s" : width <= 1280 ? "m" : "l";
  return `${web[1]}-${size}.webp`;
}

// Loader di next/image (vedi next.config.ts)
export default function imageLoader({
  src,
  width,
}: {
  src: string;
  width: number;
  quality?: number;
}): string {
  const url = supabaseImageUrl(src, width);
  if (url) return url;
  // file locali o esterni (es. /about.jpg): restano così come sono
  return `${src}${src.includes("?") ? "&" : "?"}w=${width}`;
}
