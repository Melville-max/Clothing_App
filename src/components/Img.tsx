import type { CSSProperties } from "react";
import { images, type ImageKey } from "@/data/images";
import { cn } from "@/utils/cn";

interface ImgProps {
  name: ImageKey;
  /** How wide the image renders, so the browser can pick the right file. */
  sizes: string;
  alt?: string;
  className?: string;
  eager?: boolean;
  /** Overrides the photograph's own focal point for unusual crops. */
  focus?: [number, number];
  style?: CSSProperties;
}

/** Responsive WebP with a focal point and a colour-matched placeholder. */
export function Img({ name, sizes, alt, className, eager = false, focus, style }: ImgProps) {
  const image = images[name];
  const [x, y] = focus ?? image.focus;
  return (
    <img
      src={`/images/${name}-${image.widths[1]}.webp`}
      srcSet={image.widths.map((w) => `/images/${name}-${w}.webp ${w}w`).join(", ")}
      sizes={sizes}
      width={image.w}
      height={image.h}
      alt={alt ?? image.alt}
      loading={eager ? "eager" : "lazy"}
      fetchPriority={eager ? "high" : "auto"}
      decoding="async"
      draggable={false}
      className={cn("block h-full w-full object-cover", className)}
      style={{
        objectPosition: `${x}% ${y}%`,
        backgroundColor: image.tone,
        ...style,
      }}
    />
  );
}
