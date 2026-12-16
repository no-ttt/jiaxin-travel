"use client";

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

/**
 * 主題／美安集合頁的「查看更多行程」: the server-rendered first page plus the pages loaded in the
 * browser. The loaded pages stay in the React Query cache (30 min), so coming Back from a trip page
 * shows the same list on the first render and the browser can put the scroll position back on the
 * card the visitor opened (instead of falling back to the first page).
 * `pageSize` undefined: the API's default page size (主題頁).
 */
export function useCollectionPages(collection: PublicCollection | null, pageSize?: number) {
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
