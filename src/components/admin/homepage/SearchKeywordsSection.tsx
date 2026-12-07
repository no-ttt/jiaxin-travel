"use client";

import { useCallback, useState } from "react";
import AdminInfoNote from "../ui/AdminInfoNote";
import AdminToast from "../ui/AdminToast";
import AdminSectionCard from "../ui/AdminSectionCard";

/** For duplicate checks: 「Japan」「japan」「Ｊａｐａｎ」 and 「香港 澳門」「香港澳門」 count as the same keyword. */
const normalizeKeyword = (keyword: string) => keyword.normalize("NFKC").replace(/\s+/g, "").toLowerCase();

export default function SearchKeywordsSection({
  value: keywords,
  onChange: setKeywords,
}: {
  value: string[];
  onChange: (updater: (prev: string[]) => string[]) => void;
}) {
  const [newKeyword, setNewKeyword] = useState("");
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [overIndex, setOverIndex] = useState<number | null>(null);
  // `id` re-mounts the toast, so trying the same duplicate again shows it again (and restarts its timer).
  const [warning, setWarning] = useState<{ id: number; message: string } | null>(null);
  const closeWarning = useCallback(() => setWarning(null), []);

  const addKeyword = () => {
    const trimmed = newKeyword.trim();
    if (!trimmed) return;
    const existing = keywords.find((keyword) => normalizeKeyword(keyword) === normalizeKeyword(trimmed));
    if (existing) {
      setWarning({ id: Date.now(), message: `「${existing}」已存在！` });
      return;
    }
    setKeywords((prev) => [...prev, trimmed]);
    setNewKeyword("");
  };

  const removeKeyword = (keyword: string) => {
    setKeywords((prev) => prev.filter((item) => item !== keyword));
  };

  const handleDrop = (targetIndex: number, sourceIndex: number) => {
    if (sourceIndex === targetIndex) {
      setDragIndex(null);
      setOverIndex(null);
      return;
    }
    setKeywords((prev) => {
      const next = [...prev];
      const [moved] = next.splice(sourceIndex, 1);
      next.splice(targetIndex, 0, moved);
      return next;
    });
    setDragIndex(null);
    setOverIndex(null);
  };

  return (
    <AdminSectionCard
      title="熱門快搜"
      description="設定首頁「熱門快搜」區塊顯示的目的地關鍵字，使用者點擊後將直接前往該關鍵字的搜尋結果頁。"
    >
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {keywords.map((keyword, index) => (
            <span
              key={keyword}
              data-drag-chip
              onDragOver={(e) => {
                e.preventDefault();
                setOverIndex(index);
              }}
              onDragLeave={() => setOverIndex((current) => (current === index ? null : current))}
              onDrop={(e) => {
                e.preventDefault();
                const sourceIndex = Number(e.dataTransfer.getData("text/plain"));
                handleDrop(index, sourceIndex);
              }}
              className={`flex min-h-[30px] max-w-full items-center gap-2 rounded-full border px-3 py-1 text-[13px] font-medium leading-[1.45em] text-[#002366] transition active:cursor-grabbing ${
                overIndex === index && dragIndex !== index
                  ? "border-[#0053E0] bg-[#DBE8FF]"
                  : "border-[#E0E3E8] bg-[#ECF1FA]"
              } ${dragIndex === index ? "opacity-40" : ""}`}
            >
              {/* Only the ⠿ handle starts a drag; the chip is the drop target and the drag preview. */}
              <span
                draggable
                onDragStart={(e) => {
                  const chip = e.currentTarget.closest<HTMLElement>("[data-drag-chip]");
                  if (chip) e.dataTransfer.setDragImage(chip, 12, 12);
                  e.dataTransfer.setData("text/plain", String(index));
                  e.dataTransfer.effectAllowed = "move";
                  setDragIndex(index);
                }}
                onDragEnd={() => {
                  setDragIndex(null);
                  setOverIndex(null);
                }}
                aria-label="拖曳排序"
                className="cursor-grab select-none text-[#94A3B8] active:cursor-grabbing"
              >
                ⠿
              </span>
              {keyword}
              <button
                type="button"
                onClick={() => removeKeyword(keyword)}
                className="cursor-pointer text-sm leading-[1.45em] text-[#535F71]"
              >
                ×
              </button>
            </span>
          ))}
        </div>

        <div className="flex h-[38px] items-center gap-2">
          <input
            type="text"
            value={newKeyword}
            onChange={(e) => setNewKeyword(e.target.value)}
            onKeyDown={(e) => {
              // Ignore the Enter that confirms an IME (注音/拼音) composition.
              if (e.key === "Enter" && !e.nativeEvent.isComposing && e.keyCode !== 229) {
                e.preventDefault();
                addKeyword();
              }
            }}
            placeholder="輸入新的搜尋關鍵字…"
            className="h-[38px] w-[246px] rounded-xl border border-[#E0E3E8] bg-[#FAFAFA] px-4 text-[15px] leading-[1.5em] text-[#535F71] outline-none focus:border-[#0053E0]"
          />
          <button
            type="button"
            onClick={addKeyword}
            className="flex h-[38px] w-[58px] cursor-pointer items-center justify-center rounded-lg border border-[#E0E3E8] bg-white text-[13px] font-bold leading-[1.45em] text-[#0053E0] transition hover:bg-[#ECF1FA]"
          >
            新增
          </button>
        </div>
      </div>

      <AdminInfoNote>
        每個關鍵字對應前台的一個快速搜尋標籤，使用者點擊後將直接前往該關鍵字的行程搜尋結果頁（無需另外設定連結網址）；拖曳排序可調整顯示順序，關閉後該關鍵字將不再顯示於首頁。
      </AdminInfoNote>
      {warning && (
        <AdminToast key={warning.id} message={warning.message} variant="warning" onClose={closeWarning} />
      )}
    </AdminSectionCard>
  );
}
