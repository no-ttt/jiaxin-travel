"use client";

import LineIcon from "@/components/ui/LineIcon";
import { useFooter } from "@/lib/api/hooks/useCms";

/**
 * Phones: a second way in for visitors who'd rather not fill in a form — ask on LINE (the
 * 網站頁尾設定 LINE link, same as the header and menu). Hidden when no LINE link is set, and from md up.
 */
export default function AskOnLine({ className = "" }: { className?: string }) {
  const { data: footer } = useFooter();
  const href = footer?.line_url;
  if (!href) return null;
  return (
    <div className={`flex items-center gap-2.5 md:hidden ${className}`}>
      <span className="text-sm text-[#4A5568]">不想填表？</span>
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        // Flat (no shadow) so it stays secondary to the form's own button.
        className="flex h-11 items-center gap-1.5 rounded-full bg-[#06C755] pl-2.5 pr-4 text-[15px] font-bold text-white transition active:bg-[#05b34c]"
      >
        <LineIcon size={24} textColor="#06C755" className="text-white" />
        用 LINE 直接問
      </a>
    </div>
  );
}
