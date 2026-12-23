import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";
import { photoStyle, type Photo } from "@/lib/photos";

/** A length in the page's own pixels. The whole page scales with the width of its frame. */
export const px = (n: number) => `calc(${n} * var(--px))`;

export interface ShopPageProps {
  /** Size the page was designed at */
  width?: number;
  height?: number;
  radius?: number;
  dark?: boolean;
  photo?: Photo;
  /** Visible part of the photo, as `x y` percentages */
  position?: string;
  /** Height of the photo in page pixels. Leave out to fill the page. */
  photoHeight?: number;
  /** Wider than the page to crop the photo on the right */
  photoWidth?: number;
  sizes?: string;
  priority?: boolean;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
}

/** One version of the sample shop, Atelier Oya. It is real HTML, so it stays sharp and can change. */
export function ShopPage({ width = 206, height = 440, radius = 26, dark = false, photo = "vase", position = "82% 100%", photoHeight, photoWidth, sizes = "340px", priority = false, className = "", style, children }: ShopPageProps) {
  return (
    <div className={`[container-type:inline-size] ${className}`} style={{ aspectRatio: `${width} / ${height}`, ...style }}>
      <div
        data-photos
        className={`relative size-full overflow-clip ${dark ? "bg-[#11151F] text-[#F4F1EC]" : "bg-white text-ink"} ${photoHeight && !photoWidth && !dark ? "page-shadow" : ""}`}
        style={{ "--px": `calc(100cqw / ${width})`, borderRadius: px(radius) } as CSSProperties}
      >
        <div className="absolute top-0 left-0" style={{ width: photoWidth ? px(photoWidth) : "100%", height: photoHeight ? px(photoHeight) : "100%" }}>
          <Image src={`/shop/${photo}.webp`} alt="" fill sizes={sizes} priority={priority} className={`object-cover ${dark ? "brightness-[.62]" : ""}`} style={photoStyle(photo, position)} />
        </div>
        {children}
      </div>
    </div>
  );
}

export function ShopText({ x, y, size, line = 1.06, weight, light, children }: { x: number; y: number; size: number; line?: number; weight?: number; light?: boolean; children: ReactNode }) {
  return (
    <p
      className={`absolute font-shop whitespace-pre ${light ? "text-white" : ""}`}
      style={{ left: px(x), top: px(y), fontSize: px(size), lineHeight: line, fontWeight: weight, letterSpacing: size > 17 ? "-0.02em" : undefined }}
    >
      {children}
    </p>
  );
}

export const TITLE = "Made slowly,\nby hand";
/** Not a word for word translation: this is how a French workshop would say it. */
export const TITLE_FR = "Façonné\nà la main";
