// Draws one frame. No state and no effects, so the gallery can also render frames as static pictures.
import type { CSSProperties } from 'react';
import type { Frame, Tone, TreeNode, View } from '../viz/core.ts';

type Of<K extends View['k']> = Extract<View, { k: K }>;
const cls = (...c: (string | false | undefined)[]) => c.filter(Boolean).join(' ');
const Label = ({ text }: { text?: string }) => (text ? <div className="v-label">{text}</div> : null);

function ArrayView({ v }: { v: Of<'array'> }) {
  const n = v.cells.length;
  if (!n) return <div className="v-array"><Label text={v.label} /><div className="v-empty">{v.empty ?? 'empty'}</div></div>;
  if (v.wrap) return <div className="v-array"><Label text={v.label} /><div className="flow">{v.cells.map((c, i) => <span key={c.id} className={cls('box', v.tones?.[i])}>{c.v}</span>)}</div></div>;
  const nums = v.cells.map((c) => (typeof c.v === 'number' ? c.v : 0));
  const max = Math.max(...nums, 1);
  const at: Record<number, string[]> = {};
  for (const [name, i] of Object.entries(v.ptr ?? {})) (at[i] ??= []).push(name);
  const wide = Math.max(...v.cells.map((c) => String(c.v).length)) > 4;
  return (
    <div className="v-array">
      <Label text={v.label} />
      <div className={cls('cells', v.bars && 'bars')} style={{ '--n': n, '--w': wide ? '104px' : '54px' } as CSSProperties}>
        {v.range && <div className="range" style={{ '--i': v.range[0], '--len': v.range[1] - v.range[0] + 1 } as CSSProperties} />}
        {[...v.cells.entries()]
          // a stable DOM order lets a moved cell slide instead of being recreated
          .sort((a, b) => (String(a[1].id) < String(b[1].id) ? -1 : 1))
          .map(([i, c]) => (
            <div key={c.id} className={cls('cell', c.hole ? 'hole' : v.tones?.[i])} style={{ '--i': i, '--h': v.bars ? Number(c.v) / max : 0 } as CSSProperties}>
              <span className="box">{c.hole && !v.bars ? '' : c.v}</span>
            </div>
          ))}
        {v.index !== false && v.cells.map((_, i) => <span key={`i${i}`} className="idx" style={{ '--i': i } as CSSProperties}>{v.index ? v.index[i] : i}</span>)}
      </div>
      {v.ptr && (
        <div className="ptrs" style={{ '--n': n, '--w': wide ? '104px' : '54px' } as CSSProperties}>
          {Object.entries(at).map(([i, names]) => (
            <span key={i} style={{ '--i': i } as CSSProperties}>{names.map((x) => <b key={x}>{x}</b>)}</span>
          ))}
        </div>
      )}
    </div>
  );
}

const StackView = ({ v }: { v: Of<'stack'> }) => (
  <div className="v-stack">
    <Label text={v.label} />
    <div className="well">
      {v.items.length ? v.items.map((x, i) => <span key={i} className={cls('item', i === v.items.length - 1 && 'top')}>{x}</span>) : <span className="v-empty">empty</span>}
    </div>
  </div>
);

const QueueView = ({ v }: { v: Of<'queue'> }) => (
  <div className="v-queue">
    <Label text={v.label} />
    <div className="pipe">
      {v.items.length ? v.items.map((x, i) => <span key={i} className={cls('item', i === 0 && 'top')}>{x}</span>) : <span className="v-empty">empty</span>}
    </div>
    {v.ends && v.items.length > 0 && <div className="ends"><span>{v.ends[0]}</span>{v.items.length > 1 && <span>{v.ends[1]}</span>}</div>}
  </div>
);

const MapView = ({ v }: { v: Of<'map'> }) => (
  <div className="v-map">
    <Label text={v.label} />
    <div className="entries">
      {v.entries.length ? v.entries.map(([k, x]) => <span key={k} className={cls('entry', k === v.hot && 'active')}><b>{k}</b><i>{x}</i></span>) : <span className="v-empty">{v.empty ?? 'empty'}</span>}
    </div>
  </div>
);

