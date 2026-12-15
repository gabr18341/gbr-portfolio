import { useLocale, useTranslations } from "next-intl";
import { localeDir } from "@/i18n/routing";
import { statusLabel } from "@/lib/motion/status-labels";
import { IconPaths, type IconName } from "@/components/icons/icons";
import { DiagramMotion } from "@/components/motion/diagram-motion";

/**
 * Hero system diagram (phase 5.1): five nodes, md and up only. Phones show no diagram
 * (owner decision, 2026-12-15); the header status strip carries the record there.
 * Readable without JS: edges drawn, record parked at the Request node.
 * DiagramMotion draws the edges and brings the record to life (phase 5.2).
 * Hooks: [data-edge], [data-node], [data-record], [data-record-body].
 */
type Node = { id: IconName; label: string; x: number; y: number; active?: boolean };
type Layout = {
  viewBox: string;
  nodes: Node[];
  edges: [IconName, IconName][];
  dashed?: [IconName, IconName];
  record: { x: number; y: number };
};

const W = 116;
const H = 44;

const layouts: Record<"full", Layout> = {
  full: {
    viewBox: "0 0 432 330",
    nodes: [
      { id: "request", label: "Request", x: 40, y: 40, active: true },
      { id: "workflow", label: "Workflow", x: 250, y: 24 },
      { id: "data", label: "Data", x: 300, y: 168 },
      { id: "interface", label: "Interface", x: 150, y: 270 },
      { id: "review", label: "Review", x: 16, y: 178 },
    ],
    edges: [
      ["request", "workflow"],
      ["workflow", "data"],
      ["data", "interface"],
      ["interface", "review"],
      ["review", "request"],
    ],
    dashed: ["workflow", "interface"],
    record: { x: 74, y: 104 },
  },
};

function edgePath(layout: Layout, a: string, b: string) {
  const find = (id: string) => layout.nodes.find((n) => n.id === id)!;
  const p = find(a);
  const q = find(b);
  const px = p.x + W / 2;
  const py = p.y + H / 2;
  const qx = q.x + W / 2;
  const qy = q.y + H / 2;
  const mx = (px + qx) / 2;
  return `M ${px} ${py} C ${mx} ${py}, ${mx} ${qy}, ${qx} ${qy}`;
}

const nodeKey = {
  request: "nodeRequest",
  workflow: "nodeWorkflow",
  data: "nodeData",
  interface: "nodeInterface",
  review: "nodeReview",
} as const;

function Diagram({ variant, className }: { variant: "full"; className: string }) {
  const t = useTranslations("UI");
  const locale = useLocale();
  // In RTL the text runs from its x leftwards, so the icon sits at the inline start (right).
  const rtl = localeDir(locale) === "rtl";
  const layout = layouts[variant];
  const titleId = `system-diagram-title-${variant}`;
  return (
    <svg
      viewBox={layout.viewBox}
      role="img"
      aria-labelledby={titleId}
      data-diagram={variant}
      className={`h-auto w-full overflow-visible ${className}`}
    >
      <title id={titleId}>{t("diagramTitle")}</title>

      <g fill="none" strokeWidth="1.5" strokeLinecap="round">
        {layout.dashed && (
          <path
            data-edge-dashed=""
            d={edgePath(layout, ...layout.dashed)}
            stroke="var(--color-ink-700)"
            strokeDasharray="4 6"
          />
        )}
        {layout.edges.map(([a, b]) => (
          <path
            key={`${a}-${b}`}
            data-edge={`${a}-${b}`}
            d={edgePath(layout, a, b)}
            stroke={a === "request" ? "var(--color-signal)" : "var(--color-ink-700)"}
          />
        ))}
      </g>

      {layout.nodes.map((n) => {
        const active = !!n.active;
        return (
          <g key={n.id} data-node={n.id} transform={`translate(${n.x} ${n.y})`}>
            <rect
              width={W}
              height={H}
              rx="12"
              fill={active ? "var(--color-signal-soft)" : "var(--color-ink-900)"}
              stroke={active ? "var(--color-signal)" : "var(--color-ink-700)"}
              strokeWidth="1.25"
            />
            <IconPaths
              name={n.id}
              transform={`translate(${rtl ? W - 30 : 12} ${(H - 18) / 2}) scale(0.75)`}
              strokeWidth={2}
              color={active ? "var(--color-signal-text)" : "var(--color-fg-muted)"}
            />
            <text
              x={rtl ? W - 38 : 38}
              y={H / 2 + 4}
              fill={active ? "var(--color-signal-text)" : "var(--color-fg-muted)"}
              fontFamily="var(--font-mono)"
              fontSize="12"
              letterSpacing="0.06em"
            >
              {t(nodeKey[n.id as keyof typeof nodeKey]).toUpperCase()}
            </text>
          </g>
        );
      })}

      {/* The record is born at Request and leaves the hero on the first scroll. */}
      <g data-record="" transform={`translate(${layout.record.x} ${layout.record.y})`}>
        <g data-record-body="">
          <rect width="128" height="34" rx="6" fill="var(--color-ink-850)" stroke="var(--color-signal)" strokeWidth="1" />
          <text
            x={rtl ? 116 : 12}
            y="21"
            fill="var(--color-fg)"
            fontFamily="var(--font-mono)"
            fontSize="10.5"
            letterSpacing="0.08em"
          >
            {`REC-001 · ${statusLabel("Request", locale).toUpperCase()}`}
          </text>
        </g>
      </g>
    </svg>
  );
}

export function SystemDiagram() {
  return (
    <DiagramMotion>
      <Diagram variant="full" className="block" />
    </DiagramMotion>
  );
}
