import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Compass, RotateCcw, Search, Sparkles } from 'lucide-react';
import { GLOSSARY_TERMS } from '../../data/glossary';
import { MASTERS } from '../../data/masters';
import { CLASSIC_CHAPTERS } from '../../data/classics';
import { TRADITION_MAP } from '../../data/traditions';
import { FLAGSHIP_MODEL_LIST } from './FlagshipDiagramRenderer';
import type { TraditionId } from '../../types/cultivation';

type StarNodeKind = 'term' | 'master' | 'classic' | 'model';

interface StarNode {
  key: string; // `${kind}:${id}`
  id: string;
  kind: StarNodeKind;
  label: string;
  shortLabel: string;
  subtitle: string;
  description: string;
  traditionId: TraditionId | 'science';
  href: string;
  hrefLabel: string;
  searchText: string;
}

interface StarEdge {
  from: string;
  to: string;
  weight: number;
  relation: string;
}

const NODE_KIND_META: Record<
  StarNodeKind,
  {
    label: string;
    colorVar: string;
    shapeDesc: string;
  }
> = {
  term: { label: '核心术语', colorVar: '--accent-jade', shapeDesc: '圆点' },
  master: { label: '历代宗师', colorVar: '--accent-amber', shapeDesc: '菱形' },
  classic: { label: '典籍篇章', colorVar: '--accent-cinnabar', shapeDesc: '六边形' },
  model: { label: '旗舰模型', colorVar: '--accent-indigo', shapeDesc: '双环星' },
};

const HOT_HUBS: { key: string; label: string }[] = [
  { key: 'term:no-self', label: '无我' },
  { key: 'term:wuwei', label: '无为' },
  { key: 'term:zhi-liangzhi', label: '致良知' },
  { key: 'term:samadhi', label: '三摩地' },
  { key: 'term:vagus-nerve', label: '迷走神经' },
  { key: 'master:shakyamuni', label: '释迦牟尼' },
  { key: 'master:wang-yangming', label: '王阳明' },
];

function truncateLabel(text: string, maxLen = 7): string {
  const clean = text.replace(/（.*?）/g, '').replace(/[《》]/g, '').trim();
  if (clean.length <= maxLen) return clean;
  return `${clean.slice(0, maxLen - 1)}…`;
}

function getTraditionAccent(tr: TraditionId | 'science'): string {
  if (tr === 'science') return '--accent-indigo';
  return TRADITION_MAP[tr]?.accentVar ?? '--accent-indigo';
}

function getTraditionName(tr: TraditionId | 'science'): string {
  if (tr === 'science') return '现代生命科学';
  return TRADITION_MAP[tr]?.shortName ?? '跨脉';
}

