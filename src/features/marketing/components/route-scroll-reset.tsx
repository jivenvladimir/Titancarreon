"use client";

import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect } from "react";

export function resetPageScroll() {
  document.documentElement.scrollTop = 0;
  document.body.scrollTop = 0;
}

export function RouteScrollReset() {
  const pathname = usePathname();

  useLayoutEffect(() => {
    // Route transitions can otherwise inherit the previous page position when
    // the full-screen mobile menu has temporarily locked body scrolling.
    resetPageScroll();
  }, [pathname]);

  useEffect(() => {
    // Next.js performs its own scroll handling after the new route commits.
    // Reset again over the following frames so a previous page position
    // cannot be restored after our layout effect.
    let secondFrame = 0;
    const firstFrame = requestAnimationFrame(() => {
      resetPageScroll();
      secondFrame = requestAnimationFrame(resetPageScroll);
    });

    return () => {
      cancelAnimationFrame(firstFrame);
      cancelAnimationFrame(secondFrame);
    };
  }, [pathname]);

  return null;
}
