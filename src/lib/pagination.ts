export type PageItem = number | "ellipsis-start" | "ellipsis-end";

/**
 * Page buttons to render: every page when there are few, otherwise
 * first, last and the pages around the current one, with gaps as ellipses.
 * Always at most 7 items, so the row keeps a fixed width.
 */
export function getPageItems(current: number, pageCount: number): PageItem[] {
  if (pageCount <= 7) return Array.from({ length: pageCount }, (_, i) => i + 1);

  if (current <= 4) return [1, 2, 3, 4, 5, "ellipsis-end", pageCount];
  if (current >= pageCount - 3) {
    return [
      1,
      "ellipsis-start",
      pageCount - 4,
      pageCount - 3,
      pageCount - 2,
      pageCount - 1,
      pageCount,
    ];
  }
  return [
    1,
    "ellipsis-start",
    current - 1,
    current,
    current + 1,
    "ellipsis-end",
    pageCount,
  ];
}
