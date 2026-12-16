import type { PublicMedia } from "@/lib/api/types/cms";
import { videoSrc } from "@/lib/api/types/media";
import type { Album, PublicJourney, PublicJourneyList } from "@/lib/api/types/journey";

export type JourneyLayout = "hero" | "tall" | "small" | "wide";

/** An image, or a video with an optional poster (its generated thumbnail). */
export type JourneyVisual = {
  /** The media file's id: tells which album item is the story's cover. */
  mediaId: string;
  isVideo: boolean;
  /** Image URL, or the video's poster when it has one. */
  imageUrl: string | null;
  videoUrl: string | null;
};

export type JourneyAlbumPhoto = JourneyVisual & {
  key: string;
  caption: string;
  /** Small preview for the phone thumbnail strip (falls back to the full image／poster). */
  thumbUrl: string | null;
};

export type JourneyStory = {
  id: string;
  title: string;
  quote: string;
  rating: string;
  albumTitle: string;
  cover: JourneyVisual | null;
  layout: JourneyLayout;
};

/** Bento rows of two cards, repeating every four rows (the design has no per-card layout setting). */
const LAYOUT_CYCLE: JourneyLayout[] = ["hero", "tall", "small", "wide", "wide", "small", "tall", "hero"];

export function toVisual(media: PublicMedia | null | undefined, variant: "card" | "hero"): JourneyVisual | null {
  if (!media) return null;
  if (media.kind === "video") {
    return { mediaId: media.id, isVideo: true, imageUrl: media.variants.thumb ?? null, videoUrl: videoSrc(media) };
  }
  return { mediaId: media.id, isVideo: false, imageUrl: media.variants[variant] ?? media.url, videoUrl: null };
}

function toStory(journey: PublicJourney, index: number): JourneyStory {
  return {
    id: journey.id,
    title: journey.name,
    quote: journey.quote ?? "",
    rating: journey.rating_text ?? "",
    albumTitle: journey.album_title ?? "",
    cover: toVisual(journey.cover, "card"),
    layout: LAYOUT_CYCLE[index % LAYOUT_CYCLE.length],
  };
}

export function toStories(list: PublicJourneyList | null): JourneyStory[] {
  if (!list) return [];
  const journeys = list.items ?? [...(list.recent ?? []), ...(list.more ?? [])];
  return journeys.map(toStory);
}

export function toAlbumPhotos(album: Album | undefined): JourneyAlbumPhoto[] {
  return (album?.items ?? []).flatMap((item, i) => {
    const visual = toVisual(item.media, "hero");
    if (!visual) return [];
    return [
      {
        ...visual,
        key: item.id ?? `${item.media?.id ?? item.media_id}-${i}`,
        caption: item.caption ?? "",
        thumbUrl: item.media?.variants.thumb ?? visual.imageUrl,
      },
    ];
  });
}
