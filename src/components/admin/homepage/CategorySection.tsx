"use client";

import { useEffect, useState } from "react";
import AdminInfoNote from "../ui/AdminInfoNote";
import AdminSectionCard from "../ui/AdminSectionCard";
import AdminTextInput from "../ui/AdminTextInput";
import TripRow, { TripPrice, TripThumbnail } from "../theme-collection/TripRow";
import { useHomepagePremiumTripSearch } from "@/lib/api/hooks/useCms";
import { useTripCards, useTripList } from "@/lib/api/hooks/useTrips";
import type { CategoryTab } from "./data";

const SEARCH_DEBOUNCE_MS = 300;

export default function CategorySection({
  value: tabs,
  onChange: setTabs,
}: {
  value: CategoryTab[];
  onChange: (updater: (prev: CategoryTab[]) => CategoryTab[]) => void;
}) {
  const [activeTabId, setActiveTabId] = useState(tabs[0].key);
  const activeTab = tabs.find((tab) => tab.key === activeTabId) ?? tabs[0];

  // Search like 主題旅遊's「加入行程」: by 團號 or 團名, published trips only.
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [overIndex, setOverIndex] = useState<number | null>(null);

  useEffect(() => {
    const timer = setTimeout(
      () => setDebouncedQuery(query.trim()),
      SEARCH_DEBOUNCE_MS,
    );
    return () => clearTimeout(timer);
  }, [query]);

  // 嘉新主推 can only pick trips ticked「嘉新主推」, so its search lists just those; 保證出團／主題旅遊
  // search every published trip. Either way results appear only once something is typed.
  const isPremium = activeTab.key === "premium";
  const search = useTripList(
    { keyword: debouncedQuery, publish_status: ["published"] },
    { enabled: !isPremium },
  );
  const premiumSearch = useHomepagePremiumTripSearch(
    debouncedQuery,
    isPremium && debouncedQuery !== "",
  );
  const activeSearch = isPremium ? premiumSearch : search;
  const selectedIds = activeTab.trip_ids;
  const premiumResults = (premiumSearch.data ?? []).filter(
    (trip) => !selectedIds.includes(trip.id),
  );
  const resultIds = !debouncedQuery
    ? []
    : isPremium
      ? premiumResults.map((trip) => trip.id)
      : (search.data?.items ?? [])
          .map((trip) => trip.id)
          .filter((id) => !selectedIds.includes(id));
  const listCards = useTripCards(isPremium ? [] : resultIds);
  const resultCards = isPremium ? premiumResults : listCards;
  const selectedCards = useTripCards(selectedIds);
  const isSearching =
    query.trim() !== debouncedQuery || activeSearch.isFetching;
  // Nothing picked for 嘉新主推: the homepage shows every ticked trip (`auto_items`) until something is.
  const autoItems =
    isPremium && activeTab.auto && selectedIds.length === 0
      ? (activeTab.auto_items ?? [])
      : [];
  const autoCards = useTripCards(autoItems.map((item) => item.trip_id));

  const updateTab = (key: CategoryTab["key"], patch: Partial<CategoryTab>) => {
    setTabs((prev) =>
      prev.map((tab) => (tab.key === key ? { ...tab, ...patch } : tab)),
    );
  };

  const toggleTabVisibility = (
    key: CategoryTab["key"],
    event: React.MouseEvent,
  ) => {
    event.stopPropagation();
    setTabs((prev) =>
      prev.map((tab) =>
        tab.key === key ? { ...tab, visible: !tab.visible } : tab,
      ),
    );
  };

  const setTripIds = (ids: string[]) =>
    updateTab(activeTab.key, { trip_ids: ids });

  const addTrip = (id: string) => {
    setTripIds([...selectedIds, id]);
    setQuery("");
  };

  const moveTrip = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= selectedIds.length) return;
    const next = [...selectedIds];
    [next[index], next[target]] = [next[target], next[index]];
    setTripIds(next);
  };

  const handleDrop = (targetIndex: number, sourceIndex: number) => {
    if (sourceIndex !== targetIndex) {
      const next = [...selectedIds];
      const [moved] = next.splice(sourceIndex, 1);
      next.splice(targetIndex, 0, moved);
      setTripIds(next);
    }
    setDragIndex(null);
    setOverIndex(null);
  };

  return (
    <AdminSectionCard
      title="精選行程分類"
      description="設定首頁三個精選行程分類（嘉新主推／保證出團／主題旅遊）各自顯示的行程，並可開關整個分類顯示。"
    >
      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-2.5">
          <h3 className="text-[13px] font-bold leading-[1.45em] text-[#090909]">
            分類管理
          </h3>
          <p className="text-xs leading-[1.45em] text-[#535F71]">
            固定三個分類，可個別開關顯示、編輯所屬行程。
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {tabs.map((tab) => {
            const isActive = tab.key === activeTabId;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTabId(tab.key)}
                className={`flex h-[52px] items-center justify-between gap-3 rounded-xl border px-3 py-2 transition ${
                  isActive
                    ? "border-[#0053E0] bg-[#ECF1FA]"
                    : "border-[#E0E3E8] bg-white"
                }`}
              >
                <span
                  className={`text-[13px] font-medium leading-[1.45em] ${
                    isActive ? "font-bold text-[#0053E0]" : "text-[#090909]"
                  }`}
                >
                  {tab.title}
                </span>
                <span
                  role="button"
                  tabIndex={0}
                  onClick={(event) => toggleTabVisibility(tab.key, event)}
                  className={`relative h-6 w-[42px] shrink-0 cursor-pointer rounded-xl transition ${
                    tab.visible ? "bg-[#0053E0]" : "bg-[#E0E3E8]"
                  }`}
                  aria-label={`切換${tab.title}顯示`}
                >
                  <span
                    className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-all ${
                      tab.visible ? "left-[19px]" : "left-0.5"
                    }`}
                  />
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-col gap-4 rounded-2xl border border-[#E0E3E8] p-[18px]">
        <h3 className="text-sm font-bold leading-[1.45em] text-[#090909]">
          目前編輯：{activeTab.title}
        </h3>

        <div className="flex gap-4">
          <AdminTextInput
            label="標題上方英文字"
            value={activeTab.eyebrow_en}
            onChange={(value) =>
              updateTab(activeTab.key, { eyebrow_en: value })
            }
          />
          <AdminTextInput
            label="標題"
            value={activeTab.title}
            onChange={(value) => updateTab(activeTab.key, { title: value })}
          />
        </div>

        <div className="flex flex-col gap-[7px]">
          <span className="text-sm font-bold leading-[1.45em] text-[#535F71]">
            {isPremium
              ? "搜尋並加入行程（僅列出有勾選嘉新主推的行程，可輸入團號或團名）"
              : "搜尋並加入行程（可輸入團號或團名）"}
          </span>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="輸入團號或團名搜尋"
            className="h-11 w-full rounded-xl border border-[#E0E3E8] bg-[#FAFAFA] px-4 text-[15px] leading-[1.5em] text-[#0A0A0C] outline-none focus:border-[#0053E0]"
          />
        </div>

        {query.trim() !== "" && resultIds.length === 0 && (
          <p className="text-[13px] leading-[1.45em] text-[#535F71]">
            {isSearching
              ? "搜尋中…"
              : activeSearch.isError
                ? "搜尋失敗，請稍後再試"
                : isPremium
                  ? "查無符合的嘉新主推行程（行程需先勾選嘉新主推）"
                  : "查無符合的已上架行程"}
          </p>
        )}

        {resultIds.length > 0 && (
          <div className="flex max-h-[360px] w-full flex-col overflow-y-auto rounded-xl border border-[#E0E3E8] bg-white shadow-[0px_6px_16px_0px_rgba(0,0,0,0.08)]">
            {resultIds.map((id, i) => {
              const trip = resultCards[i];
              const listItem = search.data?.items.find(
                (item) => item.id === id,
              );
              return (
                <div
                  key={id}
                  className="flex w-full items-center gap-3 px-4 py-3"
                >
                  <TripThumbnail
                    url={trip?.thumbnail ?? null}
                    className="h-11 w-11 rounded-lg"
                  />
                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <span className="text-sm font-bold leading-[1.45em] text-[#090909]">
                      {trip?.product_name ?? listItem?.product_name}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs leading-[1.45em] text-[#535F71]">
                        {trip?.trip_code ?? listItem?.trip_code}
                      </span>
                      {trip && (
                        <>
                          <span className="text-xs leading-[1.45em] text-[#E0E3E8]">
                            ｜
                          </span>
                          <TripPrice trip={trip} />
                        </>
                      )}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => addTrip(id)}
                    className="flex h-[35px] shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[#E0E3E8] bg-white px-4 text-[13px] font-bold leading-[1.45em] text-[#0053E0] transition hover:bg-[#ECF1FA]"
                  >
                    ＋ 加入
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {autoItems.length > 0 && (
          <>
            <AdminInfoNote>
              未挑選，首頁自動顯示勾選嘉新主推的行程（如下）。加入行程後改為只顯示挑選的行程。
            </AdminInfoNote>
            <div className="flex flex-col gap-3">
              {autoItems.map((item, index) => {
                const card = autoCards[index];
                return (
                  <div
                    key={item.trip_id}
                    className="flex w-full items-center gap-4 rounded-xl border border-[#E0E3E8] bg-white p-3"
                  >
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#002366] text-[13px] font-bold leading-[1.45em] text-white">
                      {index + 1}
                    </span>
                    <TripThumbnail
                      url={card?.thumbnail ?? null}
                      className="h-14 w-14 rounded-[10px]"
                    />
                    <div className="flex min-w-0 flex-1 flex-col gap-1">
                      <span className="text-sm font-bold leading-[1.45em] text-[#090909]">
                        {item.product_name}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs leading-[1.45em] text-[#535F71]">
                          {item.trip_code}
                        </span>
                        {card && (
                          <>
                            <span className="text-xs leading-[1.45em] text-[#E0E3E8]">
                              ｜
                            </span>
                            <TripPrice trip={card} />
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}

        <p className="text-sm font-bold leading-[1.45em] text-[#090909]">
          已選行程（{selectedIds.length}）－ 依序顯示於前台輪播
        </p>
        <div className="flex flex-col gap-3">
          {selectedIds.map((id, index) => (
            <TripRow
              key={id}
              trip={
                selectedCards[index] ?? {
                  id,
                  trip_code: "",
                  product_name: "載入中…",
                  price_from: null,
                  currency: "TWD",
                  thumbnail: null,
                }
              }
              order={index + 1}
              canMoveUp={index > 0}
              onMoveUp={() => moveTrip(index, -1)}
              onRemove={() =>
                setTripIds(selectedIds.filter((tripId) => tripId !== id))
              }
              isDragging={dragIndex === index}
              isDragOver={overIndex === index && dragIndex !== index}
              onDragStart={(e) => {
                e.dataTransfer.setData("text/plain", String(index));
                e.dataTransfer.effectAllowed = "move";
                setDragIndex(index);
              }}
              onDragOver={(e) => {
                e.preventDefault();
                setOverIndex(index);
              }}
              onDragLeave={() =>
                setOverIndex((current) => (current === index ? null : current))
              }
              onDrop={(e) => {
                e.preventDefault();
                handleDrop(index, Number(e.dataTransfer.getData("text/plain")));
              }}
              onDragEnd={() => {
                setDragIndex(null);
                setOverIndex(null);
              }}
            />
          ))}
        </div>
      </div>

      <AdminInfoNote>
        僅「顯示」開啟的分類會出現在首頁；每個分類最多建議放 3～6
        個行程，超過將以輪播方式呈現。
      </AdminInfoNote>
    </AdminSectionCard>
  );
}
