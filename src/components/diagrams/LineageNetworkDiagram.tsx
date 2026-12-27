import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, GitBranch, RotateCcw, Sparkles } from 'lucide-react';
import {
  CONFLUENCE_HUBS,
  LINEAGE_EDGES,
  LINEAGE_ERAS,
  LINEAGE_NODES,
  type LineageEdge,
  type LineageNode,
} from '../../data/lineage';
import { MASTER_MAP } from '../../data/masters';
import { TRADITIONS, TRADITION_MAP } from '../../data/traditions';
import type { TraditionId } from '../../types/cultivation';

type FilterMode = 'all' | 'confluence' | TraditionId;

const LANE_ORDER: TraditionId[] = ['buddhism', 'daoism', 'confucianism', 'yoga'];

const LEFT_PAD = 114;
const RIGHT_PAD = 24;
const TOP_PAD = 74;
const BOTTOM_PAD = 26;
const COL_W = 264;
const ROW_H = 152;
const SVG_W = LEFT_PAD + COL_W * 5 + RIGHT_PAD;
const SVG_H = TOP_PAD + ROW_H * 4 + BOTTOM_PAD;
const NODE_H = 44;

interface PositionedNode extends LineageNode {
  x: number;
  y: number;
  w: number;
  h: number;
  name: string;
}

function truncateText(text: string, maxLen: number): string {
  if (text.length <= maxLen) return text;
  return `${text.slice(0, maxLen - 1)}…`;
}

function getNodeWidth(name: string): number {
  if (name.length >= 7) return 118;
  if (name.length >= 6) return 112;
  return 104;
}

function getCellOffset(slot: number, count: number): { dx: number; dy: number } {
  if (count <= 1) return { dx: 0, dy: 0 };
  if (count === 2) {
    return slot === 0 ? { dx: -56, dy: -28 } : { dx: 56, dy: 28 };
  }
  if (count === 3) {
    if (slot === 0) return { dx: -64, dy: -34 };
    if (slot === 1) return { dx: 64, dy: -34 };
    return { dx: 0, dy: 34 };
  }
  const col = slot % 2;
  const row = Math.floor(slot / 2) % 2;
  return { dx: col === 0 ? -62 : 62, dy: row === 0 ? -34 : 34 };
}

function buildEdgePath(from: PositionedNode, to: PositionedNode, edge: LineageEdge): string {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const dist = Math.hypot(dx, dy) || 1;

  if (edge.kind === 'direct') {
    const startX = dx >= 0 ? from.x + from.w / 2 : from.x - from.w / 2;
    const endX = dx >= 0 ? to.x - to.w / 2 : to.x + to.w / 2;
    const startY = from.y;
    const endY = to.y;
    const ctrlOffset = Math.max(36, Math.abs(endX - startX) * 0.42);
    if (Math.abs(dx) < 30) {
      // 同列上下直承：从侧面轻绕弧线，避免穿过节点正文
      const arcX = from.x + Math.max(from.w, to.w) / 2 + 28;
      return `M ${from.x + from.w / 2} ${from.y} C ${arcX} ${from.y}, ${arcX} ${to.y}, ${to.x + to.w / 2} ${to.y}`;
    }
    const dir = dx >= 0 ? 1 : -1;
    return `M ${startX} ${startY} C ${startX + ctrlOffset * dir} ${startY}, ${endX - ctrlOffset * dir} ${endY}, ${endX} ${endY}`;
  }

  // 跨脉合流或对话：用优美的贝塞尔弧线从上下缘出发，并稍微向外弯曲避免贴合重叠
  const goDown = dy >= 0;
  const startX = from.x;
  const startY = goDown ? from.y + from.h / 2 : from.y - from.h / 2;
  const endX = to.x;
  const endY = goDown ? to.y - to.h / 2 : to.y + to.h / 2;

  const bendSign = edge.kind === 'dialogue' ? -1 : 1;
  const curveBulge = Math.min(82, Math.max(28, dist * 0.14)) * (dx >= 0 ? bendSign : -bendSign);

  const midX = (startX + endX) / 2;
  const c1x = startX + (midX - startX) * 0.4 + curveBulge * 0.45;
  const c1y = startY + (endY - startY) * 0.32;
  const c2x = endX - (endX - midX) * 0.4 + curveBulge * 0.45;
  const c2y = endY - (endY - startY) * 0.32;

  return `M ${startX} ${startY} C ${c1x} ${c1y}, ${c2x} ${c2y}, ${endX} ${endY}`;
}

