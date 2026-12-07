import { keepPreviousData, useMutation, useQueries, useQuery, useQueryClient } from "@tanstack/react-query";
import { tripsApi } from "../endpoints/trips";
import type { CollectionTrip } from "../types/collection";
import type {
  BatchAction,
  PublicTripSearchParams,
  TripCreate,
  TripListFilters,
  TripUpdate,
} from "../types/trip";

const tripsKey = (filters: TripListFilters = {}) => ["trips", filters] as const;
const tripKey = (tripId: string) => ["trips", tripId] as const;

export function useTripList(filters: TripListFilters = {}, { enabled = true }: { enabled?: boolean } = {}) {
  return useQuery({
    queryKey: tripsKey(filters),
    queryFn: () => tripsApi.list(filters),
    enabled,
  });
}

/**
 * Name, code, price and thumbnail for a list of trip ids (one cached GET /admin/trips/{id} each),
 * in the same order. A trip that hasn't loaded yet — or no longer exists — is null.
 */
export function useTripCards(tripIds: string[]): (CollectionTrip | null)[] {
  return useQueries({
    queries: tripIds.map((id) => ({
      queryKey: tripKey(id),
      queryFn: () => tripsApi.get(id),
      staleTime: 60_000,
    })),
  }).map(({ data }) =>
    data
      ? {
          id: data.id,
          trip_code: data.trip_code,
          product_name: data.cover.product_name,
          price_from: data.basic.price_from,
          currency: data.basic.currency,
          thumbnail: data.cover.cover_media?.variants.thumb ?? data.cover.cover_media?.url ?? null,
        }
      : null,
  );
}

export function useTrip(tripId: string) {
  return useQuery({
    queryKey: tripKey(tripId),
    queryFn: () => tripsApi.get(tripId),
    enabled: Boolean(tripId),
    // Keep showing the previous trip while switching ids (e.g. after a type-change rebuild).
    placeholderData: keepPreviousData,
  });
}

export function useCreateTrip() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: TripCreate) => tripsApi.create(payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["trips"] }),
  });
}

export function useUpdateTrip(tripId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: TripUpdate) => tripsApi.update(tripId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["trips"] });
      queryClient.invalidateQueries({ queryKey: tripKey(tripId) });
    },
  });
}

export function useDeleteTrip() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (tripId: string) => tripsApi.remove(tripId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["trips"] }),
  });
}

export function useDuplicateTrip() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (tripId: string) => {
      const created = await tripsApi.duplicate(tripId);
      // The backend copies the name as-is; mark the copy so the list can tell the two apart.
      // The copy already exists, so a failed rename must not report the duplicate as failed.
      try {
        const copy = await tripsApi.get(created.id);
        await tripsApi.update(created.id, { product_name: `${copy.cover.product_name}（複本）` });
      } catch {
        // Keep the copy with its original name.
      }
      return created;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["trips"] }),
  });
}

export function useBatchTrips() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: BatchAction) => tripsApi.batch(payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["trips"] }),
  });
}

export function usePublicTripSearch(params: PublicTripSearchParams, options: { enabled?: boolean } = {}) {
  return useQuery({
    queryKey: ["public", "trips", "search", params],
    queryFn: () => tripsApi.publicSearch(params),
    placeholderData: keepPreviousData,
    enabled: options.enabled ?? true,
  });
}

export function usePublicTrip(tripCode: string | null | undefined) {
  return useQuery({
    queryKey: ["public", "trips", tripCode],
    queryFn: () => tripsApi.publicDetail(tripCode!),
    enabled: Boolean(tripCode),
    retry: false,
  });
}
