import React, { useMemo, useState } from 'react';
import { Eye, Layers, Sparkles } from 'lucide-react';
import { AESTHETIC_PIECES, type AestheticPiece } from '../../data/resonanceArt';

const AestheticCanvas: React.FC<{
  sceneKey: AestheticPiece['svgSceneKey'];
  highlightKey: string;
}> = ({ sceneKey, highlightKey }) => {
  const isActive = (key: string) => highlightKey === key;
  const dimOpacity = (key: string) => (isActive(key) ? 1 : 0.36);

  if (sceneKey === 'landscape-void') {
    return (
      <svg
        viewBox="0 0 440 340"
        className="mx-auto block h-auto w-full rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)]"
        role="img"
        aria-label="寒江留白山水美学解码画布"
      >
        <defs>
          <linearGradient id="mistGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--accent-indigo)" stopOpacity="0.2" />
            <stop offset="100%" stopColor="var(--bg-surface)" stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {/* sky：无墨之境（留白） */}
        <g style={{ opacity: dimOpacity('sky'), transition: 'opacity 300ms ease' }}>
          <rect
            x="28"
            y="24"
            width="384"
            height="146"
            rx="16"
            fill="var(--bg-page)"
            stroke={isActive('sky') ? 'var(--accent-jade)' : 'var(--border-color)'}
            strokeWidth={isActive('sky') ? 1.8 : 0.8}
            strokeDasharray={isActive('sky') ? '6 4' : undefined}
          />
          <path
            d="M72 96 Q142 82 210 98 Q286 112 368 88"
            fill="none"
            stroke="var(--text-muted)"
            strokeWidth="1"
            opacity="0.55"
          />
          <text
            x="220"
            y="68"
            textAnchor="middle"
            fontSize="12"
            fill={isActive('sky') ? 'var(--accent-jade)' : 'var(--text-muted)'}
            fontWeight={isActive('sky') ? '600' : '400'}
          >
            虚 · 大面积留白气韵流动处
          </text>
        </g>

        {/* mountain：淡墨远山（意象） */}
        <g style={{ opacity: dimOpacity('mountain'), transition: 'opacity 300ms ease' }}>
          <path
            d="M24 218 Q95 112 176 172 Q242 104 318 156 Q372 126 418 182 L418 228 L24 228 Z"
            fill="url(#mistGrad)"
            stroke={isActive('mountain') ? 'var(--accent-indigo)' : 'var(--text-muted)'}
            strokeWidth={isActive('mountain') ? 2 : 1}
          />
          <path
            d="M192 152 Q248 102 308 144"
            fill="none"
            stroke={isActive('mountain') ? 'var(--accent-indigo)' : 'var(--text-secondary)'}
            strokeWidth="1.5"
            opacity="0.75"
          />
          {isActive('mountain') && (
            <g stroke="var(--accent-jade)" strokeWidth="1.2" strokeDasharray="5 4">
              <line x1="176" y1="172" x2="252" y2="120" />
              <circle cx="252" cy="120" r="3.5" fill="var(--accent-jade)" />
            </g>
          )}
        </g>

        {/* 烟波江水 */}
        <line x1="28" y1="240" x2="412" y2="240" stroke="var(--border-color)" strokeWidth="1" />
        <line x1="64" y1="278" x2="188" y2="278" stroke="var(--border-color)" strokeWidth="1" strokeDasharray="6 6" />
        <line x1="252" y1="292" x2="378" y2="292" stroke="var(--border-color)" strokeWidth="1" strokeDasharray="8 6" />

        {/* boat：孤舟锚点（定处） */}
        <g style={{ opacity: dimOpacity('boat'), transition: 'opacity 300ms ease' }}>
          {isActive('boat') && (
            <circle
              cx="236"
              cy="258"
              r="42"
              fill="var(--accent-amber)"
              fillOpacity="0.1"
              stroke="var(--accent-amber)"
              strokeWidth="1.5"
              strokeDasharray="5 4"
            />
          )}
          {/* 轻舟 */}
          <path
            d="M198 264 Q236 278 274 264 L264 256 L208 256 Z"
            fill="var(--text-primary)"
          />
          {/* 蓑笠渔翁 */}
          <path d="M226 244 L236 236 L246 244 Z" fill="var(--accent-amber)" />
          <line x1="236" y1="244" x2="236" y2="256" stroke="var(--text-primary)" strokeWidth="3.2" strokeLinecap="round" />
          {/* 钓竿 */}
          <path d="M240 248 Q266 236 286 242" fill="none" stroke="var(--text-secondary)" strokeWidth="1.4" />
          <line x1="286" y1="242" x2="286" y2="272" stroke="var(--text-muted)" strokeWidth="0.9" strokeDasharray="2 2" />
          {/* 水波倒影 */}
          <path
            d="M210 278 Q236 282 262 278"
            fill="none"
            stroke="var(--accent-indigo)"
            strokeWidth="1.2"
            opacity="0.7"
          />
        </g>

        <text x="220" y="324" textAnchor="middle" fontSize="11" fill="var(--text-muted)">
          无墨之境承托万象 · 孤舟一点定心神
        </text>
      </svg>
    );
  }

  if (sceneKey === 'karesansui') {
    return (
      <svg
        viewBox="0 0 440 340"
        className="mx-auto block h-auto w-full rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)]"
        role="img"
        aria-label="一沙一界枯山水美学解码画布"
      >
        {/* border：庭框界限（止处） */}
        <g style={{ opacity: dimOpacity('border'), transition: 'opacity 300ms ease' }}>
          <rect
            x="24"
            y="24"
            width="392"
            height="292"
            rx="12"
            fill="var(--bg-page)"
            stroke={isActive('border') ? 'var(--accent-cinnabar)' : 'var(--border-strong)'}
            strokeWidth={isActive('border') ? 4.5 : 2}
          />
          {isActive('border') && (
            <rect
              x="34"
              y="34"
              width="372"
              height="272"
              rx="8"
              fill="none"
              stroke="var(--accent-cinnabar)"
              strokeWidth="1.2"
              strokeDasharray="6 4"
            />
          )}
        </g>

        {/* ripples：砂纹涟漪（念流） */}
        <g style={{ opacity: dimOpacity('ripples'), transition: 'opacity 300ms ease' }}>
          {[62, 86, 110, 134, 158, 182, 206, 230, 254, 278].map((y) => (
            <line
              key={y}
              x1="44"
              y1={y}
              x2="396"
              y2={y}
              stroke={isActive('ripples') ? 'var(--accent-jade)' : 'var(--border-strong)'}
              strokeWidth={isActive('ripples') ? 1.8 : 1.05}
              opacity={isActive('ripples') ? 0.85 : 0.65}
            />
          ))}
          {[42, 58, 74].map((r) => (
            <ellipse
              key={r}
              cx="154"
              cy="176"
              rx={r * 1.18}
              ry={r * 0.72}
              fill="none"
              stroke={isActive('ripples') ? 'var(--accent-indigo)' : 'var(--text-muted)'}
              strokeWidth={isActive('ripples') ? 1.9 : 1}
              strokeDasharray={isActive('ripples') ? '6 3' : undefined}
            />
          ))}
          {[32, 46].map((r) => (
            <ellipse
              key={`r-${r}`}
              cx="316"
              cy="144"
              rx={r * 1.1}
              ry={r * 0.7}
              fill="none"
              stroke={isActive('ripples') ? 'var(--accent-indigo)' : 'var(--text-muted)'}
              strokeWidth={isActive('ripples') ? 1.8 : 1}
            />
          ))}
        </g>

        {/* stones：沉石磐坐（定锚） */}
        <g style={{ opacity: dimOpacity('stones'), transition: 'opacity 300ms ease' }}>
          <ellipse cx="154" cy="182" rx="34" ry="18" fill="var(--accent-jade)" opacity="0.32" />
          <path
            d="M128 186 Q138 144 158 148 Q174 152 178 184 Z"
            fill="var(--text-secondary)"
            stroke={isActive('stones') ? 'var(--accent-jade)' : 'transparent'}
            strokeWidth="2.5"
          />
          <path
            d="M168 188 Q178 166 192 172 Q200 176 198 188 Z"
            fill="var(--text-muted)"
            stroke={isActive('stones') ? 'var(--accent-jade)' : 'transparent'}
            strokeWidth="2"
          />

          <ellipse cx="316" cy="148" rx="26" ry="14" fill="var(--accent-jade)" opacity="0.28" />
          <path
            d="M298 152 Q308 122 326 126 Q336 132 334 152 Z"
            fill="var(--text-secondary)"
            stroke={isActive('stones') ? 'var(--accent-jade)' : 'transparent'}
            strokeWidth="2.5"
          />
          {isActive('stones') && (
            <line
              x1="154"
              y1="166"
              x2="316"
              y2="138"
              stroke="var(--accent-jade)"
              strokeWidth="1.5"
              strokeDasharray="4 4"
            />
          )}
        </g>

        <text x="220" y="302" textAnchor="middle" fontSize="11" fill="var(--text-muted)">
          无水而见涛声 · 念波绕石而归静
        </text>
      </svg>
    );
  }

  if (sceneKey === 'mandala') {
    return (
      <svg
        viewBox="0 0 440 340"
        className="mx-auto block h-auto w-full rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)]"
        role="img"
        aria-label="莲华轮坛曼荼罗美学解码画布"
      >
        <g transform="translate(220, 164)">
          {/* petals：外圈莲瓣（万象） */}
          <g style={{ opacity: dimOpacity('petals'), transition: 'opacity 300ms ease' }}>
            <circle
              r="126"
              fill="var(--bg-page)"
              stroke={isActive('petals') ? 'var(--accent-lotus)' : 'var(--border-strong)'}
              strokeWidth={isActive('petals') ? 2.5 : 1.4}
            />
            <circle r="110" fill="none" stroke="var(--accent-lotus)" strokeWidth="1.2" strokeDasharray="5 4" />
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
              <ellipse
                key={deg}
                cx="0"
                cy="-96"
                rx="14"
                ry="22"
                fill="var(--accent-lotus)"
                fillOpacity={isActive('petals') ? 0.28 : 0.12}
                stroke="var(--accent-lotus)"
                strokeWidth="1.1"
                transform={`rotate(${deg})`}
              />
            ))}
          </g>

          {/* rings：中层星环（调和） */}
          <g style={{ opacity: dimOpacity('rings'), transition: 'opacity 300ms ease' }}>
            <rect
              x="-68"
              y="-68"
              width="136"
              height="136"
              fill="var(--bg-surface)"
              stroke={isActive('rings') ? 'var(--accent-amber)' : 'var(--text-secondary)'}
              strokeWidth={isActive('rings') ? 2.5 : 1.4}
            />
            <rect
              x="-54"
              y="-54"
              width="108"
              height="108"
              fill="none"
              stroke="var(--accent-amber)"
              strokeWidth="1"
              strokeDasharray="4 3"
              transform="rotate(45)"
            />
            <rect x="-14" y="-76" width="28" height="14" fill="var(--bg-subtle)" stroke="var(--accent-amber)" strokeWidth="1.4" />
            <rect x="-14" y="62" width="28" height="14" fill="var(--bg-subtle)" stroke="var(--accent-amber)" strokeWidth="1.4" />
            <rect x="-76" y="-14" width="14" height="28" fill="var(--bg-subtle)" stroke="var(--accent-amber)" strokeWidth="1.4" />
            <rect x="62" y="-14" width="14" height="28" fill="var(--bg-subtle)" stroke="var(--accent-amber)" strokeWidth="1.4" />
          </g>

          {/* center：中心明点（觉源） */}
          <g style={{ opacity: dimOpacity('center'), transition: 'opacity 300ms ease' }}>
            <line
              x1="-126"
              y1="0"
              x2="126"
              y2="0"
              stroke={isActive('center') ? 'var(--accent-jade)' : 'var(--border-color)'}
              strokeWidth="1.2"
              strokeDasharray="4 4"
            />
            <line
              x1="0"
              y1="-126"
              x2="0"
              y2="126"
              stroke={isActive('center') ? 'var(--accent-jade)' : 'var(--border-color)'}
              strokeWidth="1.2"
              strokeDasharray="4 4"
            />
            <circle
              r="30"
              fill="var(--accent-jade)"
              fillOpacity={isActive('center') ? 0.24 : 0.12}
              stroke="var(--accent-jade)"
              strokeWidth={isActive('center') ? 2.4 : 1.2}
            />
            <circle r="8.5" fill="var(--accent-cinnabar)" />
          </g>
        </g>

        <text x="220" y="320" textAnchor="middle" fontSize="11" fill="var(--text-muted)">
          外圆法天 · 内方安身 · 归于一念明点
        </text>
      </svg>
    );
  }

  // zen-poem: 月印澄波（enso / verse / seal）
  return (
    <svg
      viewBox="0 0 440 340"
      className="mx-auto block h-auto w-full rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)]"
      role="img"
      aria-label="月印澄波禅诗书卷美学解码画布"
    >
      {/* 竖幅立轴纸面 */}
      <rect x="92" y="20" width="256" height="296" rx="6" fill="var(--bg-page)" stroke="var(--border-strong)" strokeWidth="1.4" />
      <rect x="82" y="14" width="276" height="10" rx="4" fill="var(--border-strong)" />
      <rect x="82" y="312" width="276" height="10" rx="4" fill="var(--border-strong)" />

      {/* enso：一笔圆相（当下） */}
      <g style={{ opacity: dimOpacity('enso'), transition: 'opacity 300ms ease' }}>
        <path
          d="M206 72 A48 48 0 1 1 154 88"
          fill="none"
          stroke={isActive('enso') ? 'var(--accent-jade)' : 'var(--text-primary)'}
          strokeWidth={isActive('enso') ? 9 : 7}
          strokeLinecap="round"
          opacity={isActive('enso') ? 0.92 : 0.72}
        />
        <path
          d="M202 74 A45 45 0 1 1 156 89"
          fill="none"
          stroke="var(--bg-page)"
          strokeWidth="1.6"
          opacity="0.32"
        />
      </g>

      {/* verse：直行诗韵（节律） */}
      <g style={{ opacity: dimOpacity('verse'), transition: 'opacity 300ms ease' }}>
        <rect
          x="194"
          y="182"
          width="98"
          height="112"
          rx="8"
          fill="none"
          stroke={isActive('verse') ? 'var(--accent-amber)' : 'transparent'}
          strokeWidth="1.6"
          strokeDasharray="5 4"
        />
        <text x="260" y="206" textAnchor="middle" fontSize="14" fill="var(--text-primary)" className="font-serif-editorial">
          <tspan x="260" dy="0">风</tspan>
          <tspan x="260" dy="20">来</tspan>
          <tspan x="260" dy="20">疏</tspan>
          <tspan x="260" dy="20">竹</tspan>
        </text>
        <text x="226" y="206" textAnchor="middle" fontSize="14" fill="var(--text-secondary)" className="font-serif-editorial">
          <tspan x="226" dy="0">雁</tspan>
          <tspan x="226" dy="20">渡</tspan>
          <tspan x="226" dy="20">寒</tspan>
          <tspan x="226" dy="20">潭</tspan>
        </text>
      </g>

      {/* seal：一方朱印（笃行） */}
      <g style={{ opacity: dimOpacity('seal'), transition: 'opacity 300ms ease' }}>
        {isActive('seal') && (
          <circle
            cx="154"
            cy="264"
            r="26"
            fill="var(--accent-cinnabar)"
            fillOpacity="0.14"
            stroke="var(--accent-cinnabar)"
            strokeWidth="1.5"
            strokeDasharray="4 3"
          />
        )}
        <rect x="139" y="249" width="30" height="30" rx="3" fill="var(--accent-cinnabar)" />
        <rect x="142" y="252" width="24" height="24" rx="1.5" fill="none" stroke="#FFFDF8" strokeWidth="1" opacity="0.7" />
        <text x="154" y="269" textAnchor="middle" fontSize="13" fill="#FFFDF8" fontWeight="700" className="font-serif-editorial">
          笃
        </text>
      </g>
    </svg>
  );
};

