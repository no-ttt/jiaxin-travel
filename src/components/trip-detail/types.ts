export type FlightLeg = {
  date: string;
  airline: string;
  flightNumber: string;
  departTime: string;
  departCity: string;
  arriveTime: string;
  arriveCity: string;
  nextDay?: boolean;
};

export type FeatureBlock = {
  id: string;
  title: string;
  paragraphs: string[];
  /** Rich-text body from the admin editor; rendered instead of `paragraphs` when present. */
  bodyHtml?: string;
  images: string[];
  caption: string;
  /** Per-image captions (same order as `images`); shown with the active slide when present. */
  captions?: string[];
};

export type SpecItem = {
  id: string;
  title: string;
  description: string;
};

export type StopType = "visit" | "photo" | "pass";

export type Stop = {
  name: string;
  type: StopType;
};

/** A 行程點's own 景點介紹 and photo, shown as its own row under the day's meals and lodging. */
export type DayPoint = {
  name: string;
  description: string;
  image: string | null;
  /** 圖片註解 shown under the photo. */
  caption: string;
  /** 入內參觀／下車拍照／行車經過 (後台「景點類型」); unset when the API has no point details. */
  type?: StopType;
};

export type DayPlan = {
  date: string;
  day: number;
  weekday: string;
  stops: Stop[];
  meals: { breakfast: string; lunch: string; dinner: string };
  hotelOptions: string[];
  /** One row per 行程點 (Figma 2683:6085). */
  points: DayPoint[];
};

export type NoticeTab = {
  id: string;
  label: string;
};

export type TripDetail = {
  id: string;
  title: string;
  groupCode: string;
  heroImage: string;
  durationDays: number;
  departureCity: string;
  tags: string[];
  startDate: string;
  deposit: string;
  /** 行程狀態 set in the admin (保證出團、即將額滿、開放候補…); null when none. */
  status: string | null;
  highlights: string[];
  /** 特色景點 as formatted editor HTML; when empty the plain `highlights` list is shown. */
  highlightsHtml?: string;
  price: string;
  flights: FlightLeg[];
  featureBlocks: FeatureBlock[];
  moreFeatures: string[];
  specs: SpecItem[];
  specGalleryImages: string[];
  days: DayPlan[];
  tipNotice: string;
  reminders: string[];
  ageReminderItems: string[];
  /** Notice tabs from the API (visible ones only); replaces the built-in placeholder tabs when present. */
  noticeTabs?: { title: string; cards: { title: string; bodyHtml: string }[] }[];
  /** External-link trips send the CTA to the partner site instead of the inquiry form. */
  externalUrl?: string | null;
  /** 封面主標題 shown as the page heading; falls back to `title` (product name). */
  coverHeadline?: string;
  /** 後台「航程備註」; replaces the default disclaimer under 航程資訊 when present. */
  flightNote?: string;
  /** SEO / browser-tab title (後台「標題」). */
  seoTitle?: string;
  /** e.g. "TWD"; the mock data has none. */
  currency?: string;
};
