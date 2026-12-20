"use client";

import { useEffect, useRef, useState } from "react";
import ImageCarousel from "./ImageCarousel";
import { revealTop } from "./revealTop";
import type { FeatureBlock, SpecItem, TripDetail } from "./types";
import { colorListMarkers } from "@/lib/listMarkerColor";

/**
 * Phones, when a trip has several feature cards: the cards stack (no sideways row — a swipe on a
 * card's photos then only ever changes the photo), and each card's text is cut to 4 lines with
 * 展開全文 for the rest. The editor's blank lines between paragraphs are skipped while cut, so the
 * 4 lines aren't spent on empty space.
 */
const CLAMP_CLASS = "max-md:not-print:line-clamp-4 max-md:not-print:[&_p[data-blank]]:hidden";

/** Phones: text fills each line to both edges (no early wrap from globals.css's `pretty`). */
const FILL_CLASS = "max-md:text-justify max-md:[text-wrap-style:auto]";
/** The same for the paragraphs and list items inside rich text. */
const FILL_HTML_CLASS = "max-md:text-justify max-md:[&_:is(p,li)]:[text-wrap-style:auto]";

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
      className={`flex flex-col gap-7 rounded-[18px] border border-[#E0E3E8] bg-white px-6 py-6 shadow-[0px_10px_28px_0px_rgba(5,20,41,0.06)] md:px-10 max-md:gap-3 max-md:overflow-hidden max-md:rounded-[14px] max-md:border-[#E3E8F0] max-md:p-3.5 max-md:shadow-none ${className}`}
    >
      {children}
    </div>
  );
}

function SectionHeader({ title }: { title: string }) {
  return (
    <div className="flex items-center gap-2.5 max-md:items-start max-md:gap-2">
      <span className="h-3 w-3 shrink-0 rounded-sm bg-[#0053E0] max-md:mt-2 max-md:h-2 max-md:w-2 max-md:rounded-[2px]" />
      <h3 className="min-w-0 text-base font-medium text-[#002366] [overflow-wrap:anywhere] max-md:leading-[1.5] max-md:text-[#1C2433]">{title}</h3>
      <span className="h-px min-w-8 flex-1 bg-[#E0E3E8] max-md:hidden" />
    </div>
  );
}

function FeatureCard({ block, clampOnPhone }: { block: FeatureBlock; clampOnPhone: boolean }) {
  const cardRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [clamped, setClamped] = useState(false);

  // The clamp only applies below 768px, so wider screens never measure as clamped (no button).
  useEffect(() => {
    const body = bodyRef.current;
    if (!clampOnPhone || !body || expanded) return;
    // ResizeObserver also reports once right away, so this covers the first measurement.
    const observer = new ResizeObserver(() => setClamped(body.scrollHeight > body.clientHeight + 1));
    observer.observe(body);
    return () => observer.disconnect();
  }, [clampOnPhone, expanded]);

  const toggleExpanded = () => {
    setExpanded(!expanded);
    // Collapsing a long text from its end: bring the card's top back into view once it has shrunk.
    if (expanded) requestAnimationFrame(() => revealTop(cardRef.current, 12));
  };

  const clampClass = clampOnPhone && !expanded ? CLAMP_CLASS : "";

  return (
    <SectionCard ref={cardRef}>
      <SectionHeader title={block.title} />
      {block.bodyHtml !== undefined ? (
        // Rich text authored in the admin editor (行程特色).
        <div ref={bodyRef} className={`text-sm leading-[1.75] text-[#535F71] [&_a]:text-[#0053E0] [&_a]:underline [&_ol]:list-decimal [&_ol]:pl-5 [&_ul]:list-disc [&_ul]:pl-5 max-md:text-sm max-md:text-[#3A4557] ${FILL_HTML_CLASS} ${clampClass}`} dangerouslySetInnerHTML={{ __html: colorListMarkers(clampOnPhone ? markBlankParagraphs(block.bodyHtml) : block.bodyHtml) }} />
      ) : (
        <div ref={bodyRef} className={`flex flex-col gap-5 ${clampClass}`}>
          {block.paragraphs.map((p, i) => (
            <p key={i} className={`whitespace-pre-line text-sm leading-[1.75] text-[#535F71] max-md:text-sm max-md:text-[#3A4557] ${FILL_CLASS}`}>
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
          compact={clampOnPhone}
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
            <p className={`whitespace-pre-line text-sm leading-[2] text-[#535F71] ${FILL_CLASS}`}>{spec.description}</p>
            {i < specs.length - 1 && <div className="h-px w-full bg-[#E0E3E8]" />}
          </div>
        ))}
      </div>
      <ImageCarousel images={galleryImages} caption="含導覽耳機／圖片僅供行程內容說明。" />
    </SectionCard>
  );
}

/** Whether 行程特色 has anything to show (external trips and unfilled trips have nothing). */
export function hasHighlights(trip: TripDetail) {
  return trip.featureBlocks.length > 0 || trip.moreFeatures.length > 0 || trip.specs.length > 0;
}

export default function Highlights({ trip }: { trip: TripDetail }) {
  const blocks = trip.featureBlocks;
  const clampOnPhone = blocks.length > 1;

  return (
    // Phones: an empty section is left out (with its shortcut in the section bar), rather than a
    // bare heading that looks like missing data. Tablet / desktop are unchanged.
    <section
      id="highlights"
      className={`flex scroll-mt-28 flex-col gap-5 py-10 print:block print:space-y-5 max-md:scroll-mt-[calc(var(--header-height)+52px)] max-md:gap-3.5 max-md:border-t-8 max-md:border-[#F3F6FB] max-md:px-5 max-md:py-6 ${
        hasHighlights(trip) ? "" : "max-md:hidden"
      }`}
    >
      {/* Printing: the heading stays on the page of the first card. */}
      <div className="flex items-baseline justify-between gap-3 print:break-after-avoid">
        <h2 className="font-serif text-2xl font-bold text-[#090909] max-md:text-xl max-md:leading-[1.4]">行程特色</h2>
      </div>

      {blocks.length > 0 && (
        <div className="flex flex-col gap-5 print:block print:space-y-5 max-md:gap-3.5">
          {blocks.map((block) => (
            <FeatureCard key={block.id} block={block} clampOnPhone={clampOnPhone} />
          ))}
        </div>
      )}

      {trip.moreFeatures.length > 0 && (
        <SectionCard>
          <SectionHeader title="更多特色" />
          <p className={`whitespace-pre-line text-base leading-[2] text-[#535F71] ${FILL_CLASS}`}>
            {trip.moreFeatures.map((f) => `  - ${f}`).join("\n")}
          </p>
        </SectionCard>
      )}

      {trip.specs.length > 0 && <SpecCard specs={trip.specs} galleryImages={trip.specGalleryImages} />}
    </section>
  );
}
