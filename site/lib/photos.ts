/** Every photo at 16 px wide. Shown behind it until the real one is there, so nothing starts out blank. */
export const PREVIEW = {
  "bowls": "data:image/webp;base64,UklGRpAAAABXRUJQVlA4IIQAAAAwBACdASoQABMAPrVKn0onJCKhsAgA4BaJbACdMoRwACnH/UTFVyhCpQAA/vaCFX6g3PG/2Dz/DIvB30mf0J2/QRLyRLMOZ5XZcN15cLumv3jf8i/SAsbrlbvZpuHyQfhp+yWeo6c7XQgX1UJwWhWdY6cd6vnglFvgd3KWuzgTp11AAAA=",
  "closing": "data:image/webp;base64,UklGRl4AAABXRUJQVlA4IFIAAADwAQCdASoQAAgAAoBCJbACdAEPAG2wzygA/vpe757xV9cUGvROBYuQZzWNHUKq/2K241/ugTSeeCR3+rv0mCxfZGn51mXVY9eq8kI57EFE4AAA",
  "cups": "data:image/webp;base64,UklGRngAAABXRUJQVlA4IGwAAABQAgCdASoQAAwAAoBCJbACdLoAAwkVNHmlogAA/vpec3VMdXzMqVkyH5Inb7uxNhDeOWPoCe1Gs38YoaVAnLuQH4XdRZHZggSFjiX1dCX97+fi2aubezYZK0KJXFBSUuj2x65Y5VM8pMT2AAA=",
  "hands": "data:image/webp;base64,UklGRl4AAABXRUJQVlA4IFIAAADwAQCdASoQAAwAAoBCJbACdAEO/xPjREAA/vpbL7Zg8KXuMO9Y9lsYkdAtYMUwi7m0i0DDtxBmR3dRPWoif+q/ne8PxAht+VOUPDtzeTNBIJAA",
  "lantern-close": "data:image/webp;base64,UklGRlwAAABXRUJQVlA4IFAAAAAwAgCdASoQAAwAAoBCJbACdLoAAw0It6fWwAD+9IrTzRc1b6mgIAQjOw8XoA0wR0jbH2mZ+ulaspegxlHYDO5Kb8qTkXDqB9/7UUYSl54AAA==",
  "lantern": "data:image/webp;base64,UklGRk4AAABXRUJQVlA4IEIAAAAQAgCdASoQAAwAAoBCJbACdAEPD9xr1/cAAP77a33y56X7YUQgSjraYClkIu8hxglaxWxjYsMJxiWbwoiTg55uAAA=",
  "vase-close": "data:image/webp;base64,UklGRnYAAABXRUJQVlA4IGoAAAAQAgCdASoQAAwAAoBCJbACdADw2SqDmnQAAP6e/XBFaHlDpino/jbmfuGEd23P2xCM4oFw68e5lOvvNcpJ+adCayJ6s51hg8ru1x0B17af/G8fF40YFpQ/oxE+Xs0iE/xXrzVu9CO/0AAA",
  "vase": "data:image/webp;base64,UklGRlQAAABXRUJQVlA4IEgAAAAwAgCdASoQAAwAAoBCJbACdLoAAwj0aSAlAAD++mFjU94Me43WMKv+XFquFjchyKM9pktIZMv+j04YA/zNbHU+Mzf67xti3AA=",
  "cloth": "data:image/webp;base64,UklGRj4AAABXRUJQVlA4IDIAAADQAQCdASoQAAgAAoBCJZQCdAEO+mO0AAD+/EdW05et4OckfeMLXItu+pv18E3+bYAAAA==",
} as const;

export type Photo = keyof typeof PREVIEW;

/** Style of a photo that fills its frame: `position` picks the visible part, for the preview too. */
export const photoStyle = (photo: Photo, position?: string) => ({
  objectPosition: position,
  background: `url(${PREVIEW[photo]}) ${position ?? "center"} / cover`,
});