export const LineageNetworkDiagram: React.FC = () => {
  const [filterMode, setFilterMode] = useState<FilterMode>('all');
  const [selectedMasterId, setSelectedMasterId] = useState<string | null>(null);
  const [selectedEdgeId, setSelectedEdgeId] = useState<string | null>(null);
  const [selectedHubId, setSelectedHubId] = useState<string | null>(null);

  const sortedEras = useMemo(
    () => [...LINEAGE_ERAS].sort((a, b) => a.columnIndex - b.columnIndex),
    [],
  );

  const positionedNodes = useMemo<PositionedNode[]>(() => {
    const groups = new Map<string, LineageNode[]>();
    for (const node of LINEAGE_NODES) {
      const key = `${node.eraIndex}-${node.traditionId}`;
      const list = groups.get(key) ?? [];
      list.push(node);
      groups.set(key, list);
    }

    const result: PositionedNode[] = [];
    for (const [, list] of groups.entries()) {
      const sorted = [...list].sort((a, b) => a.slotInCell - b.slotInCell);
      const count = sorted.length;
      sorted.forEach((node, idx) => {
        const laneIdx = LANE_ORDER.indexOf(node.traditionId);
        const row = laneIdx === -1 ? 0 : laneIdx;
        const cx = LEFT_PAD + node.eraIndex * COL_W + COL_W / 2;
        const cy = TOP_PAD + row * ROW_H + ROW_H / 2;
        const { dx, dy } = getCellOffset(idx, count);
        const master = MASTER_MAP[node.masterId];
        const name = master?.name ?? node.masterId;
        result.push({
          ...node,
          x: cx + dx,
          y: cy + dy,
          w: getNodeWidth(name),
          h: NODE_H,
          name,
        });
      });
    }
    return result;
  }, []);

  const nodeMap = useMemo(() => {
    const map = new Map<string, PositionedNode>();
    positionedNodes.forEach((n) => map.set(n.masterId, n));
    return map;
  }, [positionedNodes]);

  const activeHub = useMemo(
    () => CONFLUENCE_HUBS.find((h) => h.id === selectedHubId) ?? null,
    [selectedHubId],
  );

  const activeEdge = useMemo(
    () => LINEAGE_EDGES.find((e) => e.id === selectedEdgeId) ?? null,
    [selectedEdgeId],
  );

  const activeMasterNode = selectedMasterId ? nodeMap.get(selectedMasterId) ?? null : null;
  const activeMaster = selectedMasterId ? MASTER_MAP[selectedMasterId] ?? null : null;

  const { upstreamEdges, downstreamEdges } = useMemo(() => {
    if (!selectedMasterId) return { upstreamEdges: [], downstreamEdges: [] };
    return {
      upstreamEdges: LINEAGE_EDGES.filter((e) => e.toMasterId === selectedMasterId),
      downstreamEdges: LINEAGE_EDGES.filter((e) => e.fromMasterId === selectedMasterId),
    };
  }, [selectedMasterId]);

  // 计算高亮节点与连线集合
  const highlightState = useMemo(() => {
    const hasSelection = Boolean(selectedMasterId || selectedEdgeId || activeHub);
    const activeNodes = new Set<string>();
    const activeEdges = new Set<string>();

    if (activeHub) {
      activeHub.masterIds.forEach((id) => activeNodes.add(id));
      LINEAGE_EDGES.forEach((e) => {
        if (activeNodes.has(e.fromMasterId) && activeNodes.has(e.toMasterId)) {
          activeEdges.add(e.id);
        }
      });
    } else if (selectedEdgeId && activeEdge) {
      activeEdges.add(activeEdge.id);
      activeNodes.add(activeEdge.fromMasterId);
      activeNodes.add(activeEdge.toMasterId);
    } else if (selectedMasterId) {
      activeNodes.add(selectedMasterId);
      LINEAGE_EDGES.forEach((e) => {
        if (e.fromMasterId === selectedMasterId || e.toMasterId === selectedMasterId) {
          activeEdges.add(e.id);
          activeNodes.add(e.fromMasterId);
          activeNodes.add(e.toMasterId);
        }
      });
    }

    return { hasSelection, activeNodes, activeEdges };
  }, [activeEdge, activeHub, selectedEdgeId, selectedMasterId]);

  const isEdgeVisibleByFilter = (edge: LineageEdge): boolean => {
    if (filterMode === 'all') return true;
    if (filterMode === 'confluence') return edge.kind !== 'direct';
    const fromNode = nodeMap.get(edge.fromMasterId);
    const toNode = nodeMap.get(edge.toMasterId);
    return fromNode?.traditionId === filterMode || toNode?.traditionId === filterMode;
  };

  const getEdgeOpacity = (edge: LineageEdge): number => {
    const passesFilter = isEdgeVisibleByFilter(edge);
    if (!passesFilter) return 0.08;
    if (!highlightState.hasSelection) {
      if (filterMode === 'confluence') return edge.kind !== 'direct' ? 0.92 : 0.1;
      return edge.kind === 'direct' ? 0.62 : 0.78;
    }
    return highlightState.activeEdges.has(edge.id) ? 0.98 : 0.1;
  };

  const getNodeOpacity = (node: PositionedNode): number => {
    if (highlightState.hasSelection) {
      return highlightState.activeNodes.has(node.masterId) ? 1 : 0.22;
    }
    if (filterMode === 'all') return 1;
    if (filterMode === 'confluence') {
      const hasCrossEdge = LINEAGE_EDGES.some(
        (e) =>
          e.kind !== 'direct' &&
          (e.fromMasterId === node.masterId || e.toMasterId === node.masterId),
      );
      return hasCrossEdge ? 1 : 0.26;
    }
    return node.traditionId === filterMode ? 1 : 0.24;
  };

  const getEdgeStroke = (edge: LineageEdge): string => {
    if (edge.kind === 'synthesis') return 'var(--accent-indigo)';
    if (edge.kind === 'dialogue') return 'var(--accent-amber)';
    const fromTrad = nodeMap.get(edge.fromMasterId)?.traditionId;
    return fromTrad ? `var(${TRADITION_MAP[fromTrad].accentVar})` : 'var(--border-strong)';
  };

  const getMarkerId = (edge: LineageEdge): string => {
    if (edge.kind === 'synthesis') return 'url(#arrow-synthesis)';
    if (edge.kind === 'dialogue') return 'url(#arrow-dialogue)';
    const fromTrad = nodeMap.get(edge.fromMasterId)?.traditionId ?? 'buddhism';
    return `url(#arrow-${fromTrad})`;
  };

  const resetSelection = () => {
    setSelectedMasterId(null);
    setSelectedEdgeId(null);
    setSelectedHubId(null);
  };

  const handleSelectNode = (masterId: string) => {
    setSelectedHubId(null);
    setSelectedEdgeId(null);
    setSelectedMasterId((prev) => (prev === masterId ? null : masterId));
  };

  const handleSelectEdge = (edgeId: string) => {
    setSelectedHubId(null);
    setSelectedMasterId(null);
    setSelectedEdgeId((prev) => (prev === edgeId ? null : edgeId));
  };

  const handleSelectHub = (hubId: string) => {
    setSelectedMasterId(null);
    setSelectedEdgeId(null);
    setFilterMode('all');
    setSelectedHubId((prev) => (prev === hubId ? null : hubId));
  };

  return (
    <div className="space-y-6">
      {/* 顶部筛选与图例 */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setFilterMode('all')}
            className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
              filterMode === 'all'
                ? 'border-[var(--text-primary)] bg-[var(--text-primary)] text-[var(--bg-surface)]'
                : 'border-[var(--border-color)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
            }`}
          >
            全部脉络
          </button>
          {TRADITIONS.map((t) => {
            const active = filterMode === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setFilterMode(t.id)}
                className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition"
                style={{
                  borderColor: active ? `var(${t.accentVar})` : 'var(--border-color)',
                  backgroundColor: active
                    ? `color-mix(in srgb, var(${t.accentVar}) 14%, var(--bg-surface))`
                    : 'var(--bg-surface)',
                  color: active ? `var(${t.accentVar})` : 'var(--text-secondary)',
                }}
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: `var(${t.accentVar})` }}
                />
                {t.shortName}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setFilterMode('confluence')}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition ${
              filterMode === 'confluence'
                ? 'border-[var(--accent-indigo)] bg-[color-mix(in_srgb,var(--accent-indigo)_14%,var(--bg-surface))] text-[var(--accent-indigo)]'
                : 'border-[var(--border-color)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
            }`}
          >
            <GitBranch className="h-3.5 w-3.5" /> 仅看跨脉合流
          </button>
          {(selectedMasterId || selectedEdgeId || selectedHubId) && (
            <button
              type="button"
              onClick={resetSelection}
              className="inline-flex items-center gap-1 rounded-full border border-[var(--border-color)] bg-[var(--bg-subtle)] px-2.5 py-1.5 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              <RotateCcw className="h-3 w-3" /> 清除高亮
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3 text-[11px] text-[var(--text-muted)]">
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-0.5 w-5 bg-[var(--text-secondary)]" /> 脉内直承
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-0 w-5 border-t-2 border-dashed border-[var(--accent-indigo)]" /> 跨脉合流
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-0 w-5 border-t-2 border-dotted border-[var(--accent-amber)]" /> 跨脉对话
          </span>
        </div>
      </div>

      {/* SVG 网络画布（小屏支持横向滚动，零裁切零重叠） */}
      <div className="subtle-surface overflow-x-auto rounded-2xl p-3 sm:p-4">
        <div className="min-w-[960px]">
          <svg
            viewBox={`0 0 ${SVG_W} ${SVG_H}`}
            className="h-auto w-full select-none"
            role="img"
            aria-label="四脉演进与跨脉合流交互网络图"
          >
            <defs>
              {LANE_ORDER.map((tid) => (
                <marker
                  key={tid}
                  id={`arrow-${tid}`}
                  viewBox="0 0 10 10"
                  refX="8.5"
                  refY="5"
                  markerWidth="5.5"
                  markerHeight="5.5"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill={`var(${TRADITION_MAP[tid].accentVar})`} />
                </marker>
              ))}
              <marker
                id="arrow-synthesis"
                viewBox="0 0 10 10"
                refX="8.5"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="var(--accent-indigo)" />
              </marker>
              <marker
                id="arrow-dialogue"
                viewBox="0 0 10 10"
                refX="8.5"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="var(--accent-amber)" />
              </marker>
            </defs>

            {/* 时代列背景与表头 */}
            {sortedEras.map((era) => {
              const x = LEFT_PAD + era.columnIndex * COL_W;
              return (
                <g key={era.id}>
                  <rect
                    x={x}
                    y={TOP_PAD}
                    width={COL_W}
                    height={ROW_H * 4}
                    fill={
                      era.columnIndex % 2 === 0
                        ? 'color-mix(in srgb, var(--bg-surface) 60%, transparent)'
                        : 'transparent'
                    }
                  />
                  <line
                    x1={x}
                    y1={16}
                    x2={x}
                    y2={SVG_H - BOTTOM_PAD}
                    stroke="var(--border-color)"
                    strokeWidth="1"
                    strokeDasharray="4 4"
                    opacity="0.7"
                  />
                  <text
                    x={x + COL_W / 2}
                    y={34}
                    textAnchor="middle"
                    fill="var(--text-primary)"
                    fontSize="13.5"
                    fontWeight="700"
                    className="font-serif-editorial"
                  >
                    {era.label}
                  </text>
                  <text
                    x={x + COL_W / 2}
                    y={54}
                    textAnchor="middle"
                    fill="var(--text-muted)"
                    fontSize="11"
                  >
                    {era.span}
                  </text>
                </g>
              );
            })}
            {/* 右边界线 */}
            <line
              x1={LEFT_PAD + COL_W * 5}
              y1={16}
              x2={LEFT_PAD + COL_W * 5}
              y2={SVG_H - BOTTOM_PAD}
              stroke="var(--border-color)"
              strokeWidth="1"
              opacity="0.7"
            />

            {/* 四条泳道底色与左侧标题 */}
            {LANE_ORDER.map((tid, rowIdx) => {
              const trad = TRADITION_MAP[tid];
              const y = TOP_PAD + rowIdx * ROW_H;
              return (
                <g key={tid}>
                  <rect
                    x={12}
                    y={y + 6}
                    width={SVG_W - 24}
                    height={ROW_H - 12}
                    rx="14"
                    fill={`color-mix(in srgb, var(${trad.accentVar}) 5%, transparent)`}
                    stroke="var(--border-color)"
                    strokeWidth="1"
                  />
                  <rect
                    x={12}
                    y={y + 22}
                    width="5"
                    height={ROW_H - 44}
                    rx="3"
                    fill={`var(${trad.accentVar})`}
                  />
                  <text
                    x={62}
                    y={y + ROW_H / 2 - 4}
                    textAnchor="middle"
                    fill={`var(${trad.accentVar})`}
                    fontSize="15"
                    fontWeight="700"
                    className="font-serif-editorial"
                  >
                    {trad.shortName}
                  </text>
                  <text
                    x={62}
                    y={y + ROW_H / 2 + 16}
                    textAnchor="middle"
                    fill="var(--text-muted)"
                    fontSize="10"
                  >
                    {tid === 'buddhism'
                      ? '观心·唯识'
                      : tid === 'daoism'
                        ? '导引·内丹'
                        : tid === 'confucianism'
                          ? '心学·工夫'
                          : '八支·脉轮'}
                  </text>
                </g>
              );
            })}

            {/* 底层连线 */}
            <g>
              {LINEAGE_EDGES.map((edge) => {
                const from = nodeMap.get(edge.fromMasterId);
                const to = nodeMap.get(edge.toMasterId);
                if (!from || !to) return null;
                const d = buildEdgePath(from, to, edge);
                const opacity = getEdgeOpacity(edge);
                const isSelected = selectedEdgeId === edge.id;
                const stroke = getEdgeStroke(edge);
                const strokeDasharray =
                  edge.kind === 'synthesis'
                    ? '7 5'
                    : edge.kind === 'dialogue'
                      ? '2.5 5'
                      : undefined;
                const isActive = highlightState.hasSelection && highlightState.activeEdges.has(edge.id);

                return (
                  <g
                    key={edge.id}
                    style={{ opacity, transition: 'opacity 220ms ease' }}
                    className="cursor-pointer"
                    onClick={() => handleSelectEdge(edge.id)}
                  >
                    {/* 透明加粗点击热区 */}
                    <path d={d} fill="none" stroke="transparent" strokeWidth="14" />
                    <path
                      d={d}
                      fill="none"
                      stroke={stroke}
                      strokeWidth={isSelected || isActive ? 2.8 : edge.kind === 'direct' ? 1.8 : 2}
                      strokeDasharray={strokeDasharray}
                      strokeLinecap="round"
                      markerEnd={getMarkerId(edge)}
                    />
                  </g>
                );
              })}
            </g>

            {/* 宗师节点 */}
            <g>
              {positionedNodes.map((node) => {
                const trad = TRADITION_MAP[node.traditionId];
                const opacity = getNodeOpacity(node);
                const isSelected = selectedMasterId === node.masterId;
                const isInHub = Boolean(activeHub?.masterIds.includes(node.masterId));
                const accent = `var(${trad.accentVar})`;
                const rx = node.x - node.w / 2;
                const ry = node.y - node.h / 2;

                return (
                  <g
                    key={node.masterId}
                    className="cursor-pointer"
                    style={{ opacity, transition: 'opacity 220ms ease' }}
                    onClick={() => handleSelectNode(node.masterId)}
                  >
                    {(isSelected || isInHub) && (
                      <rect
                        x={rx - 4}
                        y={ry - 4}
                        width={node.w + 8}
                        height={node.h + 8}
                        rx="14"
                        fill={`color-mix(in srgb, ${accent} 20%, transparent)`}
                        stroke={accent}
                        strokeWidth="1.5"
                        strokeOpacity="0.6"
                      />
                    )}
                    <rect
                      x={rx}
                      y={ry}
                      width={node.w}
                      height={node.h}
                      rx="10"
                      fill={
                        isSelected
                          ? `color-mix(in srgb, ${accent} 14%, var(--bg-surface))`
                          : 'var(--bg-surface)'
                      }
                      stroke={isSelected || isInHub ? accent : 'var(--border-strong)'}
                      strokeWidth={isSelected || isInHub ? 2 : 1.25}
                    />
                    {/* 顶部色标条 */}
                    <rect
                      x={rx + 12}
                      y={ry}
                      width={node.w - 24}
                      height="3"
                      rx="1.5"
                      fill={accent}
                    />
                    <text
                      x={node.x}
                      y={node.y - 2}
                      textAnchor="middle"
                      fill="var(--text-primary)"
                      fontSize="12"
                      fontWeight="700"
                      className="font-serif-editorial"
                    >
                      {node.name}
                    </text>
                    <text
                      x={node.x}
                      y={node.y + 13}
                      textAnchor="middle"
                      fill="var(--text-muted)"
                      fontSize="9.5"
                    >
                      {truncateText(node.shortRole, 9)}
                    </text>
                  </g>
                );
              })}
            </g>
          </svg>
        </div>
      </div>

      {/* 选中详情卡（宗师 / 连线 / 枢纽 / 默认指引） */}
      <div className="card-editorial rounded-2xl p-5 sm:p-6">
        {activeMaster && activeMasterNode ? (
          <div className="space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className="shrink-0 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                    style={{
                      backgroundColor: `color-mix(in srgb, var(${TRADITION_MAP[activeMaster.traditionId].accentVar}) 14%, transparent)`,
                      color: `var(${TRADITION_MAP[activeMaster.traditionId].accentVar})`,
                    }}
                  >
                    {TRADITION_MAP[activeMaster.traditionId].shortName} · {activeMaster.period}
                  </span>
                  <span className="text-xs text-[var(--text-muted)]">{activeMasterNode.shortRole}</span>
                </div>
                <h3 className="font-serif-editorial text-xl font-bold text-[var(--text-primary)]">
                  {activeMaster.name} · {activeMaster.title}
                </h3>
                <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                  {activeMaster.oneLineInsight}
                </p>
              </div>
              <Link
                to={`/master/${activeMaster.id}`}
                className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-4 py-2 text-xs font-semibold text-white transition hover:opacity-92"
                style={{
                  backgroundColor: `var(${TRADITION_MAP[activeMaster.traditionId].accentVar})`,
                }}
              >
                进入宗师精讲 <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="subtle-surface space-y-2 rounded-xl p-3.5">
                <div className="text-[11px] font-semibold text-[var(--text-muted)]">
                  上游渊源（{upstreamEdges.length}）
                </div>
                {upstreamEdges.length === 0 ? (
                  <p className="text-xs text-[var(--text-muted)]">本脉源头宗师之一，开启后续法脉。</p>
                ) : (
                  <div className="space-y-2">
                    {upstreamEdges.map((edge) => {
                      const fromM = MASTER_MAP[edge.fromMasterId];
                      return (
                        <button
                          key={edge.id}
                          type="button"
                          onClick={() => handleSelectNode(edge.fromMasterId)}
                          className="block w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] p-2.5 text-left transition hover:border-[var(--border-strong)]"
                        >
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <span className="font-semibold text-[var(--text-primary)]">
                              ← {fromM?.name ?? edge.fromMasterId}
                            </span>
                            <span className="shrink-0 whitespace-nowrap text-[10px] text-[var(--accent-indigo)]">
                              {edge.kind === 'direct'
                                ? '脉内直承'
                                : edge.kind === 'synthesis'
                                  ? '跨脉合流'
                                  : '跨脉对话'} · {edge.label}
                            </span>
                          </div>
                          <p className="mt-1 text-[11px] leading-relaxed text-[var(--text-muted)]">
                            {edge.explanation}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="subtle-surface space-y-2 rounded-xl p-3.5">
                <div className="text-[11px] font-semibold text-[var(--text-muted)]">
                  下游流衍与跨脉影响（{downstreamEdges.length}）
                </div>
                {downstreamEdges.length === 0 ? (
                  <p className="text-xs text-[var(--text-muted)]">近现代集大成节点，其影响延续至当代身心科学。</p>
                ) : (
                  <div className="space-y-2">
                    {downstreamEdges.map((edge) => {
                      const toM = MASTER_MAP[edge.toMasterId];
                      return (
                        <button
                          key={edge.id}
                          type="button"
                          onClick={() => handleSelectNode(edge.toMasterId)}
                          className="block w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] p-2.5 text-left transition hover:border-[var(--border-strong)]"
                        >
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <span className="font-semibold text-[var(--text-primary)]">
                              → {toM?.name ?? edge.toMasterId}
                            </span>
                            <span className="shrink-0 whitespace-nowrap text-[10px] text-[var(--accent-indigo)]">
                              {edge.kind === 'direct'
                                ? '脉内直承'
                                : edge.kind === 'synthesis'
                                  ? '跨脉合流'
                                  : '跨脉对话'} · {edge.label}
                            </span>
                          </div>
                          <p className="mt-1 text-[11px] leading-relaxed text-[var(--text-muted)]">
                            {edge.explanation}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : activeEdge ? (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="shrink-0 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11px] font-semibold text-white"
                style={{
                  backgroundColor:
                    activeEdge.kind === 'synthesis'
                      ? 'var(--accent-indigo)'
                      : activeEdge.kind === 'dialogue'
                        ? 'var(--accent-amber)'
                        : 'var(--accent-jade)',
                }}
              >
                {activeEdge.kind === 'direct'
                  ? '脉内直承'
                  : activeEdge.kind === 'synthesis'
                    ? '跨脉合流'
                    : '跨脉对话'}
              </span>
              <span className="font-serif-editorial text-base font-bold text-[var(--text-primary)]">
                {MASTER_MAP[activeEdge.fromMasterId]?.name ?? activeEdge.fromMasterId} →{' '}
                {MASTER_MAP[activeEdge.toMasterId]?.name ?? activeEdge.toMasterId}
              </span>
              <span className="text-xs font-medium text-[var(--text-muted)]">「{activeEdge.label}」</span>
            </div>
            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
              {activeEdge.explanation}
            </p>
            <div className="flex flex-wrap gap-2">
              <Link
                to={`/master/${activeEdge.fromMasterId}`}
                className="inline-flex items-center gap-1 rounded-xl border border-[var(--border-color)] bg-[var(--bg-subtle)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--border-strong)]"
              >
                查看{MASTER_MAP[activeEdge.fromMasterId]?.name} <ArrowRight className="h-3 w-3" />
              </Link>
              <Link
                to={`/master/${activeEdge.toMasterId}`}
                className="inline-flex items-center gap-1 rounded-xl border border-[var(--border-color)] bg-[var(--bg-subtle)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--border-strong)]"
              >
                查看{MASTER_MAP[activeEdge.toMasterId]?.name} <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </div>
        ) : activeHub ? (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-[color-mix(in_srgb,var(--accent-indigo)_14%,transparent)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--accent-indigo)]">
                <Sparkles className="h-3 w-3" /> 历史合流枢纽 · {activeHub.period}
              </span>
              <h3 className="font-serif-editorial text-lg font-bold text-[var(--text-primary)]">
                {activeHub.title}
              </h3>
            </div>
            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">{activeHub.summary}</p>
            <div className="subtle-surface rounded-xl p-3 text-xs leading-relaxed text-[var(--text-secondary)]">
              <strong className="text-[var(--accent-indigo)]">现代生命科学视角：</strong>
              {activeHub.lifeScienceLink}
            </div>
            <div className="flex flex-wrap gap-2">
              {activeHub.masterIds.map((mid) => {
                const m = MASTER_MAP[mid];
                if (!m) return null;
                return (
                  <Link
                    key={mid}
                    to={`/master/${mid}`}
                    className="inline-flex items-center gap-1 rounded-full border border-[var(--border-color)] bg-[var(--bg-surface)] px-3 py-1 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-jade)]"
                  >
                    {m.name}
                    <ArrowRight className="h-3 w-3 text-[var(--text-muted)]" />
                  </Link>
                );
              })}
            </div>
          </div>
        ) : (
          <p className="text-xs text-[var(--text-muted)]">
            点击图中任意宗师节点查看其师承渊源、跨脉影响并直达精讲；点击任意连线可阅读该传承或合流思想的内涵；或点击下方「五大历史跨脉合流枢纽」卡片一键高亮对应宗师群。
          </p>
        )}
      </div>

      {/* 五大历史跨脉合流枢纽 */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-[var(--accent-indigo)]" />
          <h3 className="font-serif-editorial text-lg font-bold text-[var(--text-primary)]">
            五大历史跨脉合流枢纽
          </h3>
        </div>
        <div className="grid items-start gap-4 md:grid-cols-2 lg:grid-cols-3">
          {CONFLUENCE_HUBS.map((hub) => {
            const active = selectedHubId === hub.id;
            return (
              <button
                key={hub.id}
                type="button"
                onClick={() => handleSelectHub(hub.id)}
                className="card-editorial flex w-full flex-col space-y-2.5 rounded-2xl p-4 text-left transition hover:border-[var(--border-strong)]"
                style={{
                  borderColor: active ? 'var(--accent-indigo)' : 'var(--border-color)',
                  backgroundColor: active
                    ? 'color-mix(in srgb, var(--accent-indigo) 9%, var(--bg-surface))'
                    : 'var(--bg-surface)',
                }}
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="font-serif-editorial text-sm font-bold text-[var(--text-primary)]">
                    {hub.title}
                  </span>
                  <span className="shrink-0 whitespace-nowrap rounded-full bg-[var(--bg-subtle)] px-2 py-0.5 text-[10px] font-medium text-[var(--text-muted)]">
                    {hub.period}
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {hub.traditions.map((tid) => {
                    const tr = TRADITION_MAP[tid];
                    if (!tr) return null;
                    return (
                      <span
                        key={tid}
                        className="shrink-0 whitespace-nowrap rounded-full px-2 py-0.5 text-[10px] font-semibold"
                        style={{
                          backgroundColor: `color-mix(in srgb, var(${tr.accentVar}) 14%, transparent)`,
                          color: `var(${tr.accentVar})`,
                        }}
                      >
                        {tr.shortName}
                      </span>
                    );
                  })}
                </div>
                <p className="line-clamp-3 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {hub.summary}
                </p>
                <div className="pt-0.5 text-[11px] font-semibold text-[var(--accent-indigo)]">
                  {active ? '已高亮对应宗师与脉络（再次点击取消）' : '点击在图中高亮此合流 →'}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
