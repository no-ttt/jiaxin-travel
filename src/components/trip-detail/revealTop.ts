/** Height of the phone section bar (MobileSectionNav) that sticks under the header, plus its borders. */
const SECTION_NAV_HEIGHT = 52;

/**
 * Phones: after a long block is collapsed, the reader can be left far below it (or in the footer).
 * If the block's top is now above the visible area (under the sticky header and section bar), jump
 * back so it starts right below them. `gap` leaves some room above the block.
 */
export function revealTop(element: HTMLElement | null, gap = 0) {
  if (!element) return;
  const headerHeight =
    parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header-height")) || 0;
  const line = headerHeight + SECTION_NAV_HEIGHT + gap;
  const top = element.getBoundingClientRect().top;
  if (top < line) window.scrollBy({ top: top - line, behavior: "instant" });
}