const Arrow = ({ d, tone }: { d: string; tone?: string }) => <path className={cls('link', tone)} d={d} markerEnd="url(#arrow)" />;
const Defs = () => (
  <defs>
    <marker id="arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0.6 7.4 4 0 7.4z" /></marker>
  </defs>
);

function ListView({ v }: { v: Of<'list'> }) {
  const step = 84;
  const r = 21;
  const top = 74;
  const pad = 88;
  const x = (i: number) => pad + i * step;
  const n = v.vals.length;
  const names: Record<string, string[]> = {};
  for (const [name, i] of Object.entries(v.ptr)) (names[i ?? 'null'] ??= []).push(name);
  const far = (t: number | null, i: number) => t !== null && Math.abs(t - i) !== 1;
  const loop = v.next.some(far) || !!v.prev?.some(far);
  // a doubly linked list draws next a little above the middle and prev a little below
  const yn = v.prev ? top - 7 : top;
  const yp = top + 7;
  return (
    <div className="v-svg">
      <Label text={v.label} />
      <svg viewBox={`0 0 ${pad * 2 + (n - 1) * step} ${loop ? 176 : 124}`} style={{ maxWidth: pad * 2 + (n - 1) * step }} role="img" aria-label={v.prev ? 'Doubly linked list' : 'Linked list'}>
        <Defs />
        {v.next.map((t, i) => {
          // a null link points off the side the list is heading to
          if (t === null) {
            const d = i === 0 && n > 1 ? -1 : 1;
            return <g key={i}><Arrow d={`M${x(i) + d * r} ${yn}h${d * 22}`} /><text className="null" x={x(i) + d * 64} y={yn + 5}>null</text></g>;
          }
          if (Math.abs(t - i) === 1) return <Arrow key={i} d={`M${x(i) + (t - i) * r} ${yn}H${x(t) - (t - i) * r}`} tone={t < i ? 'change' : undefined} />;
          if (t === i) return <Arrow key={i} d={`M${x(i) - 9} ${top + r}c-16 44 34 44 18 0`} />;
          return <Arrow key={i} d={`M${x(i)} ${top + r}C${x(i)} ${top + 100} ${x(t)} ${top + 100} ${x(t)} ${top + r + 1}`} />;
        })}
        {v.prev?.map((t, i) => {
          if (t === null || t === i) return null;
          if (Math.abs(t - i) === 1) return <Arrow key={`p${i}`} d={`M${x(i) + (t - i) * r} ${yp}H${x(t) - (t - i) * r}`} tone={t > i ? 'back change' : 'back'} />;
          return <Arrow key={`p${i}`} d={`M${x(i) + 8} ${top + r}C${x(i) + 8} ${top + 92} ${x(t) + 8} ${top + 92} ${x(t) + 8} ${top + r + 1}`} tone="back" />;
        })}
        {v.vals.map((val, i) => (
          <g key={i} className={cls('node', v.tones?.[i])}>
            <rect x={x(i) - r} y={top - r} width={r * 2} height={r * 2} rx="6" />
            <text x={x(i)} y={top + 6}>{val}</text>
            {names[i]?.map((p, k) => <text key={p} className="ptr" x={x(i)} y={top - r - 9 - k * 16}>{p}</text>)}
          </g>
        ))}
      </svg>
      {names.null && <div className="v-empty">{names.null.join(', ')} = nullptr</div>}
    </div>
  );
}

