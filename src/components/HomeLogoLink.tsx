"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { MouseEvent, ReactNode } from "react";

/** Logo link to the home page top: navigates to "/" (which opens at the top), or scrolls up when already there. */
export default function HomeLogoLink({ className, children }: { className?: string; children: ReactNode }) {
  const pathname = usePathname();

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (pathname !== "/" || event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
    event.preventDefault();
    window.history.replaceState(null, "", "/");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <Link href="/" scroll onClick={handleClick} className={className}>
      {children}
    </Link>
  );
}
