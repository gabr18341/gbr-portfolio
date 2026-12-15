/**
 * A link to a section of the home page that works from every page (phase 7).
 * On the home page it stays a plain "#id" anchor, so Lenis scrolls to it smoothly;
 * elsewhere it navigates back to "/{locale}#id" (client navigation, tagged nav-back).
 * `home` comes from the page that renders the header, so no URL hook is needed and
 * both pages stay fully static; the right href is in the server HTML (works without JS).
 */
import type { ComponentProps } from "react";
import Link from "next/link";
import { NAV_BACK } from "@/components/motion/shared-frame";

type Props = Omit<ComponentProps<"a">, "href"> & {
  hash: `#${string}`;
  home: boolean;
  /** The home page's path for this locale, e.g. "/en". */
  homePath: string;
};

export function SectionLink({
  hash,
  home,
  homePath,
  children,
  ...rest
}: Props) {
  if (home) {
    return (
      <a href={hash} {...rest}>
        {children}
      </a>
    );
  }
  return (
    <Link href={`${homePath}${hash}`} transitionTypes={[NAV_BACK]} {...rest}>
      {children}
    </Link>
  );
}
