"use client";

import { useEffect } from "react";
import { useInfiniteQuery } from "@tanstack/react-query";
import { collectionsApi } from "@/lib/api/endpoints/collections";
import type { PublicCollection } from "@/lib/api/types/collection";
import type { PublicTripCard } from "@/lib/api/types/trip";

/** Trips of all loaded pages, without repeats (a trip can move pages while the list is open). */
function uniqueTrips(pages: PublicCollection[]): PublicTripCard[] {
  const seen = new Set<string>();
  return pages.flatMap((page) =>
    page.items.filter((trip) => {
      if (seen.has(trip.trip_code)) return false;
      seen.add(trip.trip_code);
      return true;
    }),
  );
}

/*
 * Back／Forward to a list page. The browser puts the scroll position back by itself (per history
 * entry), but it does so right after popstate — often while the page being left (the trip page) is
 * still on screen and before the list has rendered again:
 * - the site-wide smooth scrolling (scroll-smooth on <html>) turned that into a glide of about a
 *   second from the top, partly over the trip page;
 * - a trip page shorter than the list cut the position short (e.g. 179px at 430 wide on 主題頁).
 * So for the list pages that use this hook, at popstate smooth scrolling is switched off and <html>
 * is given the list's own height (as last seen) for that moment. Both are released once the list has
 * rendered (or after RESTORE_HOLD_MS if it never does); the list then has the same height, since its
 * loaded pages come from the cache.
 */
const listHeights = new Map<string, number>();
let listeningForTraversal = false;
let holding = false;
let holdTimer: ReturnType<typeof setTimeout> | undefined;
/** Fallback release; normally the list is back within a frame or two of popstate. */
const RESTORE_HOLD_MS = 3000;

const releaseRestoreHold = () => {
  clearTimeout(holdTimer);
  if (!holding) return;
  holding = false;
  const root = document.documentElement;
  root.style.removeProperty("scroll-behavior");
  root.style.removeProperty("min-height");
};

/** The list page on screen now, if any: a popstate while it is (an overlay on it closing) is no return. */
let mountedListPath: string | null = null;

const onTraversal = () => {
  if (mountedListPath === window.location.pathname) return;
  // By popstate the address is already the page being returned to.
  const height = listHeights.get(window.location.pathname);
  if (height === undefined) return;
  const root = document.documentElement;
  root.style.scrollBehavior = "auto";
  root.style.minHeight = `${height}px`;
  holding = true;
  clearTimeout(holdTimer);
  holdTimer = setTimeout(releaseRestoreHold, RESTORE_HOLD_MS);
};

/** Keeps the list page's height for a later Back／Forward to it, and lets go of the hold once it is back. */
function useInstantBackRestore() {
  useEffect(() => {
    const path = window.location.pathname;
    mountedListPath = path;
    // Only while this page is the one showing (a scroll right after leaving belongs to the next page).
    const remember = () => {
      if (window.location.pathname === path) listHeights.set(path, document.documentElement.scrollHeight);
    };
    if (!listeningForTraversal) {
      listeningForTraversal = true;
      // Capture: ahead of the browser's own scroll restoration, which follows the event.
      window.addEventListener("popstate", onTraversal, true);
    }
    // The list is on screen again: one frame to lay it out, then it holds its own height.
    const frame = requestAnimationFrame(() => {
      releaseRestoreHold();
      remember();
    });
    // The height changes as 查看更多 adds trips: read it again on scrolling and before a card opens.
    window.addEventListener("scroll", remember, { passive: true });
    document.addEventListener("click", remember, true);
    return () => {
      if (mountedListPath === path) mountedListPath = null;
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", remember);
      document.removeEventListener("click", remember, true);
    };
  }, []);
}

/**
 * 主題／美安集合頁的「查看更多行程」: the server-rendered first page plus the pages loaded in the
 * browser. The loaded pages stay in the React Query cache (30 min), so coming Back from a trip page
 * shows the same list on the first render and the browser can put the scroll position back on the
 * card the visitor opened (instead of falling back to the first page) — at once and in full, see above.
 * `pageSize` undefined: the API's default page size (主題頁).
 */
export function useCollectionPages(collection: PublicCollection | null, pageSize?: number) {
  useInstantBackRestore();

  const slug = collection?.slug ?? "";
  const query = useInfiniteQuery({
    queryKey: ["public", "collections", slug, "load-more", pageSize ?? null],
    queryFn: ({ pageParam }) => collectionsApi.publicGet(slug, { page: pageParam, limit: pageSize }),
    initialPageParam: 1,
    initialData: collection ? { pages: [collection], pageParams: [collection.page || 1] } : undefined,
    getNextPageParam: (last, pages) =>
      // An empty page means nothing is left, whatever the total says.
      last.items.length > 0 && uniqueTrips(pages).length < last.total ? last.page + 1 : undefined,
    enabled: collection !== null,
    staleTime: 60_000,
    gcTime: 30 * 60_000,
  });

  const pages = query.data?.pages ?? [];
  const trips = uniqueTrips(pages);
  const last = pages[pages.length - 1];
  // Latest total from the API (trips removed after the page rendered shrink it).
  const total = !last ? 0 : last.items.length === 0 ? trips.length : last.total;

  return {
    trips,
    total,
    hasMore: query.hasNextPage,
    loadMore: () => query.fetchNextPage(),
    isLoadingMore: query.isFetchingNextPage,
    loadMoreFailed: query.isFetchNextPageError,
  };
}
