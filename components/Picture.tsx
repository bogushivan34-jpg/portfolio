/*
 * A picture with a WebP copy at several widths, so a phone downloads a small file and a big screen a sharp one.
 * The copies are made by scripts/optimize-images.py, which also writes data/images.json: the widths available for
 * each picture. A picture with no entry there is shown as it is.
 */
import variants from "@/data/images.json";

const catalog = variants as Record<string, { width: number; height: number; variants: number[] }>;

/** how wide the picture is drawn, which is what the browser needs to choose a file */
const defaultSizes = "(max-width: 780px) 92vw, 1040px";

export default function Picture({
  src,
  width,
  height,
  alt,
  priority,
  sizes = defaultSizes,
  className,
}: {
  src: string;
  width: number;
  height: number;
  alt: string;
  /** the picture is the first thing on the screen: load it first, and tell the browser so */
  priority?: boolean;
  sizes?: string;
  className?: string;
}) {
  const entry = catalog[src];
  const img = (
    <img
      src={src}
      width={width}
      height={height}
      alt={alt}
      className={className}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      fetchPriority={priority ? "high" : undefined}
    />
  );

  if (!entry || entry.variants.length === 0) return img;

  const base = src.replace(/\.(jpe?g|png)$/i, "");
  const srcSet = entry.variants.map((w) => `${base}-${w}.webp ${w}w`).join(", ");

  return (
    <>
      {/* the first picture on the page: asked for before the HTML has finished arriving */}
      {priority && (
        <link rel="preload" as="image" type="image/webp" imageSrcSet={srcSet} imageSizes={sizes} />
      )}
      <picture>
        <source type="image/webp" srcSet={srcSet} sizes={sizes} />
        {img}
      </picture>
    </>
  );
}
