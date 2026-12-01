export type MediaType = "image" | "video" | "embed"; // "embed" = video su Vimeo/YouTube (solo nella galleria)

export type TileShape = "square" | "portrait" | "tall" | "landscape" | "wide";

export type MediaWidth = "full" | "half" | "third";

export type MediaItem = {
  url: string;
  type: MediaType;
  caption?: string;
  width?: MediaWidth;
  bytes?: number | null; // peso del file (video), calcolato dal sito: non è nel database
  thumb?: string | null; // copertina di un video Vimeo/YouTube (calcolata dal sito)
  ratio?: number; // proporzioni di un video Vimeo/YouTube (calcolate dal sito)
};

export type Project = {
  id: string;
  slug: string;
  title: string;
  client: string | null;
  summary: string | null;
  body: string | null;
  cover_url: string | null;
  cover_type: MediaType;
  cover_bytes?: number | null; // peso della copertina se è un video (calcolato dal sito)
  tile_shape: TileShape;
  media: MediaItem[];
  highlight: boolean;
  published: boolean;
  sort_order: number;
};

export type SiteSettings = {
  site_name: string;
  hero_video_url: string | null;
  intro: string | null;
  about: string | null;
  email: string | null;
  phone: string | null;
  instagram: string | null;
  linkedin: string | null;
  offices: string | null;
  about_image_url?: string | null; // foto della pagina About (colonna da aggiungere su Supabase)
  cv_url?: string | null; // PDF del CV (colonna da aggiungere su Supabase)
  hero_bytes?: number | null; // peso del video della home (calcolato dal sito)
};