/** x and y per node: slots for heaps, in-order for binary trees, leaves first for call trees */
function layout(nodes: TreeNode[]) {
  const pos = new Map<TreeNode['id'], { x: number; y: number }>();
  const kids = new Map<TreeNode['id'] | null, TreeNode[]>();
  for (const n of nodes) kids.set(n.parent, [...(kids.get(n.parent) ?? []), n]);
  if (nodes[0]?.slot !== undefined) {
    const depth = Math.floor(Math.log2(nodes.length));
    for (const n of nodes) {
      const y = Math.floor(Math.log2(n.slot! + 1));
      pos.set(n.id, { x: ((n.slot! - (2 ** y - 1) + 0.5) / 2 ** y) * 2 ** depth - 0.5, y });
    }
    return { pos, w: 2 ** depth, h: depth + 1 };
  }
  let col = 0;
  let h = 0;
  const binary = nodes.some((n) => n.side);
  const go = (n: TreeNode, y: number): number => {
    h = Math.max(h, y + 1);
    const c = kids.get(n.id) ?? [];
    let x: number;
    if (binary) {
      const l = c.find((k) => k.side === 'l');
      const r = c.find((k) => k.side === 'r');
      if (l) go(l, y + 1);
      x = col++;
      if (r) go(r, y + 1);
    } else {
      const xs = c.map((k) => go(k, y + 1));
      x = xs.length ? (xs[0] + xs.at(-1)!) / 2 : col++;
    }
    pos.set(n.id, { x, y });
    return x;
  };
  if (nodes.length) go(kids.get(null)![0], 0);
  return { pos, w: col, h };
}

function TreeView({ v }: { v: Of<'tree'> }) {
  if (!v.nodes.length) return <div><Label text={v.label} /><div className="v-empty">empty</div></div>;
  const { pos, w, h } = layout(v.nodes);
  const long = Math.max(...v.nodes.map((n) => String(n.v).length));
  const hw = Math.max(19, long * 4.6 + 8);
  const sx = Math.max(v.nodes[0].side || v.nodes.some((n) => n.side) ? 46 : 0, hw * 2 + 10);
  const sy = 62;
  const X = (id: TreeNode['id']) => hw + 12 + pos.get(id)!.x * sx;
  const Y = (id: TreeNode['id']) => 34 + pos.get(id)!.y * sy;
  const W = (w - 1) * sx + hw * 2 + 24;
  const H = (h - 1) * sy + (v.badges ? 76 : 62);
  const seen = v.nodes.slice(0, v.shown);
  return (
    <div className="v-svg">
      <Label text={v.label} />
      <svg viewBox={`0 0 ${W} ${H}`} style={{ maxWidth: W }} role="img" aria-label={v.label ?? 'Tree'}>
        {seen.map((n) => n.parent !== null && <line key={`e${n.id}`} className={cls('link', v.tones?.[n.id] === 'dim' && 'dim')} x1={X(n.parent)} y1={Y(n.parent)} x2={X(n.id)} y2={Y(n.id)} />)}
        {seen.map((n) => (
          <g key={n.id} className={cls('node', 'moves', v.tones?.[n.id])} style={{ transform: `translate(${X(n.id)}px, ${Y(n.id)}px)` }}>
            <rect x={-hw} y={-19} width={hw * 2} height={38} rx={long > 3 ? 8 : 19} />
            <text y={5} className={long > 3 ? 'small' : undefined}>{n.v}</text>
            {v.badges?.[n.id] !== undefined && <text className="badge" y={33}>{v.badges[n.id]}</text>}
            <text className="ptr" y={-25}>{Object.entries(v.ptr ?? {}).filter((e) => e[1] === n.id).map((e) => e[0]).join(', ')}</text>
          </g>
        ))}
      </svg>
    </div>
  );
}

function GraphView({ v }: { v: Of<'graph'> }) {
  const W = v.width ?? 520;
  const H = 250;
  const p = (id: number) => {
    const n = v.nodes.find((x) => x.id === id)!;
    return { x: 20 + n.x * (W - 40), y: 22 + n.y * (H - 50) };
  };
  return (
    <div className="v-svg">
      <svg viewBox={`0 0 ${W} ${H}`} style={{ maxWidth: W }} role="img" aria-label="Graph">
        <Defs />
        {v.edges.map(({ a, b, w }) => {
          const s = p(a);
          const t = p(b);
          const d = Math.hypot(t.x - s.x, t.y - s.y);
          const [ux, uy] = [(t.x - s.x) / d, (t.y - s.y) / d];
          const tone = v.edgeTones?.[`${Math.min(a, b)}-${Math.max(a, b)}`];
          return (
            <g key={`${a}-${b}`}>
              <path className={cls('link', tone)} d={`M${s.x + ux * 20} ${s.y + uy * 20}L${t.x - ux * 21} ${t.y - uy * 21}`} markerEnd={v.directed ? 'url(#arrow)' : undefined} />
              {w !== undefined && <text className="weight" x={(s.x + t.x) / 2 - uy * 13} y={(s.y + t.y) / 2 + ux * 13 + 5}>{w}</text>}
            </g>
          );
        })}
        {v.nodes.map((n) => (
          <g key={n.id} className={cls('node', v.tones?.[n.id])}>
            <circle cx={p(n.id).x} cy={p(n.id).y} r="19" />
            <text x={p(n.id).x} y={p(n.id).y + 6}>{n.v ?? n.id}</text>
            {v.badges && <text className="badge" x={p(n.id).x} y={p(n.id).y + 36}>{v.badges[n.id]}</text>}
          </g>
        ))}
      </svg>
    </div>
  );
}

