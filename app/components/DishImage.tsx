"use client";

import * as React from "react";
import Image from "next/image";
import ImageModal from "./ImageModal";

type DishImageProps = {
  /** Foto grande (max 1200px), usata nel modal. */
  src?: string | null;
  /** Miniatura 160x160 per il medaglione; se manca si usa la foto grande. */
  thumbSrc?: string | null;
  alt: string;
  className?: string;
};

function normalizeSrc(src?: string | null) {
  const s = (src ?? "").trim();
  return s || null;
}

export default function DishImage({ src, thumbSrc, alt, className }: DishImageProps) {
  const full = React.useMemo(() => normalizeSrc(src), [src]);
  const thumb = React.useMemo(() => normalizeSrc(thumbSrc), [thumbSrc]);
  const [failed, setFailed] = React.useState<Set<string>>(() => new Set());
  const [open, setOpen] = React.useState(false);

  // Medaglione: prima la thumb, se manca o fallisce la foto grande
  const medallion = [thumb, full].find((s): s is string => !!s && !failed.has(s)) ?? null;

  // Nessuna immagine utilizzabile -> non renderizzare nulla (niente broken icon)
  if (!medallion) return null;

  const modalSrc = full && !failed.has(full) ? full : medallion;
  const markFailed = (s: string) => setFailed((prev) => new Set(prev).add(s));

  return (
    <>
      {/* Thumbnail TONDA stile "medaglione" */}
      <button
        type="button"
        aria-label="Apri immagine"
        onClick={() => setOpen(true)}
        className={[
          "relative shrink-0",
          "h-12 w-12 sm:h-14 sm:w-14",
          "rounded-full overflow-hidden",
          "ring-1 ring-black/10 bg-white",
          "shadow-sm",
          "transition hover:shadow-md hover:ring-black/20",
          "focus:outline-none focus:ring-2 focus:ring-[color:var(--brand-red)]/30",
          className ?? "",
        ].join(" ")}
      >
        <Image
          key={medallion}
          src={medallion}
          alt={alt}
          fill
          sizes="56px"
          loading="lazy"
          className="object-cover"
          onError={() => markFailed(medallion)}
        />
      </button>

      <ImageModal open={open} src={modalSrc} alt={alt} onClose={() => setOpen(false)} />
    </>
  );
}
