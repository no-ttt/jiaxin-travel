"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import AdminToast from "@/components/admin/ui/AdminToast";
import { ApiError } from "@/lib/api/client";
import { tripsApi } from "@/lib/api/endpoints/trips";
import { useBatchTrips, useDeleteTrip, useDuplicateTrip } from "@/lib/api/hooks/useTrips";
import { useRegions, useThemes } from "@/lib/api/hooks/useTaxonomy";
import type { PublishStatus, TripListFilters, TripType, TripZone } from "@/lib/api/types/trip";
import ChevronDownIcon from "./ChevronDownIcon";
import FilterDropdown from "./FilterDropdown";
import RowActionsMenu from "./RowActionsMenu";
import {
  FILTER_GROUPS,
  TRIP_KIND_LABEL,
  TRIP_KIND_STYLE,
  TRIP_STATUS_LABEL,
  TRIP_STATUS_STYLE,
  toTripRow,
  type FilterGroupKey,
} from "./data";
import { getPageItems } from "@/lib/pagination";

const EMPTY_FILTERS: Record<FilterGroupKey, string[]> = {
  region: [],
  theme: [],
  zone: [],
  kind: [],
  status: [],
  days: [],
};

const PAGE_SIZE_OPTIONS = [10, 20, 50];

type SortKey = "days" | "priceValue" | "lastEditedMinutesAgo";
type SortDirection = "asc" | "desc";
type SortState = { key: SortKey; direction: SortDirection } | null;

/** Maps a column sort to the API `sort` param ("lastEditedMinutesAgo" asc = most recent first). */
function toApiSort(sort: SortState): string | undefined {
  if (!sort) return undefined;
  if (sort.key === "days") return `duration_${sort.direction}`;
  if (sort.key === "priceValue") return `price_${sort.direction}`;
  return sort.direction === "asc" ? "updated_desc" : "updated_asc";
}

function apiErrorMessage(err: unknown, fallback: string): string {
  if (err instanceof ApiError) {
    const message = (err.detail as { error?: { message?: string } } | undefined)?.error?.message;
    if (message) return message;
  }
  return fallback;
}

type PendingDelete = { ids: string[]; label: string } | null;
type Toast = { message: string; variant: "success" | "warning" } | null;

