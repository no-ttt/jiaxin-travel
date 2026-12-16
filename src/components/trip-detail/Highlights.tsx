"use client";

import { useEffect, useRef, useState } from "react";
import ImageCarousel from "./ImageCarousel";
import { revealTop } from "./revealTop";
import type { FeatureBlock, SpecItem, TripDetail } from "./types";
import { colorListMarkers } from "@/lib/listMarkerColor";

/**
 * Phones (design「TripDetail」), when a trip has several feature cards: a row of 300px cards that
 * scrolls sideways and snaps, edge to edge. Printing keeps the stacked cards.
 */
const ROW_CLASS =
  "max-md:print:gap-3.5 max-md:not-print:-mx-5 max-md:not-print:flex-row max-md:not-print:gap-3 max-md:not-print:overflow-x-auto max-md:not-print:snap-x max-md:not-print:snap-mandatory max-md:not-print:scroll-px-5 max-md:not-print:px-5 max-md:not-print:[scrollbar-width:none] max-md:not-print:[&::-webkit-scrollbar]:hidden";
const ROW_CARD_CLASS =
  "max-md:not-print:w-[300px] max-md:not-print:max-w-[82vw] max-md:not-print:shrink-0 max-md:not-print:snap-start";
/**
 * In the row the text is cut to 4 lines (design) and 展開全文 shows the rest. The editor's blank
 * lines between paragraphs are skipped there, so the 4 lines aren't spent on empty space.
 */
const CLAMP_CLASS = "max-md:not-print:line-clamp-4 max-md:not-print:[&_p[data-blank]]:hidden";

/** Marks the editor's blank lines (<p><br></p>) for CLAMP_CLASS. */
function markBlankParagraphs(html: string): string {
  return html.replace(/<p>((?:\s|&nbsp;|<br\s*\/?>)*)<\/p>/gi, "<p data-blank>$1</p>");
}

// Phones (design「TripDetail」): flat bordered card, 14px padding; a feature card's photos sit on top.
function SectionCard({
  children,
  className = "",
  ref,
}: {
  children: React.ReactNode;
  className?: string;
  ref?: React.Ref<HTMLDivElement>;
}) {
  return (
    <div
      ref={ref}
      className={`flex break-inside-avoid flex-col gap-7 rounded-[18px] border border-[#E0E3E8] bg-white px-6 py-6 shadow-[0px_10px_28px_0px_rgba(5,20,41,0.06)] md:px-10 max-md:gap-3 max-md:overflow-hidden max-md:rounded-[14px] max-md:border-[#E3E8F0] max-md:p-3.5 max-md:shadow-none ${className}`}
    >
      {children}
    </div>
  );
}

function SectionHeader({ title }: { title: string }) {
  return (
    <div className="flex items-center gap-2.5 max-md:items-start max-md:gap-2">
      <span className="h-3 w-3 shrink-0 rounded-sm bg-[#0053E0] max-md:mt-2 max-md:h-2 max-md:w-2 max-md:rounded-[2px]" />
      <h3 className="min-w-0 text-base font-medium text-[#002366] [overflow-wrap:anywhere] max-md:font-bold max-md:leading-[1.5] max-md:text-[#1C2433]">{title}</h3>
      <span className="h-px min-w-8 flex-1 bg-[#E0E3E8] max-md:hidden" />
    </div>
  );
}

function FeatureCard({ block, inRow }: { block: FeatureBlock; inRow: boolean }) {
  const cardRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [clamped, setClamped] = useState(false);

  // The clamp only applies below 768px, so wider screens never measure as clamped (no button).
  useEffect(() => {
    const body = bodyRef.current;
    if (!inRow || !body || expanded) return;
    // ResizeObserver also reports once right away, so this covers the first measurement.
    const observer = new ResizeObserver(() => setClamped(body.scrollHeight > body.clientHeight + 1));
    observer.observe(body);
    return () => observer.disconnect();
  }, [inRow, expanded]);

  const toggleExpanded = () => {
    setExpanded(!expanded);
    // Collapsing a long text from its end: bring the card's top back into view once it has shrunk.
    if (expanded) requestAnimationFrame(() => revealTop(cardRef.current, 12));
  };

  const clampClass = inRow && !expanded ? CLAMP_CLASS : "";

  return (
    <SectionCard ref={cardRef} className={inRow ? ROW_CARD_CLASS : ""}>
      <SectionHeader title={block.title} />
      {block.bodyHtml !== undefined ? (
        // Rich text authored in the admin editor (行程特色).
        <div ref={bodyRef} className={`text-sm leading-[1.75] text-[#535F71] [&_a]:text-[#0053E0] [&_a]:underline [&_ol]:list-decimal [&_ol]:pl-5 [&_ul]:list-disc [&_ul]:pl-5 max-md:leading-[1.7] max-md:text-[#4A5568] ${clampClass}`} dangerouslySetInnerHTML={{ __html: colorListMarkers(inRow ? markBlankParagraphs(block.bodyHtml) : block.bodyHtml) }} />
      ) : (
        <div ref={bodyRef} className={`flex flex-col gap-5 ${clampClass}`}>
          {block.paragraphs.map((p, i) => (
            <p key={i} className="whitespace-pre-line text-sm leading-[1.75] text-[#535F71]">
              {p}
            </p>
          ))}
        </div>
      )}
      {(clamped || expanded) && (
        <button
          type="button"
          aria-expanded={expanded}
          onClick={toggleExpanded}
          className="-my-2 flex h-11 w-fit cursor-pointer items-center gap-1 text-sm font-medium text-[#0053E0] md:hidden print:hidden"
        >
          {expanded ? "收合內容" : "展開全文"}
          <svg
            aria-hidden="true"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#0053E0"
            strokeWidth="2"
            strokeLinecap="round"
            className={expanded ? "rotate-180" : ""}
          >
            <path d="M6 9l6 6 6-6" />
          </svg>
        </button>
      )}
      {block.images.length > 0 && (
        // Phones: photos first, edge to edge across the top of the card.
        <ImageCarousel
          images={block.images}
          caption={block.caption}
          captions={block.captions}
          compact={inRow}
          className="max-md:order-first max-md:-mx-3.5 max-md:-mt-3.5"
        />
      )}
    </SectionCard>
  );
}

