"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { PICTURES } from "@/lib/figures";
import { fileUrl } from "@/lib/files";
import { FilterIcon } from "./icons";

function Drawing({ slug, big }: { slug: string; big: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const p = PICTURES[slug];
  useEffect(() => {
    const e = ref.current;
    if (!e || !("draw" in p)) return;
    const paint = () => {
      const w = e.clientWidth, h = e.clientHeight, d = Math.min(devicePixelRatio || 1, 2), c = e.getContext("2d");
      if (!w || !c) return;
      e.width = w * d;
      e.height = h * d;
      c.scale(d, d);
      const css = getComputedStyle(e), v = (k: string) => css.getPropertyValue(`--${k}`).trim();
      p.draw(c, w, h, big, { ink: v("ink"), acc: v("acc"), fig: v("fig"), figacc: v("figacc"), sub: v("sub"), hair: v("hair"), font: css.fontFamily });
    };
    // Paint again when the size or the theme changes, or the font arrives.
    let live = true;
    void document.fonts.ready.then(() => live && paint());
    const size = new ResizeObserver(paint), theme = new MutationObserver(paint);
    size.observe(e);
    theme.observe(document.documentElement, { attributeFilter: ["data-theme"] });
    return () => {
      live = false;
      size.disconnect();
      theme.disconnect();
    };
  }, [p, big]);
  return <canvas ref={ref} role="img" aria-label={p.alt} />;
}

/** Small, beside a problem in a list. */
export function Thumb({ slug, field, image }: { slug: string; field: string; image?: number }) {
  const p = PICTURES[slug];
  return <div className="pic">{!p ? image ? <Image src={fileUrl(image)} alt="" width={76} height={76} unoptimized /> : <FilterIcon name={field} /> : "src" in p ? <Image src={p.src} alt={p.alt} width={76} height={76} /> : <Drawing slug={slug} big={false} />}</div>;
}

/** Large, on the problem's own page. */
export function Figure({ slug, image }: { slug: string; image?: { id: number; name: string; credit: string | null } }) {
  const p = PICTURES[slug];
  if (!p) return image ? (
    <figure className="figure">
      <Image src={fileUrl(image.id)} alt={image.name} width={1360} height={840} unoptimized loading="eager" />
      {image.credit && <figcaption className="cap">{image.credit}</figcaption>}
    </figure>
  ) : null;
  return (
    <figure className="figure">
      {"src" in p ? <Image src={p.src} alt={p.alt} width={p.w} height={p.h} sizes="(max-width: 860px) 100vw, 680px" loading="eager" /> : <Drawing slug={slug} big />}
      <figcaption className="cap">{p.caption}{"src" in p && p.credit?.map(([text, url]) => <span key={url}> <a href={url} target="_blank" rel="noopener noreferrer">{text}</a>.</span>)}</figcaption>
    </figure>
  );
}