function buildKnowledgeGraph(): {
  nodes: StarNode[];
  nodeMap: Record<string, StarNode>;
  adjMap: Record<string, { neighborKey: string; weight: number; relation: string }[]>;
} {
  const nodes: StarNode[] = [];
  const nodeMap: Record<string, StarNode> = {};
  const edgeMap = new Map<string, StarEdge>();

  const addNode = (node: StarNode) => {
    if (nodeMap[node.key]) return;
    nodeMap[node.key] = node;
    nodes.push(node);
  };

  const addEdge = (a: string, b: string, weight: number, relation: string) => {
    if (a === b || !nodeMap[a] || !nodeMap[b]) return;
    const [k1, k2] = a < b ? [a, b] : [b, a];
    const id = `${k1}__${k2}`;
    const existing = edgeMap.get(id);
    if (!existing || weight > existing.weight) {
      edgeMap.set(id, { from: k1, to: k2, weight, relation });
    }
  };

  // 1) 60 术语
  for (const t of GLOSSARY_TERMS) {
    const tr = t.traditionId ?? 'science';
    addNode({
      key: `term:${t.id}`,
      id: t.id,
      kind: 'term',
      label: t.term,
      shortLabel: truncateLabel(t.term, 7),
      subtitle: `${t.language} · ${t.original}`,
      description: t.definition,
      traditionId: tr,
      href: '/glossary',
      hrefLabel: '前往术语辞典查阅',
      searchText: `${t.term} ${t.original} ${t.etymology} ${t.definition}`.toLowerCase(),
    });
  }

  // 2) 24 宗师
  for (const m of MASTERS) {
    addNode({
      key: `master:${m.id}`,
      id: m.id,
      kind: 'master',
      label: m.name,
      shortLabel: truncateLabel(m.name, 6),
      subtitle: `${m.period} · ${m.title}`,
      description: m.oneLineInsight,
      traditionId: m.traditionId,
      href: `/master/${m.id}`,
      hrefLabel: `阅读${m.name}精讲`,
      searchText: `${m.name} ${m.title} ${m.period} ${m.tagline} ${m.tags.join(' ')}`.toLowerCase(),
    });
  }

  // 3) 16 经典
  for (const c of CLASSIC_CHAPTERS) {
    const cleanTitle = c.workTitle;
    addNode({
      key: `classic:${c.id}`,
      id: c.id,
      kind: 'classic',
      label: `《${cleanTitle}》`,
      shortLabel: truncateLabel(cleanTitle, 7),
      subtitle: `${c.masterName} · ${c.difficulty} · ${c.estimatedMinutes} 分钟`,
      description: c.intro,
      traditionId: c.traditionId,
      href: `/reader/${c.id}`,
      hrefLabel: `打开《${cleanTitle}》细读`,
      searchText: `${c.title} ${c.workTitle} ${c.masterName} ${c.intro}`.toLowerCase(),
    });
  }

  // 4) 6 大旗舰模型
  for (const fm of FLAGSHIP_MODEL_LIST) {
    addNode({
      key: `model:${fm.id}`,
      id: fm.id,
      kind: 'model',
      label: fm.shortTitle,
      shortLabel: truncateLabel(fm.shortTitle, 6),
      subtitle: fm.subtitle,
      description: fm.description,
      traditionId: fm.traditionId,
      href: `/models?view=models&id=${fm.id}`,
      hrefLabel: `打开「${fm.shortTitle}」交互图谱`,
      searchText: `${fm.title} ${fm.shortTitle} ${fm.subtitle} ${fm.description}`.toLowerCase(),
    });
  }

  // 5) 显式关联边
  for (const t of GLOSSARY_TERMS) {
    const tk = `term:${t.id}`;
    for (const mid of t.relatedMasterIds) {
      addEdge(tk, `master:${mid}`, 10, '核心阐发');
    }
  }

  for (const m of MASTERS) {
    const mk = `master:${m.id}`;
    for (const tid of m.keyTermIds) {
      addEdge(mk, `term:${tid}`, 12, '核心概念');
    }
    for (const rmid of m.relatedMasters) {
      addEdge(mk, `master:${rmid}`, 8, '法脉互证');
    }
    if (m.flagshipModelId) {
      addEdge(mk, `model:${m.flagshipModelId}`, 13, '旗舰模型');
    }
  }

  for (const c of CLASSIC_CHAPTERS) {
    const ck = `classic:${c.id}`;
    addEdge(ck, `master:${c.masterId}`, 14, '典籍归属');
  }

  // 6) 语义文本直连：经典/旗舰模型 × 术语
  for (const t of GLOSSARY_TERMS) {
    const tk = `term:${t.id}`;
    const coreTerm = t.term.replace(/（.*?）/g, '').trim();
    if (coreTerm.length >= 2) {
      for (const c of CLASSIC_CHAPTERS) {
        const hay = `${c.title} ${c.intro} ${c.passages.map((p) => `${p.heading} ${p.original}`).join(' ')}`;
        if (hay.includes(coreTerm)) {
          const sameTraditionBonus = c.traditionId === t.traditionId ? 2 : 0;
          addEdge(tk, `classic:${c.id}`, 9 + sameTraditionBonus, '原典出现');
        }
      }
      for (const fm of FLAGSHIP_MODEL_LIST) {
        const hay = `${fm.title} ${fm.shortTitle} ${fm.subtitle} ${fm.description}`;
        if (hay.includes(coreTerm)) {
          addEdge(tk, `model:${fm.id}`, 11, '图谱映射');
        }
      }
    }
  }

  // 7) 宗师桥接术语 → 模型（让每个重要术语也能直连到所属旗舰模型）
  for (const t of GLOSSARY_TERMS) {
    const tk = `term:${t.id}`;
    for (const mid of t.relatedMasterIds) {
      const m = MASTERS.find((item) => item.id === mid);
      if (m?.flagshipModelId) {
        addEdge(tk, `model:${m.flagshipModelId}`, 7, '关联图谱');
      }
    }
  }

  // 8) 同脉共同宗师的术语互证（轻量权重，保证知识密度）
  for (let i = 0; i < GLOSSARY_TERMS.length; i += 1) {
    for (let j = i + 1; j < GLOSSARY_TERMS.length; j += 1) {
      const a = GLOSSARY_TERMS[i];
      const b = GLOSSARY_TERMS[j];
      const sharedMasters = a.relatedMasterIds.filter((id) => b.relatedMasterIds.includes(id));
      if (sharedMasters.length >= 2) {
        const sameTrad = a.traditionId === b.traditionId ? 2 : 0;
        addEdge(`term:${a.id}`, `term:${b.id}`, 3 + sharedMasters.length + sameTrad, '共源概念');
      }
    }
  }

  // 9) 科学核心词补充明确跨脉模型连接
  addEdge('term:vagus-nerve', 'model:neuro-cultivation', 15, '核心机制');
  addEdge('term:hrv', 'model:neuro-cultivation', 15, '量化指标');
  addEdge('term:dmn', 'model:eight-consciousnesses', 12, '脑科互证');
  addEdge('term:dmn', 'model:neuro-cultivation', 13, '核心机制');
  addEdge('term:respiratory-sinus-arrhythmia', 'model:neuro-cultivation', 14, '呼吸生理');
  addEdge('term:prefrontal-regulation', 'model:neuro-cultivation', 14, '调控中枢');
  addEdge('term:prefrontal-regulation', 'model:wang-yangming-mind', 10, '古今互证');
  addEdge('term:no-self', 'model:eight-consciousnesses', 12, '心识解构');
  addEdge('term:zhi-liangzhi', 'model:wang-yangming-mind', 15, '核心模型');
  addEdge('term:microcosmic-orbit', 'model:microcosmic-orbit', 15, '核心模型');
  addEdge('term:koshas', 'model:five-sheaths-synthesis', 15, '核心模型');
  addEdge('term:ashtanga-yoga', 'model:eight-limbs-chakras', 15, '核心模型');
  addEdge('term:nadis-chakras', 'model:eight-limbs-chakras', 15, '核心模型');

  // Build adjacency map sorted by weight descending
  const adjMap: Record<string, { neighborKey: string; weight: number; relation: string }[]> = {};
  for (const n of nodes) {
    adjMap[n.key] = [];
  }
  for (const e of edgeMap.values()) {
    adjMap[e.from].push({ neighborKey: e.to, weight: e.weight, relation: e.relation });
    adjMap[e.to].push({ neighborKey: e.from, weight: e.weight, relation: e.relation });
  }
  for (const key of Object.keys(adjMap)) {
    adjMap[key].sort((x, y) => {
      if (y.weight !== x.weight) return y.weight - x.weight;
      // 尽量在并列时让宗师/经典/模型先于同级术语展示
      const order: Record<StarNodeKind, number> = { model: 0, classic: 1, master: 2, term: 3 };
      return order[nodeMap[x.neighborKey].kind] - order[nodeMap[y.neighborKey].kind];
    });
  }

  return { nodes, nodeMap, adjMap };
}

