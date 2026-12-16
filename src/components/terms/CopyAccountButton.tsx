"use client";

import { useEffect, useState } from "react";

/** navigator.clipboard needs a secure context; fall back to a hidden textarea elsewhere. */
async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.append(textarea);
    textarea.select();
    const ok = document.execCommand("copy");
    textarea.remove();
    return ok;
  }
}

export default function CopyAccountButton({ accountNumber }: { accountNumber: string }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  // Phones: the compact 32px button of the mobile design, with an invisible 46px tap area (::after spans the
  // padding box, inside the 1px border, so -8px on each side: 30 + 16).
  return (
    <button
      type="button"
      onClick={async () => setCopied(await copyText(accountNumber))}
      className="flex h-9 cursor-pointer items-center justify-center rounded-xl border border-[#0053E0] px-3.5 text-[13px] font-medium text-[#0053E0] hover:bg-[#F5F8FF] max-md:relative max-md:ml-auto max-md:h-8 max-md:rounded-lg max-md:bg-white max-md:px-2.5 max-md:text-[13px] max-md:font-bold max-md:after:absolute max-md:after:-inset-2"
    >
      {copied ? "已複製" : "複製帳號"}
    </button>
  );
}
