/**
 * Custom icon set (phase 3). Spec, shared by every icon:
 * - 24×24 grid, 2px safe area, 1.5px stroke, round caps and joins, no fills.
 * - Every conceptual line is its own <path data-draw> so DrawSVG can draw it (phase 5).
 * - No small circles or dots: shapes are built from lines, boxes and large curves.
 * - Icons that point somewhere are marked `directional` and mirror in RTL.
 * Hand-authored as path data, so no SVGO/SVGR step is needed; keep paths separate.
 */
import type { SVGProps } from "react";

type IconDef = { paths: string[]; directional?: boolean };

export const icons = {
  // Process — the Traveling Record's nodes
  request: {
    paths: [
      "M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z",
      "M14 3v5h5",
      "M12 10.5v6.5",
      "M9 14l3 3 3-3",
    ],
  },
  workflow: {
    paths: [
      "M5 4h4a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1z",
      "M15 14h4a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1h-4a1 1 0 0 1-1-1v-4a1 1 0 0 1 1-1z",
      "M7 10v4a3 3 0 0 0 3 3h3",
      "M11.5 15l2 2-2 2",
    ],
    directional: true,
  },
  data: {
    paths: [
      "M4 6c0-1.66 3.58-3 8-3s8 1.34 8 3-3.58 3-8 3-8-1.34-8-3z",
      "M4 6v12c0 1.66 3.58 3 8 3s8-1.34 8-3V6",
      "M4 12c0 1.66 3.58 3 8 3s8-1.34 8-3",
    ],
  },
  interface: {
    paths: [
      "M5 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z",
      "M3 9h18",
      "M9 9v11",
    ],
  },
  review: {
    paths: ["M12 3l7 3v5c0 4.5-3 8.3-7 10-4-1.7-7-5.5-7-10V6z", "M9 12l2 2 4-4.5"],
  },
  delivery: {
    paths: ["M12 3l8 4.5v9L12 21l-8-4.5v-9z", "M4 7.5l8 4.5 8-4.5", "M12 12v9", "M8 5.25l8 4.5"],
  },

  // Approach steps
  understand: {
    paths: [
      "M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13z",
      "M15.25 15.25L20 20",
      "M7.5 9h6",
      "M7.5 12h4",
    ],
  },
  connect: {
    paths: ["M9 3v4", "M15 3v4", "M6 7h12v3a6 6 0 0 1-12 0z", "M12 16v5"],
  },
  validate: {
    paths: [
      "M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z",
      "M8 12l3 3 5-6",
    ],
  },

  // ERP modules (case study scope)
  sales: {
    paths: ["M6 3h12v18l-3-2-3 2-3-2-3 2z", "M9 8h6", "M9 12h6", "M9 16h3"],
  },
  purchasing: {
    paths: ["M12 3v9", "M8.5 8.5L12 12l3.5-3.5", "M4 14h4l1.5 3h5l1.5-3h4v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"],
  },
  inventory: {
    paths: ["M3 21V9l9-5 9 5v12", "M7 21v-8h10v8", "M7 17h10"],
  },
  manufacturing: {
    paths: ["M3 20V11l5 3v-3l5 3V5h4l1 9h3v6", "M2 20h20", "M8 17h2", "M13 17h2"],
  },
  approvals: {
    paths: [
      "M12 3a3 3 0 0 0-3 3c0 2 1.5 3 1.5 5h3c0-2 1.5-3 1.5-5a3 3 0 0 0-3-3z",
      "M6 14h12a1 1 0 0 1 1 1v2H5v-2a1 1 0 0 1 1-1z",
      "M6 21h12",
    ],
  },

  // Skills and contact
  code: {
    paths: ["M8 7l-5 5 5 5", "M16 7l5 5-5 5", "M14 4l-4 16"],
  },
  message: {
    paths: ["M5 5h14a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H9l-5 4V6a1 1 0 0 1 1-1z", "M8 10h8", "M8 13h5"],
  },
} satisfies Record<string, IconDef>;

export type IconName = keyof typeof icons;

/** The icon's paths as an SVG group, for embedding inside another SVG (e.g. the hero diagram). */
export function IconPaths({ name, ...props }: { name: IconName } & SVGProps<SVGGElement>) {
  return (
    <g fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" {...props}>
      {icons[name].paths.map((d) => (
        <path key={d} d={d} data-draw="" />
      ))}
    </g>
  );
}

/** Decorative by default; pass `title` when the icon carries meaning on its own. */
export function Icon({
  name,
  title,
  className = "size-6",
  ...props
}: { name: IconName; title?: string } & Omit<SVGProps<SVGSVGElement>, "name">) {
  const def: IconDef = icons[name];
  return (
    <svg
      viewBox="0 0 24 24"
      data-icon={name}
      aria-hidden={title ? undefined : true}
      role={title ? "img" : undefined}
      className={`shrink-0 ${def.directional ? "rtl:-scale-x-100" : ""} ${className}`}
      {...props}
    >
      {title && <title>{title}</title>}
      <IconPaths name={name} />
    </svg>
  );
}