const STAR_GRAPH = buildKnowledgeGraph();

const SVG_W = 760;
const SVG_H = 560;
const CX = SVG_W / 2;
const CY = SVG_H / 2;

interface PlacedNode {
  node: StarNode;
  relation: string;
  weight: number;
  ring: 1 | 2;
  x: number;
  y: number;
  angle: number;
}

function selectOrbitNeighbors(centerKey: string): PlacedNode[] {
  const all = STAR_GRAPH.adjMap[centerKey] ?? [];
  if (all.length === 0) return [];

  // 多样性优先：确保四种类型都有代表进入星轨（最多 14 个）
  const buckets: Record<StarNodeKind, typeof all> = {
    model: [],
    classic: [],
    master: [],
    term: [],
  };
  for (const item of all) {
    const kind = STAR_GRAPH.nodeMap[item.neighborKey].kind;
    buckets[kind].push(item);
  }

  const picked: typeof all = [];
  const pickedKeys = new Set<string>();
  const quotas: [StarNodeKind, number][] = [
    ['model', 2],
    ['classic', 4],
    ['master', 4],
    ['term', 4],
  ];
  for (const [kind, q] of quotas) {
    for (const item of buckets[kind].slice(0, q)) {
      if (!pickedKeys.has(item.neighborKey) && picked.length < 14) {
        picked.push(item);
        pickedKeys.add(item.neighborKey);
      }
    }
  }
  for (const item of all) {
    if (picked.length >= 14) break;
    if (!pickedKeys.has(item.neighborKey)) {
      picked.push(item);
      pickedKeys.add(item.neighborKey);
    }
  }

  picked.sort((a, b) => b.weight - a.weight);

  const innerCount = Math.min(6, picked.length);
  const innerSlice = picked.slice(0, innerCount);
  const outerSlice = picked.slice(innerCount, 14);

  const placed: PlacedNode[] = [];

  innerSlice.forEach((item, idx) => {
    const angle = (idx * 2 * Math.PI) / innerCount - Math.PI / 2;
    placed.push({
      node: STAR_GRAPH.nodeMap[item.neighborKey],
      relation: item.relation,
      weight: item.weight,
      ring: 1,
      x: CX + Math.cos(angle) * 148,
      y: CY + Math.sin(angle) * 112,
      angle,
    });
  });

  if (outerSlice.length > 0) {
    const step = (2 * Math.PI) / outerSlice.length;
    outerSlice.forEach((item, idx) => {
      const angle = idx * step - Math.PI / 2 + step / 2;
      placed.push({
        node: STAR_GRAPH.nodeMap[item.neighborKey],
        relation: item.relation,
        weight: item.weight,
        ring: 2,
        x: CX + Math.cos(angle) * 292,
        y: CY + Math.sin(angle) * 212,
        angle,
      });
    });
  }

  return placed;
}