export const AestheticsDecoder: React.FC = () => {
  const [selectedId, setSelectedId] = useState<string>(AESTHETIC_PIECES[0]?.id ?? '');
  const [activeLayerIdx, setActiveLayerIdx] = useState<number>(0);

  const piece = useMemo(
    () => AESTHETIC_PIECES.find((p) => p.id === selectedId) ?? AESTHETIC_PIECES[0],
    [selectedId],
  );

  if (!piece) return null;

  const activeLayer = piece.layers[Math.min(activeLayerIdx, piece.layers.length - 1)] ?? piece.layers[0];

  const handleSelectPiece = (id: string) => {
    setSelectedId(id);
    setActiveLayerIdx(0);
  };

  return (
    <div className="space-y-5">
      {/* 4 大禅意美学切换 */}
      <div className="card-editorial rounded-3xl p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
          <div>
            <h2 className="font-serif-editorial text-lg font-bold text-[var(--text-primary)] sm:text-xl">
              禅意美学解码器 · 观象见心
            </h2>
            <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
              切换四大东方审美范式，点选右侧解码层，实时高亮画布上的构图虚实与心法结构。
            </p>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-[var(--bg-subtle)] px-2.5 py-1 text-[11px] text-[var(--text-muted)]">
            <Eye className="h-3 w-3 text-[var(--accent-lotus)]" /> 点击解码层联动高亮
          </span>
        </div>

        <div className="grid grid-cols-2 items-start gap-2 sm:grid-cols-4">
          {AESTHETIC_PIECES.map((item) => {
            const active = item.id === piece.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectPiece(item.id)}
                className={`rounded-2xl border px-3.5 py-3 text-left transition-all ${
                  active
                    ? 'border-[var(--accent-jade)] bg-[color-mix(in_srgb,var(--accent-jade)_10%,var(--bg-surface))] shadow-sm'
                    : 'border-[var(--border-color)] bg-[var(--bg-subtle)]/55 hover:bg-[var(--bg-elevated)]'
                }`}
              >
                <span className="inline-block rounded-full bg-[var(--bg-surface)] px-2 py-0.5 text-[10px] font-medium text-[var(--text-muted)]">
                  {item.category}
                </span>
                <p
                  className={`mt-1.5 text-xs font-semibold sm:text-sm ${
                    active ? 'text-[var(--accent-jade)]' : 'text-[var(--text-primary)]'
                  }`}
                >
                  {item.title}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* 主体：左 SVG 交互画布，右 3 层解码 */}
      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
        <div className="card-editorial rounded-3xl p-4 sm:p-5 lg:col-span-6">
          <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h3 className="font-serif-editorial text-lg font-bold text-[var(--text-primary)]">
                {piece.title}
              </h3>
              <p className="text-xs text-[var(--text-muted)]">{piece.subtitle}</p>
            </div>
            <span className="rounded-full bg-[var(--bg-subtle)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--accent-jade)]">
              当前高亮：{activeLayer.label}
            </span>
          </div>

          <AestheticCanvas sceneKey={piece.svgSceneKey} highlightKey={activeLayer.highlightKey} />

          <blockquote className="mt-4 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-subtle)]/55 px-4 py-3">
            <p className="font-serif-editorial text-sm leading-relaxed text-[var(--text-primary)]">
              “{piece.quote}”
            </p>
            <footer className="mt-1 text-right text-[11px] text-[var(--text-muted)]">
              —— {piece.quoteAuthor}
            </footer>
          </blockquote>
        </div>

        <div className="space-y-4 lg:col-span-6">
          <div className="card-editorial rounded-3xl p-5 sm:p-6">
            <p className="text-sm leading-relaxed text-[var(--text-secondary)]">{piece.overview}</p>

            <div className="mt-5">
              <div className="mb-2.5 flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)]">
                <Layers className="h-3.5 w-3.5 text-[var(--accent-jade)]" /> 选择解码层（点击联动左侧画布）
              </div>
              <div className="space-y-2.5">
                {piece.layers.map((layer, idx) => {
                  const active = idx === activeLayerIdx;
                  return (
                    <button
                      key={layer.id}
                      type="button"
                      onClick={() => setActiveLayerIdx(idx)}
                      className={`w-full rounded-2xl border p-4 text-left transition-all ${
                        active
                          ? 'border-[var(--accent-jade)] bg-[color-mix(in_srgb,var(--accent-jade)_10%,var(--bg-surface))] shadow-sm'
                          : 'border-[var(--border-color)] bg-[var(--bg-subtle)]/50 hover:bg-[var(--bg-elevated)]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`text-sm font-semibold ${
                            active ? 'text-[var(--accent-jade)]' : 'text-[var(--text-primary)]'
                          }`}
                        >
                          0{idx + 1} · {layer.label}
                        </span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${
                            active
                              ? 'bg-[var(--accent-jade)] text-white'
                              : 'bg-[var(--bg-surface)] text-[var(--text-muted)]'
                          }`}
                        >
                          {active ? '已高亮' : '点击观照'}
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                        {layer.description}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="card-editorial rounded-3xl border-l-4 p-5" style={{ borderLeftColor: 'var(--accent-amber)' }}>
            <h4 className="flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-amber)]">
              <Sparkles className="h-3.5 w-3.5" /> 今日观照微练习
            </h4>
            <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
              {piece.mindfulnessExercise}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
