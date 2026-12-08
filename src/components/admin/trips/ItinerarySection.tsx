"use client";

import { generateId } from "@/components/admin/ui/generateId";
import { AddImageTile, TripImagePreview } from "./TripImageTiles";
import { createEmptyDay, createEmptyPoint, type EditableDay, type EditablePoint } from "./content";

type DayCard = EditableDay;

const WEEKDAY_LABELS = ["星期日", "星期一", "星期二", "星期三", "星期四", "星期五", "星期六"];

function formatDayLabel(startDate: string | undefined, dayIndex: number) {
  if (!startDate) return "尚未設定基準出發日";
  const base = new Date(startDate);
  if (Number.isNaN(base.getTime())) return "尚未設定基準出發日";
  const date = new Date(base);
  date.setDate(date.getDate() + dayIndex);
  const iso = date.toISOString().slice(0, 10);
  const weekday = WEEKDAY_LABELS[date.getDay()];
  return `${iso}（${weekday}）`;
}

function FieldLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-2">
      <span className="h-[18px] w-1 rounded-sm bg-[#0053E0]" />
      <span className="text-sm font-bold leading-[1.5em] text-[#090909]">{children}</span>
    </div>
  );
}

function RowActionButton({ label, onClick, disabled }: { label: string; onClick: () => void; disabled?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-[#E0E3E8] bg-white px-3 py-2 text-[13px] font-medium leading-[1.45em] text-[#535F71] hover:border-[#0053E0] hover:bg-[#ECF1FA] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-[#E0E3E8] disabled:hover:bg-white"
    >
      {label}
    </button>
  );
}

function MealField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="flex min-w-0 flex-1 flex-col gap-[7px]">
      <span className="text-sm font-bold leading-[1.45em] text-[#535F71]">{label}</span>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="敬請自理"
        className="h-11 w-full rounded-lg border border-[#E0E3E8] bg-white px-3.5 text-sm font-medium leading-[1.45em] text-[#090909] outline-none placeholder:text-[#B4BED1] focus:border-[#0053E0]"
      />
    </div>
  );
}