function polygonPoints(cx: number, cy: number, radius: number, sides: number, offsetRad = 0): string {
  const pts: string[] = [];
  for (let i = 0; i < sides; i += 1) {
    const a = offsetRad + (i * 2 * Math.PI) / sides;
    pts.push(`${(cx + Math.cos(a) * radius).toFixed(1)},${(cy + Math.sin(a) * radius).toFixed(1)}`);
  }
  return pts.join(' ');
}

function renderNodeGlyph(
  kind: StarNodeKind,
  cx: number,
  cy: number,
  radius: number,
  fill: string,
  stroke: string,
  isCenter = false,
) {
  const strokeWidth = isCenter ? 2.8 : 2;
  if (kind === 'term') {
    return (
      <circle cx={cx} cy={cy} r={radius} fill={fill} stroke={stroke} strokeWidth={strokeWidth} />
    );
  }
  if (kind === 'master') {
    return (
      <polygon
        points={polygonPoints(cx, cy, radius * 1.16, 4, -Math.PI / 2)}
        fill={fill}
        stroke={stroke}
        strokeWidth={strokeWidth}
        strokeLinejoin="round"
      />
    );
  }
  if (kind === 'classic') {
    return (
      <polygon
        points={polygonPoints(cx, cy, radius * 1.1, 6, -Math.PI / 6)}
        fill={fill}
        stroke={stroke}
        strokeWidth={strokeWidth}
        strokeLinejoin="round"
      />
    );
  }
  return (
    <g>
      <circle
        cx={cx}
        cy={cy}
        r={radius * 1.18}
        fill="none"
        stroke={fill}
        strokeWidth={isCenter ? 2 : 1.5}
        strokeDasharray="3 2.5"
      />
      <circle cx={cx} cy={cy} r={radius * 0.88} fill={fill} stroke={stroke} strokeWidth={strokeWidth} />
    </g>
  );
}