function SpansView({ v }: { v: Of<'spans'> }) {
  const u = Math.min(34, 460 / v.max);
  const x = (n: number) => 16 + n * u;
  const W = 86 + v.max * u;
  const step = Math.ceil(v.max / 12);
  const H = v.items.length * 34 + 26;
  if (!v.items.length) return <div className="v-svg"><Label text={v.label} /><div className="v-empty">{v.empty ?? 'empty'}</div></div>;
  return (
    <div className="v-svg">
      <Label text={v.label} />
      <svg viewBox={`0 0 ${W} ${H}`} style={{ maxWidth: W }} role="img" aria-label={`${v.label}: ${v.items.map((s) => s.join(' to ')).join(', ')}`}>
        {Array.from({ length: Math.floor(v.max / step) + 1 }, (_, i) => i * step).map((n) => (
          <g key={n}><line className="link dim" x1={x(n)} y1={0} x2={x(n)} y2={H - 20} /><text className="tick" x={x(n)} y={H - 5}>{n}</text></g>
        ))}
        {v.items.map(([a, b], i) => (
          <g key={i} className={cls('node', v.tones?.[i])}>
            <rect x={x(a) - 3} y={i * 34 + 3} width={(b - a) * u + 6} height={26} rx="6" />
            {(b - a) * u > 52
              ? <text className="small" x={(x(a) + x(b)) / 2} y={i * 34 + 21}>{a} to {b}</text>
              : <text className="small beside" x={x(b) + 9} y={i * 34 + 21}>{a} to {b}</text>}
          </g>
        ))}
      </svg>
    </div>
  );
}

const GridView = ({ v }: { v: Of<'grid'> }) => (
  <div className="v-grid">
    <Label text={v.label} />
    <table style={{ '--c': v.rows[0].length } as CSSProperties}>
      {v.colHead && <thead><tr>{v.rowHead && <td />}{v.colHead.map((h, i) => <th key={i}>{h}</th>)}</tr></thead>}
      <tbody>
        {v.rows.map((row, i) => (
          <tr key={i}>
            {v.rowHead && <th>{v.rowHead[i]}</th>}
            {row.map((x, j) => <td key={j} className={cls('sq', v.tones?.[`${i},${j}`])}>{x}</td>)}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

export function Views({ views }: { views: Frame['views'] }) {
  return views.map((v, i) =>
    v.k === 'array' ? <ArrayView key={i} v={v} />
    : v.k === 'stack' ? <StackView key={i} v={v} />
    : v.k === 'queue' ? <QueueView key={i} v={v} />
    : v.k === 'map' ? <MapView key={i} v={v} />
    : v.k === 'list' ? <ListView key={i} v={v} />
    : v.k === 'tree' ? <TreeView key={i} v={v} />
    : v.k === 'spans' ? <SpansView key={i} v={v} />
    : v.k === 'graph' ? <GraphView key={i} v={v} />
    : <GridView key={i} v={v} />,
  );
}

/** Tones a set of frames actually uses, for the legend. */
export function tonesIn(frames: Frame[]): Tone[] {
  const used = new Set<Tone>();
  for (const f of frames) for (const v of f.views) if ('tones' in v && v.tones) for (const t of Object.values(v.tones)) used.add(t);
  return (['active', 'compare', 'change', 'mark', 'done', 'dim'] as Tone[]).filter((t) => used.has(t));
}