function SpecCard({ specs, galleryImages }: { specs: SpecItem[]; galleryImages: string[] }) {
  return (
    <SectionCard>
      <SectionHeader title="規格說明" />
      <div className="flex flex-col gap-5">
        {specs.map((spec, i) => (
          <div key={spec.id} className="flex flex-col gap-2">
            <span className="inline-flex w-fit items-center rounded-full border border-[#E0E3E8] bg-[#ECF1FA] px-3 py-[5px]">
              <span className="text-sm font-bold text-[#002366]">{spec.title}</span>
            </span>
            <p className="whitespace-pre-line text-sm leading-[2] text-[#535F71]">{spec.description}</p>
            {i < specs.length - 1 && <div className="h-px w-full bg-[#E0E3E8]" />}
          </div>
        ))}
      </div>
      <ImageCarousel images={galleryImages} caption="含導覽耳機／圖片僅供行程內容說明。" />
    </SectionCard>
  );
}

export default function Highlights({ trip }: { trip: TripDetail }) {
  const blocks = trip.featureBlocks;
  const inRow = blocks.length > 1;
  const rowRef = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(0);
  // Wide phones can fit two cards side by side: no n / N then, since nothing scrolls.
  const [rowScrolls, setRowScrolls] = useState(true);
  useEffect(() => {
    const row = rowRef.current;
    if (!inRow || !row) return;
    const observer = new ResizeObserver(() => setRowScrolls(row.scrollWidth > row.clientWidth + 1));
    observer.observe(row);
    return () => observer.disconnect();
  }, [inRow]);

  // n / N in the heading: the card whose left edge is nearest the row's start.
  const onRowScroll = () => {
    const row = rowRef.current;
    if (!row) return;
    const cards = Array.from(row.children);
    // At the end of the row the last card can't reach the start (nothing follows it).
    if (row.scrollLeft + row.clientWidth >= row.scrollWidth - 2) return setCurrent(cards.length - 1);
    const start = row.getBoundingClientRect().left + parseFloat(getComputedStyle(row).paddingLeft);
    let nearest = 0;
    let nearestDistance = Infinity;
    cards.forEach((card, index) => {
      const distance = Math.abs(card.getBoundingClientRect().left - start);
      if (distance < nearestDistance) {
        nearest = index;
        nearestDistance = distance;
      }
    });
    setCurrent(nearest);
  };

  return (
    <section
      id="highlights"
      className="flex scroll-mt-28 flex-col gap-5 py-10 max-md:scroll-mt-[calc(var(--header-height)+52px)] max-md:gap-3.5 max-md:border-t-8 max-md:border-[#F3F6FB] max-md:px-5 max-md:py-6"
    >
      {/* Printing: the heading stays on the page of the first card. */}
      <div className="flex items-baseline justify-between gap-3 print:break-after-avoid">
        <h2 className="font-serif text-2xl font-bold text-[#090909] max-md:text-xl max-md:leading-[1.4] max-md:text-[#0B1E3F]">行程特色</h2>
        {inRow && rowScrolls && (
          <span aria-hidden="true" className="shrink-0 text-xs text-[#5B6577] md:hidden print:hidden">
            {current + 1} / {blocks.length}
          </span>
        )}
      </div>

      {blocks.length > 0 && (
        <div
          ref={rowRef}
          onScroll={inRow ? onRowScroll : undefined}
          className={`flex flex-col gap-5 ${inRow ? ROW_CLASS : "max-md:gap-3.5"}`}
        >
          {blocks.map((block) => (
            <FeatureCard key={block.id} block={block} inRow={inRow} />
          ))}
        </div>
      )}

      {trip.moreFeatures.length > 0 && (
        <SectionCard>
          <SectionHeader title="更多特色" />
          <p className="whitespace-pre-line text-base leading-[2] text-[#535F71]">
            {trip.moreFeatures.map((f) => `  - ${f}`).join("\n")}
          </p>
        </SectionCard>
      )}

      {trip.specs.length > 0 && <SpecCard specs={trip.specs} galleryImages={trip.specGalleryImages} />}
    </section>
  );
}