function curvedEdgePath(x1: number, y1: number, x2: number, y2: number, bend: number): string {
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  return `M ${x1.toFixed(1)} ${y1.toFixed(1)} Q ${(mx + nx * bend).toFixed(1)} ${(my + ny * bend).toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
}

export const ConceptStarMap: React.FC = () => {
  const [focusKey, setFocusKey] = useState<string>('term:no-self');
  const [history, setHistory] = useState<string[]>(['term:no-self']);
  const [query, setQuery] = useState<string>('');
  const [searchFocused, setSearchFocused] = useState<boolean>(false);
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);

  const focusNode = STAR_GRAPH.nodeMap[focusKey] ?? STAR_GRAPH.nodeMap['term:no-self'];
  const orbitNodes = useMemo(() => selectOrbitNeighbors(focusNode.key), [focusNode.key]);
  const allNeighbors = useMemo(() => STAR_GRAPH.adjMap[focusNode.key] ?? [], [focusNode.key]);

  // 同一星轨或跨星轨节点间的次级关联虚线（限制最多 16 条保证清爽）
  const secondaryLinks = useMemo(() => {
    const keyToPos = new Map<string, PlacedNode>();
    for (const p of orbitNodes) keyToPos.set(p.node.key, p);
    const links: { a: PlacedNode; b: PlacedNode; colorVar: string }[] = [];
    const seen = new Set<string>();
    for (const p of orbitNodes) {
      const adj = STAR_GRAPH.adjMap[p.node.key] ?? [];
      for (const rel of adj) {
        if (rel.weight < 8) continue;
        const target = keyToPos.get(rel.neighborKey);
        if (!target) continue;
        const id = p.node.key < target.node.key ? `${p.node.key}|${target.node.key}` : `${target.node.key}|${p.node.key}`;
        if (seen.has(id)) continue;
        seen.add(id);
        links.push({
          a: p,
          b: target,
          colorVar: NODE_KIND_META[p.node.kind].colorVar,
        });
        if (links.length >= 16) return links;
      }
    }
    return links;
  }, [orbitNodes]);

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return STAR_GRAPH.nodes
      .filter((n) => n.label.toLowerCase().includes(q) || n.searchText.includes(q))
      .sort((a, b) => {
        const aStarts = a.label.toLowerCase().includes(q) ? 0 : 1;
        const bStarts = b.label.toLowerCase().includes(q) ? 0 : 1;
        return aStarts - bStarts;
      })
      .slice(0, 8);
  }, [query]);

  const groupedNeighbors = useMemo(() => {
    const groups: Record<StarNodeKind, { node: StarNode; relation: string }[]> = {
      model: [],
      classic: [],
      master: [],
      term: [],
    };
    for (const item of allNeighbors) {
      const node = STAR_GRAPH.nodeMap[item.neighborKey];
      if (!node) continue;
      groups[node.kind].push({ node, relation: item.relation });
    }
    return groups;
  }, [allNeighbors]);

  const jumpTo = (key: string) => {
    if (!STAR_GRAPH.nodeMap[key]) return;
    setFocusKey(key);
    setHoveredKey(null);
    setSearchFocused(false);
    setQuery('');
    setHistory((prev) => [key, ...prev.filter((item) => item !== key)].slice(0, 6));
  };

  const focusAccentVar = getTraditionAccent(focusNode.traditionId);
  const focusKindMeta = NODE_KIND_META[focusNode.kind];

  return (
    <div className="space-y-5">
      {/* 搜索框与热门枢纽 */}
      <div className="space-y-3">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-md">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              type="text"
              value={query}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setTimeout(() => setSearchFocused(false), 160)}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="搜索任意术语 / 宗师 / 经典 / 旗舰模型…"
              className="w-full rounded-2xl border border-[var(--border-color)] bg-[var(--bg-page)] py-2.5 pr-4 pl-10 text-xs text-[var(--text-primary)] transition placeholder:text-[var(--text-muted)] focus:border-[var(--accent-lotus)] focus:outline-none"
            />
            {searchFocused && query.trim().length > 0 && (
              <div
                className="absolute z-20 mt-1.5 w-full overflow-hidden rounded-2xl border border-[var(--border-color)] bg-[var(--bg-elevated)]"
                style={{ boxShadow: 'var(--shadow-popover)' }}
              >
                {searchResults.length === 0 ? (
                  <div className="px-4 py-3 text-xs text-[var(--text-muted)]">
                    未找到匹配的节点，可尝试「无我」「王阳明」「心经」「迷走神经」。
                  </div>
                ) : (
                  <ul className="divide-y divide-[var(--border-color)]">
                    {searchResults.map((item) => {
                      const km = NODE_KIND_META[item.kind];
                      return (
                        <li key={item.key}>
                          <button
                            type="button"
                            onMouseDown={() => jumpTo(item.key)}
                            className="flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left transition hover:bg-[var(--bg-subtle)]"
                          >
                            <div className="min-w-0">
                              <div className="truncate text-xs font-semibold text-[var(--text-primary)]">
                                {item.label}
                              </div>
                              <div className="truncate text-[11px] text-[var(--text-muted)]">
                                {item.subtitle}
                              </div>
                            </div>
                            <span
                              className="shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium"
                              style={{
                                color: `var(${km.colorVar})`,
                                backgroundColor: `color-mix(in srgb, var(${km.colorVar}) 14%, transparent)`,
                              }}
                            >
                              {km.label}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 text-[11px] text-[var(--text-muted)]">
            <span className="inline-flex items-center gap-1 rounded-full border border-[var(--border-color)] bg-[var(--bg-subtle)] px-2.5 py-1">
              <Sparkles className="h-3 w-3 text-[var(--accent-lotus)]" />
              {GLOSSARY_TERMS.length} 术语 · {MASTERS.length} 宗师 · {CLASSIC_CHAPTERS.length} 经典 ·{' '}
              {FLAGSHIP_MODEL_LIST.length} 大模型
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-semibold text-[var(--text-muted)]">热门枢纽：</span>
          {HOT_HUBS.map((hub) => {
            const active = focusNode.key === hub.key;
            return (
              <button
                key={hub.key}
                type="button"
                onClick={() => jumpTo(hub.key)}
                className="rounded-full border px-3 py-1 text-xs font-medium transition"
                style={{
                  borderColor: active ? 'var(--accent-lotus)' : 'var(--border-color)',
                  backgroundColor: active
                    ? 'color-mix(in srgb, var(--accent-lotus) 14%, var(--bg-surface))'
                    : 'var(--bg-surface)',
                  color: active ? 'var(--accent-lotus)' : 'var(--text-secondary)',
                }}
              >
                {hub.label}
              </button>
            );
          })}
          {history.length > 1 && (
            <button
              type="button"
              onClick={() => jumpTo(history[1])}
              className="ml-auto inline-flex items-center gap-1 rounded-full border border-[var(--border-color)] bg-[var(--bg-subtle)] px-2.5 py-1 text-[11px] text-[var(--text-secondary)] hover:border-[var(--border-strong)]"
            >
              <RotateCcw className="h-3 w-3" /> 返回上一站
            </button>
          )}
        </div>
      </div>

      {/* 主体：左星轨图 + 右详析卡 */}
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.55fr)_minmax(300px,1fr)]">
        <div className="overflow-hidden rounded-2xl border border-[var(--border-color)] bg-[var(--bg-page)] p-3 sm:p-4">
          <svg
            viewBox={`0 0 ${SVG_W} ${SVG_H}`}
            className="h-auto w-full select-none"
            role="img"
            aria-label={`以「${focusNode.label}」为中心的全站概念星图`}
          >
            <defs>
              <radialGradient id="daoshuStarGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor={`var(${focusAccentVar})`} stopOpacity="0.22" />
                <stop offset="65%" stopColor={`var(${focusAccentVar})`} stopOpacity="0.06" />
                <stop offset="100%" stopColor={`var(${focusAccentVar})`} stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* 中心晕染 */}
            <circle cx={CX} cy={CY} r={190} fill="url(#daoshuStarGlow)" />

            {/* 同心星轨椭圆 */}
            <ellipse
              cx={CX}
              cy={CY}
              rx={148}
              ry={112}
              fill="none"
              stroke="var(--border-strong)"
              strokeOpacity="0.45"
              strokeDasharray="4 5"
              strokeWidth="1.2"
            />
            <ellipse
              cx={CX}
              cy={CY}
              rx={292}
              ry={212}
              fill="none"
              stroke="var(--border-color)"
              strokeOpacity="0.7"
              strokeDasharray="3 6"
              strokeWidth="1.2"
            />

            {/* 外圈/内圈次级关联虚线 */}
            {secondaryLinks.map((lnk, idx) => {
              const dim =
                hoveredKey !== null &&
                hoveredKey !== lnk.a.node.key &&
                hoveredKey !== lnk.b.node.key;
              return (
                <line
                  key={`sec-${idx}`}
                  x1={lnk.a.x}
                  y1={lnk.a.y}
                  x2={lnk.b.x}
                  y2={lnk.b.y}
                  stroke={`var(${lnk.colorVar})`}
                  strokeOpacity={dim ? 0.06 : 0.2}
                  strokeDasharray="2.5 4"
                  strokeWidth="1.1"
                />
              );
            })}

            {/* 辐射主连线 */}
            {orbitNodes.map((item, idx) => {
              const km = NODE_KIND_META[item.node.kind];
              const isHover = hoveredKey === item.node.key;
              const dim = hoveredKey !== null && !isHover;
              const bend = (idx % 2 === 0 ? 1 : -1) * (item.ring === 1 ? 14 : 22);
              return (
                <path
                  key={`edge-${item.node.key}`}
                  d={curvedEdgePath(CX, CY, item.x, item.y, bend)}
                  fill="none"
                  stroke={`var(${km.colorVar})`}
                  strokeOpacity={dim ? 0.14 : isHover ? 0.92 : item.ring === 1 ? 0.56 : 0.38}
                  strokeWidth={isHover ? 2.4 : item.ring === 1 ? 1.8 : 1.3}
                  style={{ transition: 'stroke-opacity 180ms ease, stroke-width 180ms ease' }}
                />
              );
            })}

            {/* 外环可点击关联节点 */}
            {orbitNodes.map((item) => {
              const km = NODE_KIND_META[item.node.kind];
              const isHover = hoveredKey === item.node.key;
              const dim = hoveredKey !== null && !isHover;
              const r = item.ring === 1 ? 15 : 12.5;
              const pillW = Math.max(58, item.node.shortLabel.length * 12.5 + 14);
              const labelY = item.y + r + 15;

              return (
                <g
                  key={item.node.key}
                  onClick={() => jumpTo(item.node.key)}
                  onMouseEnter={() => setHoveredKey(item.node.key)}
                  onMouseLeave={() => setHoveredKey(null)}
                  role="button"
                  tabIndex={0}
                  aria-label={`切换到${km.label}：${item.node.label}`}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      jumpTo(item.node.key);
                    }
                  }}
                  style={{
                    cursor: 'pointer',
                    opacity: dim ? 0.45 : 1,
                    transition: 'opacity 180ms ease',
                  }}
                >
                  <title>{`${km.label} · ${item.node.label}（${item.relation}）— 点击设为中心焦点`}</title>

                  {isHover && (
                    <circle
                      cx={item.x}
                      cy={item.y}
                      r={r + 8}
                      fill={`var(${km.colorVar})`}
                      fillOpacity={0.18}
                    />
                  )}

                  {renderNodeGlyph(
                    item.node.kind,
                    item.x,
                    item.y,
                    isHover ? r + 1.5 : r,
                    `var(${km.colorVar})`,
                    'var(--bg-surface)',
                    false,
                  )}

                  {/* 标签衬底胶囊，保证与曲线交叉仍清晰可读 */}
                  <rect
                    x={item.x - pillW / 2}
                    y={labelY - 11}
                    width={pillW}
                    height={19}
                    rx={9.5}
                    fill="var(--bg-surface)"
                    fillOpacity="0.92"
                    stroke={isHover ? `var(${km.colorVar})` : 'var(--border-color)'}
                    strokeWidth={isHover ? 1.2 : 0.8}
                  />
                  <text
                    x={item.x}
                    y={labelY + 2}
                    textAnchor="middle"
                    fontSize={item.ring === 1 ? '11.2' : '10.6'}
                    fontWeight={isHover ? '700' : '600'}
                    fill="var(--text-primary)"
                  >
                    {item.node.shortLabel}
                  </text>
                </g>
              );
            })}

            {/* 中心焦点节点 */}
            <g>
              <circle
                cx={CX}
                cy={CY}
                r={40}
                fill={`var(${focusAccentVar})`}
                fillOpacity={0.14}
              />
              {renderNodeGlyph(
                focusNode.kind,
                CX,
                CY,
                26,
                `var(${focusKindMeta.colorVar})`,
                'var(--bg-surface)',
                true,
              )}
              <text
                x={CX}
                y={CY + 4}
                textAnchor="middle"
                fontSize="10.5"
                fontWeight="700"
                fill="#FFFFFF"
              >
                {focusKindMeta.label.slice(0, 2)}
              </text>
              <rect
                x={CX - Math.max(76, focusNode.shortLabel.length * 14 + 20) / 2}
                y={CY + 34}
                width={Math.max(76, focusNode.shortLabel.length * 14 + 20)}
                height={24}
                rx={12}
                fill="var(--bg-surface)"
                stroke={`var(${focusAccentVar})`}
                strokeWidth="1.5"
              />
              <text
                x={CX}
                y={CY + 50}
                textAnchor="middle"
                fontSize="12.5"
                fontWeight="700"
                fill="var(--text-primary)"
                className="font-serif-editorial"
              >
                {focusNode.shortLabel}
              </text>
            </g>
          </svg>

          {/* 图例与操作提示 */}
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-color)] pt-3 text-[11px] text-[var(--text-muted)]">
            <div className="flex flex-wrap items-center gap-3">
              {(['term', 'master', 'classic', 'model'] as StarNodeKind[]).map((kind) => {
                const km = NODE_KIND_META[kind];
                return (
                  <span key={kind} className="inline-flex items-center gap-1.5">
                    <svg width="16" height="16" viewBox="0 0 20 20" aria-hidden="true">
                      {renderNodeGlyph(kind, 10, 10, 6.2, `var(${km.colorVar})`, 'var(--bg-surface)')}
                    </svg>
                    <span>
                      {km.label}（{km.shapeDesc}）
                    </span>
                  </span>
                );
              })}
            </div>
            <span>点击外环任意节点可将其设为新中心</span>
          </div>
        </div>

        {/* 右侧详析与全量关联卡 */}
        <aside className="flex flex-col gap-4 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-5">
          <div className="space-y-2 border-b border-[var(--border-color)] pb-4">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                style={{
                  color: `var(${focusKindMeta.colorVar})`,
                  backgroundColor: `color-mix(in srgb, var(${focusKindMeta.colorVar}) 14%, transparent)`,
                }}
              >
                {focusKindMeta.label}
              </span>
              <span
                className="rounded-full px-2.5 py-0.5 text-[11px] font-medium"
                style={{
                  color: `var(${focusAccentVar})`,
                  backgroundColor: `color-mix(in srgb, var(${focusAccentVar}) 12%, transparent)`,
                }}
              >
                {getTraditionName(focusNode.traditionId)}
              </span>
              <span className="ml-auto text-[11px] text-[var(--text-muted)]">
                共 {allNeighbors.length} 条关联
              </span>
            </div>

            <h3 className="font-serif-editorial text-xl font-bold text-[var(--text-primary)]">
              {focusNode.label}
            </h3>
            <p className="text-[11px] text-[var(--text-muted)]">{focusNode.subtitle}</p>
            <p className="pt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
              {focusNode.description}
            </p>

            <div className="pt-2">
              <Link
                to={focusNode.href}
                className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-white transition hover:opacity-90"
                style={{ backgroundColor: `var(${focusKindMeta.colorVar})` }}
              >
                {focusNode.hrefLabel} <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          {/* 漫游轨迹 */}
          {history.length > 1 && (
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--text-muted)]">
                <Compass className="h-3 w-3" /> 漫游轨迹
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {history.map((k, idx) => {
                  const n = STAR_GRAPH.nodeMap[k];
                  if (!n) return null;
                  return (
                    <button
                      key={`hist-${k}`}
                      type="button"
                      onClick={() => jumpTo(k)}
                      className="rounded-lg border px-2 py-0.5 text-[11px] transition"
                      style={{
                        borderColor: idx === 0 ? 'var(--accent-lotus)' : 'var(--border-color)',
                        color: idx === 0 ? 'var(--accent-lotus)' : 'var(--text-secondary)',
                        backgroundColor: 'var(--bg-subtle)',
                      }}
                    >
                      {n.shortLabel}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* 全量跨模块关联列表 */}
          <div className="max-h-[300px] space-y-3 overflow-y-auto pr-1">
            {(['model', 'classic', 'master', 'term'] as StarNodeKind[]).map((kind) => {
              const items = groupedNeighbors[kind];
              if (items.length === 0) return null;
              const km = NODE_KIND_META[kind];
              return (
                <div key={kind} className="space-y-1.5">
                  <div
                    className="text-[11px] font-semibold"
                    style={{ color: `var(${km.colorVar})` }}
                  >
                    {km.label}（{items.length}）
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {items.map(({ node, relation }) => (
                      <button
                        key={node.key}
                        type="button"
                        title={`${relation} · 点击切换中心焦点`}
                        onClick={() => jumpTo(node.key)}
                        className="rounded-lg border border-[var(--border-color)] bg-[var(--bg-page)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-primary)] transition hover:border-[var(--border-strong)] hover:bg-[var(--bg-subtle)]"
                      >
                        {node.label}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </aside>
      </div>
    </div>
  );
};
