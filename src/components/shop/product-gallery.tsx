"use client";

import Image from "next/image";
import { useState } from "react";
import { cn } from "@/lib/utils";

/** Galerie produit : image principale + miniatures clavier. */
export function ProductGallery({ images, name }: { images: string[]; name: string }) {
  const [index, setIndex] = useState(0);
  const current = images[index] ?? images[0];

  return (
    <div className="space-y-3">
      <div className="relative aspect-square overflow-hidden rounded-xl bg-muted">
        {current && (
          <Image
            src={current}
            alt={`${name} — photo ${index + 1}`}
            fill
            priority
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-cover"
          />
        )}
      </div>
      {images.length > 1 && (
        <div className="flex gap-2" role="listbox" aria-label="Photos du produit">
          {images.map((src, i) => (
            <button
              key={src}
              type="button"
              role="option"
              aria-selected={i === index}
              aria-label={`Afficher la photo ${i + 1}`}
              onClick={() => setIndex(i)}
              className={cn(
                "relative h-16 w-16 overflow-hidden rounded-md border",
                i === index ? "ring-2 ring-primary" : "opacity-80 hover:opacity-100",
              )}
            >
              <Image src={src} alt="" fill sizes="64px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
