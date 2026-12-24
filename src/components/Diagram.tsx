import type { Diagram as DiagramData, DiagramNode } from "@/content/types";

const COL = 330;
const ROW = 132;
const W = 180;
const H = 68;

const left = (n: DiagramNode) => n.col * COL;
const top = (n: DiagramNode) => n.row * ROW;

/** A straight line between neighbours, or one bend when both column and row differ. */
function route(a: DiagramNode, b: DiagramNode) {
  const ax = left(a) + W / 2;
  const ay = top(a) + H / 2;
  const bx = left(b) + W / 2;
  const by = top(b) + H / 2;
  const dx = Math.sign(bx - ax);
  const dy = Math.sign(by - ay);

  if (dy === 0) {
    const from = ax + (dx * W) / 2;
    const to = bx - (dx * W) / 2;
    return { path: `M${from} ${ay}H${to}`, x: (from + to) / 2, y: ay };
  }
  if (dx === 0) {
    const from = ay + (dy * H) / 2;
    const to = by - (dy * H) / 2;
    return { path: `M${ax} ${from}V${to}`, x: ax, y: (from + to) / 2 };
  }
  const from = ax + (dx * W) / 2;
  const to = by - (dy * H) / 2;
  return { path: `M${from} ${ay}H${bx}V${to}`, x: bx, y: (ay + to) / 2 };
}

/** Drawn on wide screens, listed as steps on narrow ones. Screen readers always get the list. */
export function Diagram({ diagram }: { diagram: DiagramData }) {
  const byId = new Map(diagram.nodes.map((n) => [n.id, n]));
  const edges = diagram.edges.map((e) => ({ ...e, a: byId.get(e.from)!, b: byId.get(e.to)! }));
  const width = Math.max(...diagram.nodes.map(left)) + W;
  const height = Math.max(...diagram.nodes.map(top)) + H;

  return (
    <figure>
      <svg
        viewBox={`-2 -2 ${width + 4} ${height + 4}`}
        className="hidden w-full rounded-xl bg-panel p-8 xl:block forced-colors:bg-[color:Canvas]"
        aria-hidden="true"
        fontFamily="inherit"
      >
        <defs>
          <marker id="arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="8" markerHeight="8" orient="auto-start-reverse">
            <path d="M1 1l6 3-6 3" fill="none" stroke="var(--color-soft)" strokeWidth="1.4" />
          </marker>
        </defs>
        {edges.map(({ a, b, label, both }) => {
          const { path, x, y } = route(a, b);
          return (
            <g key={`${a.id}-${b.id}`} className="edge">
              <path
                d={path}
                fill="none"
                stroke="var(--color-soft)"
                strokeWidth="1.5"
                markerEnd="url(#arrow)"
                markerStart={both ? "url(#arrow)" : undefined}
              />
              <text
                x={x}
                y={y - (a.row === b.row ? 9 : -4)}
                textAnchor="middle"
                fontSize="13"
                fill="var(--color-soft)"
                stroke="var(--color-panel)"
                strokeWidth="6"
                paintOrder="stroke"
              >
                {label}
              </text>
            </g>
          );
        })}
        {diagram.nodes.map((n) => (
          <g key={n.id} className="node" transform={`translate(${left(n)} ${top(n)})`}>
            <rect width={W} height={H} rx="10" fill="var(--color-paper)" stroke="var(--color-line)" />
            <text x={W / 2} y={n.note ? 30 : 39} textAnchor="middle" fontSize="16" fontWeight="600" fill="var(--color-ink)">
              {n.label}
            </text>
            {n.note && (
              <text x={W / 2} y="50" textAnchor="middle" fontSize="13" fill="var(--color-soft)">
                {n.note}
              </text>
            )}
          </g>
        ))}
      </svg>

      <ol className="space-y-3 xl:sr-only">
        {edges.map(({ a, b, label, both }) => (
          <li key={`${a.id}-${b.id}`} className="rounded-lg bg-panel px-4 py-3">
            <span className="block font-semibold">
              {a.label} <span aria-hidden="true">{both ? "↔" : "→"}</span>
              <span className="sr-only">{both ? "to and from" : "to"}</span> {b.label}
            </span>
            <span className="text-soft">{label}</span>
          </li>
        ))}
      </ol>
      <figcaption className="veil mt-5 w-fit max-w-[62ch] text-[0.9375rem] text-soft">{diagram.caption}</figcaption>
    </figure>
  );
}
