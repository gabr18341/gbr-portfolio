import { sceneUrl, WIDE_SCREEN } from "@/lib/journey/assets";

/**
 * A still picture of one stop, framed like the live scene. Shown only where the 3D scene
 * is not (reduced motion, no JavaScript, no WebGL); hidden pictures are never fetched.
 */
export function ScenePicture({ stop, alt, locale }: { stop: number; alt: string; locale: string }) {
  return (
    <picture className="chapter-still">
      <source media={WIDE_SCREEN} srcSet={sceneUrl(locale, `still-${stop}-wide.webp`)} width={1600} height={1000} />
      {/* Art direction (two crops) needs <picture>; the files are already sized and compressed. */}
      <img src={sceneUrl(locale, `still-${stop}-phone.webp`)} alt={alt} width={860} height={1860} loading="lazy" decoding="async" />
    </picture>
  );
}