export default function ItinerarySection({
  title,
  description,
  startDate,
  value: days,
  onChange: setDays,
}: {
  title: string;
  description: string;
  startDate?: string;
  value: DayCard[];
  onChange: (updater: (prev: DayCard[]) => DayCard[]) => void;
}) {
  const updateDay = (id: string, patch: Partial<DayCard>) => {
    setDays((prev) => prev.map((d) => (d._id === id ? { ...d, ...patch } : d)));
  };

  const duplicateDay = (id: string) => {
    setDays((prev) => {
      const index = prev.findIndex((d) => d._id === id);
      if (index === -1) return prev;
      const source = prev[index];
      const copy: DayCard = {
        ...source,
        _id: generateId("day"),
        points: source.points.map((s) => ({ ...s, _id: generateId("stop") })),
        images: source.images.map((img) => ({ ...img, _id: generateId("img") })),
      };
      const next = [...prev];
      next.splice(index + 1, 0, copy);
      return next;
    });
  };

  const moveDayUp = (id: string) => {
    setDays((prev) => {
      const index = prev.findIndex((d) => d._id === id);
      if (index <= 0) return prev;
      const next = [...prev];
      [next[index - 1], next[index]] = [next[index], next[index - 1]];
      return next;
    });
  };

  const removeDay = (id: string) => {
    setDays((prev) => prev.filter((d) => d._id !== id));
  };

  const addStop = (dayId: string) => {
    setDays((prev) => prev.map((d) => (d._id === dayId ? { ...d, points: [...d.points, createEmptyPoint()] } : d)));
  };

  const updatePoint = (dayId: string, stopId: string, patch: Partial<EditablePoint>) => {
    setDays((prev) =>
      prev.map((d) =>
        d._id === dayId ? { ...d, points: d.points.map((s) => (s._id === stopId ? { ...s, ...patch } : s)) } : d
      )
    );
  };

  const removeStop = (dayId: string, stopId: string) => {
    setDays((prev) =>
      prev.map((d) => (d._id === dayId ? { ...d, points: d.points.filter((s) => s._id !== stopId) } : d))
    );
  };

  const addDay = () => {
    setDays((prev) => [...prev, createEmptyDay()]);
  };

  return (
    <section className="flex flex-col gap-5 rounded-2xl border border-[#E0E3E8] bg-white p-6">
      <div className="flex flex-col gap-1">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-lg font-bold leading-[1.5em] text-[#090909]">{title}</h2>
          <span className="rounded-full bg-[#ECF1FA] px-2 py-[3px] text-[11px] font-bold leading-[1.45em] text-[#0053E0]">
            僅自建行程適用
          </span>
        </div>
        <p className="text-[13px] font-medium leading-[1.5em] text-[#535F71]">{description}</p>
      </div>

      <div className="flex flex-col gap-4">
        {days.map((day, index) => (
          <div key={day._id} className="flex flex-col gap-4 rounded-xl border border-[#E0E3E8] p-6">
            {/* Day Header */}
            <div className="flex flex-wrap items-center gap-3.5">
              <span className="flex h-8 w-[88px] shrink-0 items-center justify-center rounded-2xl bg-[#002366] text-sm font-bold leading-[1.5em] text-white">
                DAY {index + 1}
              </span>
              <div className="flex min-w-[220px] flex-1 items-center gap-2">
                <span className="text-base font-bold leading-[1.5em] text-[#090909]">
                  {formatDayLabel(startDate, index)}
                </span>
              </div>
              <div className="ml-auto flex shrink-0 items-center gap-2">
                <RowActionButton label="複製" onClick={() => duplicateDay(day._id)} />
                <RowActionButton label="上移" onClick={() => moveDayUp(day._id)} disabled={index === 0} />
                <RowActionButton label="刪除" onClick={() => removeDay(day._id)} />
              </div>
            </div>

            {/* 行程點 */}
            <div className="flex flex-col gap-4">
              <FieldLabel>行程點</FieldLabel>
              <div className="flex flex-col gap-3">
              {day.points.map((stop) => (
                <div key={stop._id} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={stop.value}
                    onChange={(e) => updatePoint(day._id, stop._id, { value: e.target.value })}
                    className="h-11 w-full rounded-xl border border-[#E0E3E8] bg-[#FAFAFA] px-4 text-[15px] leading-[1.5em] text-[#0A0A0C] outline-none focus:border-[#0053E0]"
                  />
                  <button
                    type="button"
                    onClick={() => removeStop(day._id, stop._id)}
                    aria-label="移除行程點"
                    className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[#535F71] hover:bg-[#FDEDED] hover:text-[#C71A1A]"
                  >
                    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                      <path d="M1 1L13 13M13 1L1 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                    </svg>
                  </button>
                </div>
              ))}
              </div>
              <button
                type="button"
                onClick={() => addStop(day._id)}
                className="mb-2 w-fit cursor-pointer text-xs font-medium leading-[1.45em] text-[#0053E0] hover:underline"
              >
                ＋ 新增行程點
              </button>
            </div>

            {/* 餐食 */}
            <div className="flex flex-col gap-4">
              <FieldLabel>餐食</FieldLabel>
              <div className="flex flex-col gap-3 sm:flex-row">
                <MealField label="早餐" value={day.breakfast} onChange={(v) => updateDay(day._id, { breakfast: v })} />
                <MealField label="午餐" value={day.lunch} onChange={(v) => updateDay(day._id, { lunch: v })} />
                <MealField label="晚餐" value={day.dinner} onChange={(v) => updateDay(day._id, { dinner: v })} />
              </div>
            </div>

            {/* 住宿 */}
            <div className="flex flex-col gap-4">
              <FieldLabel>住宿</FieldLabel>
              <input
                type="text"
                value={day.lodging}
                onChange={(e) => updateDay(day._id, { lodging: e.target.value })}
                className="h-11 w-full rounded-xl border border-[#E0E3E8] bg-[#FAFAFA] px-4 text-[15px] leading-[1.5em] text-[#0A0A0C] outline-none focus:border-[#0053E0]"
              />
            </div>

            {/* 景點介紹：每個行程點各一段介紹＋一張照片（當日說明／當日照片不再編輯，存檔時原樣保留） */}
            {day.points.some((stop) => stop.value.trim()) && (
              <div className="flex flex-col gap-4">
                <FieldLabel>景點介紹</FieldLabel>
                <div className="flex flex-col gap-7">
                  {day.points
                    .filter((stop) => stop.value.trim())
                    .map((stop) => (
                      <div key={stop._id} className="flex flex-col gap-2">
                        <span className="text-sm font-bold leading-[1.5em] text-[#090909]">{stop.value}</span>
                        <textarea
                          value={stop.description}
                          onChange={(e) => updatePoint(day._id, stop._id, { description: e.target.value })}
                          rows={3}
                          placeholder="輸入此行程點的景點介紹"
                          className="w-full resize-none rounded-lg border border-[#E0E3E8] bg-white px-3.5 py-3 text-sm font-medium leading-[1.45em] text-[#090909] outline-none placeholder:text-[#B4BED1] focus:border-[#0053E0]"
                        />
                        <div className="w-[288px] max-w-full">
                          {stop.media_id ? (
                            <TripImagePreview
                              mediaId={stop.media_id}
                              onRemove={() => updatePoint(day._id, stop._id, { media_id: null })}
                              removeClassName="absolute right-2 top-2 flex h-6 w-6 cursor-pointer items-center justify-center rounded-full bg-black/55 text-xs text-white hover:bg-black/70"
                            />
                          ) : (
                            <AddImageTile
                              hintInside
                              onUploaded={(mediaId) => updatePoint(day._id, stop._id, { media_id: mediaId })}
                            />
                          )}
                        </div>
                        {/* 圖片註解: saved as the point's `media_caption` (backend limit 200 chars). */}
                        <div className="flex w-[288px] max-w-full flex-col gap-[7px]">
                          <span className="text-xs font-medium leading-[1.45em] text-[#090909]">圖片註解</span>
                          <input
                            type="text"
                            value={stop.caption}
                            maxLength={200}
                            onChange={(e) => updatePoint(day._id, stop._id, { caption: e.target.value })}
                            placeholder="輸入此張行程圖片註解"
                            className="h-[38px] w-full rounded-xl border border-[#E0E3E8] bg-[#FAFAFA] px-4 text-sm leading-[1.5em] text-[#0A0A0C] outline-none placeholder:text-[#B4BED1] focus:border-[#0053E0]"
                          />
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={addDay}
        className="flex h-[42px] w-full cursor-pointer items-center justify-center rounded-lg bg-[#DBE8FF] text-sm font-bold leading-[1.5em] text-[#0053E0] hover:bg-[#CBDCF9]"
      >
        ＋ 新增行程日
      </button>
    </section>
  );
}