export default function TripsTable() {
  const router = useRouter();
  const [filters, setFilters] = useState<Record<FilterGroupKey, string[]>>(EMPTY_FILTERS);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [pageSize, setPageSize] = useState(PAGE_SIZE_OPTIONS[1]);
  const [page, setPage] = useState(1);
  const [pageSizeOpen, setPageSizeOpen] = useState(false);
  const pageSizeRef = useRef<HTMLDivElement>(null);
  const [sort, setSort] = useState<SortState>(null);
  const [pendingDelete, setPendingDelete] = useState<PendingDelete>(null);
  const [toast, setToast] = useState<Toast>(null);
  const closeToast = useCallback(() => setToast(null), []);

  const { data: regions } = useRegions();
  const { data: themes } = useThemes();
  const filterGroups = useMemo(
    () => ({
      ...FILTER_GROUPS,
      region: {
        ...FILTER_GROUPS.region,
        options: (regions ?? []).map((r) => ({ value: String(r.id), label: r.name })),
      },
      theme: {
        ...FILTER_GROUPS.theme,
        options: (themes ?? []).map((t) => ({ value: String(t.id), label: t.name })),
      },
    }),
    [regions, themes]
  );

  const query: TripListFilters = {
    keyword: searchTerm.trim() || undefined,
    region_ids: filters.region.map(Number),
    theme_ids: filters.theme.map(Number),
    // Each group is OR-ed by the backend (repeated params, e.g. ?zone=premium&zone=meian).
    zone: filters.zone as TripZone[],
    trip_type: filters.kind as TripType[],
    publish_status: filters.status as PublishStatus[],
    duration_band: filters.days,
    sort: toApiSort(sort),
    page,
    limit: pageSize,
  };
  const { data: tripPage, isLoading, isError } = useQuery({
    queryKey: ["trips", query],
    queryFn: () => tripsApi.list(query),
    placeholderData: keepPreviousData,
  });
  const trips = useMemo(() => (tripPage?.items ?? []).map(toTripRow), [tripPage]);
  const total = tripPage?.total ?? 0;
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const currentPage = Math.min(page, pageCount);

  const duplicateMutation = useDuplicateTrip();
  const deleteMutation = useDeleteTrip();
  const batchMutation = useBatchTrips();

  const duplicateTrip = (id: string) => {
    duplicateMutation.mutate(id, {
      onSuccess: (created) =>
        setToast({ message: `已複製為草稿（${created.trip_code}）`, variant: "success" }),
      onError: (err) => setToast({ message: apiErrorMessage(err, "複製失敗"), variant: "warning" }),
    });
  };

  const runBatch = (action: "publish" | "unpublish" | "delete", ids: string[]) => {
    const doneLabel = { publish: "已上架", unpublish: "已下架", delete: "已刪除" }[action];
    batchMutation.mutate(
      { trip_ids: ids, action },
      {
        onSuccess: () => {
          setSelectedIds([]);
          setToast({ message: `${doneLabel} ${ids.length} 筆行程`, variant: "success" });
        },
        onError: (err) =>
          setToast({ message: apiErrorMessage(err, "批次操作失敗"), variant: "warning" }),
      }
    );
  };

  const confirmDeleteTrip = () => {
    if (!pendingDelete) return;
    const { ids } = pendingDelete;
    setPendingDelete(null);
    if (ids.length > 1) {
      runBatch("delete", ids);
      return;
    }
    deleteMutation.mutate(ids[0], {
      onSuccess: () => {
        setSelectedIds((prev) => prev.filter((sid) => sid !== ids[0]));
        setToast({ message: "已刪除行程", variant: "success" });
      },
      onError: (err) => setToast({ message: apiErrorMessage(err, "刪除失敗"), variant: "warning" }),
    });
  };

  const toggleSort = (key: SortKey) => {
    setSort((prev) => {
      if (!prev || prev.key !== key) return { key, direction: "asc" };
      if (prev.direction === "asc") return { key, direction: "desc" };
      return null;
    });
    setPage(1);
  };

  useEffect(() => {
    if (!pageSizeOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (pageSizeRef.current && !pageSizeRef.current.contains(event.target as Node)) {
        setPageSizeOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [pageSizeOpen]);

  const setFilterGroup = (key: FilterGroupKey, values: string[]) => {
    setFilters((prev) => ({ ...prev, [key]: values }));
    setPage(1);
  };

  const removeFilterValue = (key: FilterGroupKey, value: string) => {
    setFilters((prev) => ({ ...prev, [key]: prev[key].filter((v) => v !== value) }));
    setPage(1);
  };

  const clearAllFilters = () => {
    setFilters(EMPTY_FILTERS);
    setSearchTerm("");
    setPage(1);
  };

  const chips = useMemo(() => {
    return (Object.keys(filters) as FilterGroupKey[]).flatMap((key) =>
      filters[key].map((value) => {
        const group = filterGroups[key];
        const option = group.options.find((o) => o.value === value);
        return {
          key,
          value,
          label: `已選：${option?.label ?? value}`,
        };
      })
    );
  }, [filters, filterGroups]);

  const allSelected = selectedIds.length > 0 && selectedIds.length === trips.length;

  const toggleAll = () => {
    setSelectedIds(allSelected ? [] : trips.map((t) => t.id));
  };

  const toggleRow = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((rowId) => rowId !== id) : [...prev, id]
    );
  };

  return (
    <div className="flex w-full flex-col gap-5">
      {/* Filter Bar */}
      <div className="flex w-full flex-col gap-4 rounded-2xl border border-[#E0E3E8] bg-white p-4">
        <div className="flex w-full flex-wrap items-center gap-2.5">
          <div className="flex w-[240px] items-center gap-2 rounded-lg border border-[#E0E3E8] px-3 py-2 pr-3.5 text-[13px] leading-[1.45em] focus-within:border-[#0053E0]">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true" className="shrink-0">
              <path
                d="M19.6 21L13.3 14.7C12.8 15.1 12.225 15.4167 11.575 15.65C10.925 15.8833 10.2333 16 9.5 16C7.68333 16 6.14583 15.3708 4.8875 14.1125C3.62917 12.8542 3 11.3167 3 9.5C3 7.68333 3.62917 6.14583 4.8875 4.8875C6.14583 3.62917 7.68333 3 9.5 3C11.3167 3 12.8542 3.62917 14.1125 4.8875C15.3708 6.14583 16 7.68333 16 9.5C16 10.2333 15.8833 10.925 15.65 11.575C15.4167 12.225 15.1 12.8 14.7 13.3L21 19.6L19.6 21ZM9.5 14C10.75 14 11.8125 13.5625 12.6875 12.6875C13.5625 11.8125 14 10.75 14 9.5C14 8.25 13.5625 7.1875 12.6875 6.3125C11.8125 5.4375 10.75 5 9.5 5C8.25 5 7.1875 5.4375 6.3125 6.3125C5.4375 7.1875 5 8.25 5 9.5C5 10.75 5.4375 11.8125 6.3125 12.6875C7.1875 13.5625 8.25 14 9.5 14Z"
                fill="#535F71"
              />
            </svg>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setPage(1);
              }}
              placeholder="搜尋行程名稱"
              className="w-full text-[13px] leading-[1.45em] text-[#090909] placeholder:text-[#B4BED1] focus:outline-none"
            />
          </div>
          <FilterDropdown
            label={FILTER_GROUPS.region.label}
            options={filterGroups.region.options}
            selected={filters.region}
            onChange={(values) => setFilterGroup("region", values)}
          />
          <FilterDropdown
            label={FILTER_GROUPS.theme.label}
            options={filterGroups.theme.options}
            selected={filters.theme}
            onChange={(values) => setFilterGroup("theme", values)}
          />
          <FilterDropdown
            label={FILTER_GROUPS.zone.label}
            options={FILTER_GROUPS.zone.options}
            selected={filters.zone}
            onChange={(values) => setFilterGroup("zone", values)}
          />
          <FilterDropdown
            label={FILTER_GROUPS.kind.label}
            options={FILTER_GROUPS.kind.options}
            selected={filters.kind}
            onChange={(values) => setFilterGroup("kind", values)}
          />
          <FilterDropdown
            label={FILTER_GROUPS.status.label}
            options={FILTER_GROUPS.status.options}
            selected={filters.status}
            onChange={(values) => setFilterGroup("status", values)}
          />
          <FilterDropdown
            label={FILTER_GROUPS.days.label}
            options={FILTER_GROUPS.days.options}
            selected={filters.days}
            onChange={(values) => setFilterGroup("days", values)}
          />
          <button
            type="button"
            onClick={clearAllFilters}
            className="ml-auto cursor-pointer whitespace-nowrap text-[13px] font-bold leading-[1.45em] text-[#0053E0] hover:underline"
          >
            清除全部
          </button>
        </div>
      </div>

      {/* Chips + Result Summary */}
      <div className="flex w-full items-center gap-4">
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
          {chips.map((chip) => (
            <div
              key={`${chip.key}-${chip.value}`}
              className="flex items-center gap-1.5 rounded-full bg-[#ECF1FA] py-1.5 pl-3 pr-2.5 text-xs font-medium leading-[1.45em] text-[#002366]"
            >
              <span>{chip.label}</span>
              <button
                type="button"
                onClick={() => removeFilterValue(chip.key, chip.value)}
                className="cursor-pointer text-xs font-bold leading-none text-[#535F71] hover:text-[#090909]"
                aria-label={`移除 ${chip.label}`}
              >
                ×
              </button>
            </div>
          ))}
        </div>
        <p className="whitespace-nowrap text-[13px] font-medium leading-[1.45em] text-[#535F71]">
          符合條件：{total} 筆行程
        </p>
        <div className="flex-1" />
        {/* The front-site trip listing (search page with every published trip), in a new tab. */}
        <a
          href="/search"
          target="_blank"
          rel="noopener noreferrer"
          className="flex cursor-pointer items-center rounded-lg border border-[#E0E3E8] bg-white px-3.5 py-2 text-[13px] font-bold leading-[1.45em] text-[#0053E0] hover:bg-[#ECF1FA]"
        >
          預覽前台頁面
        </a>
      </div>

      {/* Batch Action Bar */}
      {selectedIds.length > 0 && (
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center gap-3 rounded-[10px] border border-[#0053E0] bg-[#ECF1FA] px-4 py-3">
            <p className="text-[13px] font-medium leading-[1.45em] text-[#002366]">
              已選取 {selectedIds.length} 筆
            </p>
            <button
              type="button"
              onClick={() => setSelectedIds([])}
              className="cursor-pointer text-[13px] font-medium leading-[1.45em] text-[#535F71] hover:text-[#090909]"
            >
              ✕ 清除選取
            </button>
            <div className="flex-1" />
            <button
              type="button"
              onClick={() => runBatch("publish", selectedIds)}
              disabled={batchMutation.isPending}
              className="flex cursor-pointer items-center gap-1 rounded-[7px] border border-[#E0E3E8] bg-white px-3 py-[7px] text-[13px] font-medium leading-[1.45em] text-[#002366] hover:bg-[#ECF1FA]"
            >
              批次上架
            </button>
            <button
              type="button"
              onClick={() => runBatch("unpublish", selectedIds)}
              disabled={batchMutation.isPending}
              className="flex cursor-pointer items-center gap-1 rounded-[7px] border border-[#E0E3E8] bg-white px-3 py-[7px] text-[13px] font-medium leading-[1.45em] text-[#002366] hover:bg-[#ECF1FA]"
            >
              批次下架
            </button>
            <div className="h-6 w-px bg-[#E0E3E8]" />
            <button
              type="button"
              onClick={() =>
                setPendingDelete({ ids: selectedIds, label: `已選取的 ${selectedIds.length} 筆行程` })
              }
              className="flex cursor-pointer items-center gap-1 rounded-[7px] border border-[#D98C8C] bg-white px-3 py-[7px] text-[13px] font-medium leading-[1.45em] text-[#C71A1A] hover:bg-[#FDEDED]"
            >
              刪除
            </button>
          </div>
          <p className="text-[11px] leading-[1.45em] text-[#535F71]">
            說明：此列平常隱藏，勾選任一列表項目後才滑出顯示；「刪除」點擊需二次確認彈窗。
          </p>
        </div>
      )}

      {/* Trip Table */}
      <div className="w-full overflow-hidden rounded-2xl border border-[#E0E3E8] bg-white">
        <div className="flex items-center gap-2.5 bg-[#FAFAFA] px-4 py-3">
          <div className="flex w-[22px] items-center justify-center">
            <button
              type="button"
              onClick={toggleAll}
              aria-pressed={allSelected}
              className={`flex h-4 w-4 cursor-pointer items-center justify-center rounded-[5px] border text-[10px] font-bold leading-none text-white transition ${
                allSelected ? "border-[#0053E0] bg-[#0053E0]" : "border-[#E0E3E8] bg-white"
              }`}
            >
              {allSelected ? "✓" : ""}
            </button>
          </div>
          <div className="flex min-w-[200px] flex-1 items-center">
            <span className="text-[12px] font-bold leading-[1.45em] text-[#535F71]">行程名稱</span>
          </div>
          <div className="flex w-[74px] items-center">
            <span className="text-[12px] font-bold leading-[1.45em] text-[#535F71]">類型</span>
          </div>
          <button
            type="button"
            onClick={() => toggleSort("days")}
            className="flex w-[66px] cursor-pointer items-center gap-0.5"
          >
            <span
              className={`text-[12px] font-bold leading-[1.45em] ${
                sort?.key === "days" ? "text-[#0053E0]" : "text-[#535F71]"
              }`}
            >
              天數
            </span>
            <span
              className={`text-[10px] font-bold ${
                sort?.key === "days" ? "text-[#0053E0]" : "text-[#535F71]"
              }`}
            >
              {sort?.key === "days" ? (sort.direction === "asc" ? "▲" : "▼") : "↕"}
            </span>
          </button>
          <button
            type="button"
            onClick={() => toggleSort("priceValue")}
            className="flex w-[104px] cursor-pointer items-center gap-0.5"
          >
            <span
              className={`text-[12px] font-bold leading-[1.45em] ${
                sort?.key === "priceValue" ? "text-[#0053E0]" : "text-[#535F71]"
              }`}
            >
              起價
            </span>
            <span
              className={`text-[10px] font-bold ${
                sort?.key === "priceValue" ? "text-[#0053E0]" : "text-[#535F71]"
              }`}
            >
              {sort?.key === "priceValue" ? (sort.direction === "asc" ? "▲" : "▼") : "↕"}
            </span>
          </button>
          <div className="flex w-[62px] items-center">
            <span className="text-[12px] font-bold leading-[1.45em] text-[#535F71]">狀態</span>
          </div>
          <button
            type="button"
            onClick={() => toggleSort("lastEditedMinutesAgo")}
            className="flex w-[66px] cursor-pointer items-center gap-1"
          >
            <span
              className={`text-[12px] font-bold leading-[1.45em] ${
                sort?.key === "lastEditedMinutesAgo" ? "text-[#0053E0]" : "text-[#535F71]"
              }`}
            >
              最後編輯
            </span>
            <span
              className={`text-[10px] font-bold ${
                sort?.key === "lastEditedMinutesAgo" ? "text-[#0053E0]" : "text-[#535F71]"
              }`}
            >
              {sort?.key === "lastEditedMinutesAgo" ? (sort.direction === "asc" ? "▲" : "▼") : "↕"}
            </span>
          </button>
          <div className="flex w-[58px] items-center">
            <span className="text-[12px] font-bold leading-[1.45em] text-[#535F71]">操作</span>
          </div>
        </div>

        {trips.length === 0 && (
          <div className="flex items-center justify-center border-t border-[#E0E3E8] px-4 py-10">
            {isLoading ? (
              <span
                role="status"
                aria-label="載入中"
                className="h-6 w-6 animate-spin rounded-full border-2 border-[#E0E3E8] border-t-[#0053E0]"
              />
            ) : (
              <span className="text-sm font-medium leading-[1.45em] text-[#535F71]">
                {isError ? "行程清單載入失敗" : "沒有符合條件的行程"}
              </span>
            )}
          </div>
        )}

        {trips.map((trip) => {
          const checked = selectedIds.includes(trip.id);
          return (
            <div
              key={trip.id}
              onDoubleClick={() => router.push(`/admin/dashboard/trips/${trip.id}`)}
              className="flex cursor-pointer items-center gap-2.5 border-t border-[#E0E3E8] px-4 py-2.5 hover:bg-[#FAFAFA]"
            >
              <div
                className="flex w-[22px] items-center justify-center"
                onDoubleClick={(e) => e.stopPropagation()}
              >
                <button
                  type="button"
                  onClick={() => toggleRow(trip.id)}
                  aria-pressed={checked}
                  className={`flex h-4 w-4 cursor-pointer items-center justify-center rounded-[5px] border text-[10px] font-bold leading-none text-white transition ${
                    checked ? "border-[#0053E0] bg-[#0053E0]" : "border-[#E0E3E8] bg-white"
                  }`}
                >
                  {checked ? "✓" : ""}
                </button>
              </div>
              <div className="flex min-w-[200px] flex-1 items-center">
                <span className="truncate text-sm font-medium leading-[1.45em] text-[#002366]">
                  {trip.name}
                </span>
              </div>
              <div className="flex w-[74px] items-center">
                <span
                  className={`rounded-md px-2 py-1 text-[11px] font-bold leading-[1.45em] ${TRIP_KIND_STYLE[trip.kind]}`}
                >
                  {TRIP_KIND_LABEL[trip.kind]}
                </span>
              </div>
              <div className="flex w-[66px] items-center">
                <span className="text-xs font-medium leading-[1.45em] text-[#535F71]">
                  {trip.duration}
                </span>
              </div>
              <div className="flex w-[104px] items-center">
                <span className="text-[12px] font-bold leading-[1.45em] text-[#002366]">
                  {trip.priceFrom}
                </span>
              </div>
              <div className="flex w-[62px] items-center">
                <span
                  className={`rounded-md px-2 py-1 text-[11px] font-bold leading-[1.45em] ${TRIP_STATUS_STYLE[trip.status]}`}
                >
                  {TRIP_STATUS_LABEL[trip.status]}
                </span>
              </div>
              <div className="flex w-[66px] items-center">
                <span className="text-xs font-medium leading-[1.45em] text-[#535F71]">
                  {trip.lastEditedLabel}
                </span>
              </div>
              <div
                className="flex w-[58px] items-center gap-1.5"
                onDoubleClick={(e) => e.stopPropagation()}
              >
                <RowActionsMenu
                  onDuplicate={() => duplicateTrip(trip.id)}
                  onDelete={() => setPendingDelete({ ids: [trip.id], label: `「${trip.name}」` })}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Pagination */}
      <div className="flex w-full items-center gap-4">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium leading-[1.45em] text-[#535F71]">每頁顯示</span>
          <div ref={pageSizeRef} className="relative">
            <button
              type="button"
              onClick={() => setPageSizeOpen((prev) => !prev)}
              className="flex cursor-pointer items-center gap-1.5 rounded-[7px] border border-[#E0E3E8] px-2.5 py-1.5 text-[13px] font-bold leading-[1.45em] text-[#002366] hover:border-[#0053E0]"
            >
              {pageSize}
              <ChevronDownIcon />
            </button>
            {pageSizeOpen && (
              <div className="absolute bottom-[calc(100%+6px)] left-0 z-20 flex w-[80px] flex-col gap-0.5 rounded-xl border border-[#E0E3E8] bg-white p-1.5 shadow-lg">
                {PAGE_SIZE_OPTIONS.map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => {
                      setPageSize(size);
                      setPage(1);
                      setPageSizeOpen(false);
                    }}
                    className={`cursor-pointer rounded-lg px-2 py-1.5 text-left text-[13px] leading-[1.45em] hover:bg-[#ECF1FA] ${
                      size === pageSize ? "font-bold text-[#0053E0]" : "text-[#090909]"
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            )}
          </div>
          <span className="text-sm font-medium leading-[1.45em] text-[#535F71]">筆／頁</span>
        </div>
        <div className="flex-1" />
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            aria-label="上一頁"
            disabled={currentPage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="flex h-[30px] w-[30px] cursor-pointer items-center justify-center rounded-[7px] border border-[#E0E3E8] bg-white text-[#535F71] hover:border-[#0053E0] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-[#E0E3E8]"
          >
            <svg width="8" height="8" viewBox="0 0 8 8" fill="none" aria-hidden>
              <path d="M4.97274 1.17002L2.14432 3.99844L4.97261 6.82689" stroke="#002366" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          {getPageItems(currentPage, pageCount).map((pageNum) =>
            typeof pageNum !== "number" ? (
              <span key={pageNum} className="flex h-[30px] w-[30px] items-center justify-center text-xs font-bold text-[#535F71]">
                …
              </span>
            ) : (
              <button
                key={pageNum}
                type="button"
                onClick={() => setPage(pageNum)}
                className={`flex h-[30px] min-w-[30px] cursor-pointer items-center justify-center rounded-[7px] px-1.5 text-xs font-bold leading-[1.45em] ${
                  pageNum === currentPage
                    ? "bg-[#0053E0] text-white"
                    : "border border-[#E0E3E8] bg-white text-[#002366] hover:border-[#0053E0]"
                }`}
              >
                {pageNum}
              </button>
            ),
          )}
          <button
            type="button"
            aria-label="下一頁"
            disabled={currentPage >= pageCount}
            onClick={() => setPage((p) => Math.min(pageCount, p + 1))}
            className="flex h-[30px] w-[30px] cursor-pointer items-center justify-center rounded-[7px] border border-[#E0E3E8] bg-white text-[#535F71] hover:border-[#0053E0] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-[#E0E3E8]"
          >
            <svg width="8" height="8" viewBox="0 0 8 8" fill="none" aria-hidden>
              <path d="M3.02726 1.17002L5.85568 3.99844L3.02739 6.82689" stroke="#002366" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      </div>

      {pendingDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="flex w-full max-w-[360px] flex-col gap-4 rounded-2xl bg-white p-6">
            <div className="flex flex-col gap-1.5">
              <h2 className="text-base font-bold leading-[1.45em] text-[#090909]">刪除行程</h2>
              <p className="text-sm font-medium leading-[1.45em] text-[#535F71]">
                確定要刪除{pendingDelete.label}嗎？
              </p>
            </div>
            <div className="flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setPendingDelete(null)}
                className="flex h-10 cursor-pointer items-center justify-center rounded-xl border border-[#E0E3E8] bg-white px-4 text-sm font-bold leading-[1.45em] text-[#090909] hover:bg-[#F6F6F6]"
              >
                取消
              </button>
              <button
                type="button"
                onClick={confirmDeleteTrip}
                className="flex h-10 cursor-pointer items-center justify-center rounded-xl bg-[#C71A1A] px-4 text-sm font-bold leading-[1.45em] text-white hover:bg-[#A81515]"
              >
                確定刪除
              </button>
            </div>
          </div>
        </div>
      )}
      {toast && <AdminToast message={toast.message} variant={toast.variant} onClose={closeToast} />}
    </div>
  );
}
