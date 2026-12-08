"use client";

import AdminTextInput from "../ui/AdminTextInput";
import ToggleSwitch from "../ui/ToggleSwitch";
import type { ContactInfo, SocialKey } from "./data";

type UrlField = "lineUrl" | "facebookUrl" | "instagramUrl" | "youtubeUrl" | "tiktokUrl";

/** Design (Figma 632:3039) order: LINE｜Facebook, TikTok｜YouTube, Instagram. */
const SOCIAL_FIELDS: { key: SocialKey; field: UrlField; label: string }[] = [
  { key: "line", field: "lineUrl", label: "LINE 官方帳號連結" },
  { key: "facebook", field: "facebookUrl", label: "Facebook 粉絲專頁連結" },
  { key: "tiktok", field: "tiktokUrl", label: "TikTok 帳號連結" },
  { key: "youtube", field: "youtubeUrl", label: "Youtube 帳號連結" },
  { key: "instagram", field: "instagramUrl", label: "Instagram 連結" },
];

export default function ContactInfoSection({
  info,
  onChange,
}: {
  info: ContactInfo;
  onChange: (patch: Partial<ContactInfo>) => void;
}) {
  return (
    <section className="flex flex-col gap-5 rounded-[14px] border border-[#E0E3E8] bg-white p-6">
      <div className="flex flex-col gap-1">
        <h2 className="text-lg font-bold leading-[1.5em] text-[#090909]">聯絡資訊與社群連結</h2>
        <p className="text-[13px] font-medium leading-[1.5em] text-[#535F71]">
          設定頁尾顯示的聯絡電話、地址、Email，以及 LINE／Facebook／Instagram／YouTube／TikTok 社群連結網址（留空或關閉則不顯示該圖示）。
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <AdminTextInput label="聯絡電話" value={info.phone} onChange={(v) => onChange({ phone: v })} />
        <AdminTextInput label="聯絡 Email" value={info.email} onChange={(v) => onChange({ email: v })} />
      </div>

      <AdminTextInput label="公司地址" value={info.address} onChange={(v) => onChange({ address: v })} />

      <div className="grid grid-cols-2 gap-x-4 gap-y-5">
        {SOCIAL_FIELDS.map(({ key, field, label }) => (
          <div key={key} className="flex flex-col gap-[7px]">
            <div className="flex items-center justify-between gap-3">
              <span className="text-sm font-bold leading-[1.45em] text-[#535F71]">{label}</span>
              <ToggleSwitch
                checked={info.socialVisible[key]}
                label={`${label}顯示`}
                onChange={() => onChange({ socialVisible: { ...info.socialVisible, [key]: !info.socialVisible[key] } })}
              />
            </div>
            <input
              type="text"
              value={info[field]}
              onChange={(e) => onChange({ [field]: e.target.value })}
              className="h-11 w-full rounded-xl border border-[#E0E3E8] bg-[#FAFAFA] px-4 text-[15px] leading-[1.5em] text-[#0A0A0C] outline-none focus:border-[#0053E0]"
            />
          </div>
        ))}
      </div>
    </section>
  );
}
