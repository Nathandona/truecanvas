"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { photoStyle } from "@/lib/photos";
import { useButton } from "@/lib/shared-button";

/**
 * The photo that was there before Claude tried another one. It makes way once,
 * after the button change has reached the whole hero, so only one thing moves
 * at a time, and only when the photo underneath is ready to be seen.
 */
export function FirstPhoto() {
  const ref = useRef<HTMLImageElement>(null);
  const { settled } = useButton();
  const [gone, setGone] = useState(false);

  useEffect(() => {
    if (!settled || !ref.current) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let left = false;
    const photos = [...(ref.current.closest("[data-photos]")?.querySelectorAll("img") ?? [])];
    void Promise.allSettled(photos.map((photo) => photo.decode())).then(() => {
      if (!left) timer = setTimeout(() => setGone(true), 1000);
    });
    return () => {
      left = true;
      clearTimeout(timer);
    };
  }, [settled]);

  return <Image ref={ref} src="/shop/hands.webp" alt="" fill sizes="440px" data-gone={gone || undefined} className="first-photo object-cover" style={photoStyle("hands", "right")} />;
}
