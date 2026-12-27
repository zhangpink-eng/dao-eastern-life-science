import React, { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookMarked,
  BookOpenText,
  CalendarCheck2,
  Compass,
  Download,
  FileText,
  Flame,
  PenLine,
  Quote,
  Trash2,
  Upload,
  Wind,
} from 'lucide-react';
import { usePractice } from '../context/PracticeContext';
import { TRADITION_MAP, TRADITIONS } from '../data/traditions';
import { MASTER_MAP, MASTERS } from '../data/masters';
import { CLASSIC_CHAPTERS, CLASSIC_MAP } from '../data/classics';
import { CULTIVATION_PROGRAMS } from '../data/programs';
import type { ClassicChapter, PracticeSessionLog } from '../types/cultivation';

const CUSTOM_CLASSICS_KEY = 'daoshu_custom_classics_v1';

const LOG_TYPE_LABEL: Record<PracticeSessionLog['type'], string> = {
  meditation: '静坐止观',
  breathing: '呼吸调息',
  reading: '经典细读',
  contemplation: '日常观照',
};

export const StudyPage: React.FC = () => {
  const {
    completedMasters,
    completedClassics,
    completedProgramDays,
    bookmarkedQuotes,
    notes,
    readingAnnotations,
    practiceLogs,
    totalMinutes,
    streakDays,
    pathDiagnosis,
    deletePracticeLog,
    toggleQuoteBookmark,
    exportPracticeData,
    importPracticeData,
    exportNotesMarkdown,
  } = usePractice();

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);
  const [customClassics, setCustomClassics] = useState<ClassicChapter[]>(() => {
    try {
      const raw = localStorage.getItem(CUSTOM_CLASSICS_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const masterNotes = useMemo(() => Object.entries(notes), [notes]);
  const annotations = useMemo(() => Object.entries(readingAnnotations), [readingAnnotations]);

  const handleExportJson = () => {
    const json = exportPracticeData();
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `daoshu-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setNotice({ ok: true, text: '已导出完整修学备份（JSON）。' });
  };

  const handleExportMd = () => {
    const md = exportNotesMarkdown();
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `daoshu-notes-${new Date().toISOString().slice(0, 10)}.md`;
    a.click();
    URL.revokeObjectURL(url);
    setNotice({ ok: true, text: '已导出修行笔记与打卡汇总（Markdown）。' });
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const raw = await file.text();
      const res = importPracticeData(raw);
      setNotice({ ok: res.ok, text: res.message });
    } catch {
      setNotice({ ok: false, text: '读取备份文件失败。' });
    } finally {
      e.target.value = '';
    }
  };

  const handleDeleteCustomClassic = (id: string) => {
    const next = customClassics.filter((c) => c.id !== id);
    setCustomClassics(next);
    try {
      localStorage.setItem(CUSTOM_CLASSICS_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-jade)]">
            <BookMarked className="h-4 w-4" /> 个人修学书房
          </div>
          <h1 className="font-serif-editorial text-3xl font-bold text-[var(--text-primary)] sm:text-4xl">
            功课 · 随笔 · 典藏 · 备份
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">
            所有进度与批注完全存放在本地浏览器，随时可导出 JSON 备份或 Markdown 笔记归档。
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleExportMd}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-amber)]"
          >
            <FileText className="h-3.5 w-3.5 text-[var(--accent-amber)]" /> 导出 Markdown
          </button>
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-jade)]"
          >
            <Download className="h-3.5 w-3.5 text-[var(--accent-jade)]" /> 导出 JSON
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent-indigo)] px-3.5 py-2 text-xs font-semibold text-white hover:opacity-92"
          >
            <Upload className="h-3.5 w-3.5" /> 导入备份
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={handleImport}
          />
        </div>
      </header>

      {notice && (
        <div
          className="rounded-2xl border px-4 py-3 text-xs font-medium"
          style={{
            borderColor: notice.ok ? 'var(--accent-jade)' : 'var(--accent-cinnabar)',
            backgroundColor: notice.ok
              ? 'color-mix(in srgb, var(--accent-jade) 10%, var(--bg-surface))'
              : 'color-mix(in srgb, var(--accent-cinnabar) 10%, var(--bg-surface))',
            color: notice.ok ? 'var(--accent-jade)' : 'var(--accent-cinnabar)',
          }}
        >
          {notice.text}
        </div>
      )}

      {/* 核心数据指标 */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="card-editorial rounded-2xl p-4">
          <div className="inline-flex items-center gap-1 text-xs text-[var(--text-muted)]">
            <Flame className="h-3.5 w-3.5 text-[var(--accent-cinnabar)]" /> 连续打卡
          </div>
          <div className="font-serif-editorial mt-1 text-3xl font-bold text-[var(--text-primary)]">
            {streakDays}
            <span className="ml-1 text-xs font-normal text-[var(--text-muted)]">天</span>
          </div>
        </div>
        <div className="card-editorial rounded-2xl p-4">
          <div className="inline-flex items-center gap-1 text-xs text-[var(--text-muted)]">
            <Wind className="h-3.5 w-3.5 text-[var(--accent-jade)]" /> 累计实修
          </div>
          <div className="font-serif-editorial mt-1 text-3xl font-bold text-[var(--text-primary)]">
            {totalMinutes}
            <span className="ml-1 text-xs font-normal text-[var(--text-muted)]">分钟</span>
          </div>
        </div>
        <div className="card-editorial rounded-2xl p-4">
          <div className="text-xs text-[var(--text-muted)]">已修宗师</div>
          <div className="font-serif-editorial mt-1 text-3xl font-bold text-[var(--text-primary)]">
            {completedMasters.length}
            <span className="ml-1 text-xs font-normal text-[var(--text-muted)]">/ {MASTERS.length}</span>
          </div>
        </div>
        <div className="card-editorial rounded-2xl p-4">
          <div className="text-xs text-[var(--text-muted)]">精读经典</div>
          <div className="font-serif-editorial mt-1 text-3xl font-bold text-[var(--text-primary)]">
            {completedClassics.length}
            <span className="ml-1 text-xs font-normal text-[var(--text-muted)]">
              / {CLASSIC_CHAPTERS.length}
            </span>
          </div>
        </div>
      </section>

      {/* 四脉进度 + 路径诊断 */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card-editorial space-y-4 rounded-3xl p-6">
          <h2 className="font-serif-editorial text-lg font-bold text-[var(--text-primary)]">
            四脉掌握进度
          </h2>
          <div className="space-y-3">
            {TRADITIONS.map((t) => {
              const done = t.masterIds.filter((id) => completedMasters.includes(id)).length;
              const total = t.masterIds.length;
              const pct = total > 0 ? Math.round((done / total) * 100) : 0;
              return (
                <div key={t.id} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <Link
                      to={`/tradition/${t.id}`}
                      className="font-semibold text-[var(--text-primary)] hover:underline"
                    >
                      {t.name}
                    </Link>
                    <span className="tabular-nums text-[var(--text-muted)]">
                      {done} / {total} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-[var(--border-color)]">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{ width: `${pct}%`, backgroundColor: `var(${t.accentVar})` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="card-editorial flex flex-col justify-between space-y-4 rounded-3xl p-6">
          <div>
            <h2 className="font-serif-editorial inline-flex items-center gap-2 text-lg font-bold text-[var(--text-primary)]">
              <Compass className="h-4 w-4 text-[var(--accent-jade)]" /> 修学路径诊断
            </h2>
            {pathDiagnosis ? (
              <div className="mt-3 space-y-2 text-sm">
                <div className="text-[var(--text-primary)]">
                  主契合法脉：
                  <strong
                    className="ml-1"
                    style={{
                      color: `var(${TRADITION_MAP[pathDiagnosis.primaryTradition]?.accentVar ?? '--accent-jade'})`,
                    }}
                  >
                    {TRADITION_MAP[pathDiagnosis.primaryTradition]?.name ?? pathDiagnosis.primaryTradition}
                  </strong>
                </div>
                {pathDiagnosis.secondaryTradition && (
                  <div className="text-xs text-[var(--text-secondary)]">
                    辅修推荐：{TRADITION_MAP[pathDiagnosis.secondaryTradition]?.name}
                  </div>
                )}
                <div className="text-[11px] text-[var(--text-muted)]">
                  完成时间：{new Date(pathDiagnosis.completedAt).toLocaleString('zh-CN')}
                </div>
              </div>
            ) : (
              <p className="mt-3 text-xs leading-relaxed text-[var(--text-muted)]">
                尚未进行 8 题修学路径诊断。完成后将为你推荐最契合的起步法脉与经典。
              </p>
            )}
          </div>
          <div>
            <Link
              to="/practice?tab=diagnosis"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent-jade)] px-4 py-2 text-xs font-semibold text-white hover:opacity-92"
            >
              {pathDiagnosis ? '查看详情 / 重测' : '开始路径诊断 →'}
            </Link>
          </div>
        </section>
      </div>

      {/* 7 日修习营进阶进度 */}
      <section className="card-editorial space-y-4 rounded-3xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-serif-editorial inline-flex items-center gap-2 text-lg font-bold text-[var(--text-primary)]">
            <CalendarCheck2 className="h-4.5 w-4.5 text-[var(--accent-jade)]" /> 7 日修习营进阶进度
          </h2>
          <Link
            to="/practice?tab=programs"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-jade)] hover:underline"
          >
            前往修习营继续打卡 <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid items-start gap-4 md:grid-cols-3">
          {CULTIVATION_PROGRAMS.map((program) => {
            const doneCount = program.days.filter((d) =>
              completedProgramDays.includes(d.key),
            ).length;
            const total = program.durationDays || program.days.length || 7;
            const pct = total > 0 ? Math.round((doneCount / total) * 100) : 0;
            return (
              <div
                key={program.id}
                className="subtle-surface flex flex-col justify-between space-y-3 rounded-2xl p-4"
                style={{ borderTop: `3px solid var(${program.accentVar})` }}
              >
                <div className="space-y-1">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-serif-editorial text-sm font-bold text-[var(--text-primary)]">
                      {program.title}
                    </h3>
                    <span
                      className="shrink-0 whitespace-nowrap rounded-full px-2 py-0.5 text-[10px] font-semibold"
                      style={{
                        backgroundColor: `color-mix(in srgb, var(${program.accentVar}) 14%, transparent)`,
                        color: `var(${program.accentVar})`,
                      }}
                    >
                      {doneCount} / {total} 天
                    </span>
                  </div>
                  <p className="line-clamp-2 text-[11px] leading-relaxed text-[var(--text-muted)]">
                    {program.subtitle}
                  </p>
                </div>

                <div className="space-y-2">
                  <div className="h-2 overflow-hidden rounded-full bg-[var(--border-color)]">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: `var(${program.accentVar})`,
                      }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="tabular-nums text-[var(--text-muted)]">
                      {pct === 100 ? '已圆满结营' : `已完成 ${pct}%`}
                    </span>
                    <Link
                      to="/practice?tab=programs"
                      className="font-semibold hover:underline"
                      style={{ color: `var(${program.accentVar})` }}
                    >
                      {doneCount > 0 ? '继续修习 →' : '开启第 1 天 →'}
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 最近实修日志 */}
      <section className="card-editorial space-y-4 rounded-3xl p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-serif-editorial text-lg font-bold text-[var(--text-primary)]">
            最近实修日志（{practiceLogs.length}）
          </h2>
          <Link to="/practice" className="text-xs font-semibold text-[var(--accent-jade)] hover:underline">
            前往静心工坊打卡 →
          </Link>
        </div>
        {practiceLogs.length === 0 ? (
          <p className="py-4 text-center text-xs text-[var(--text-muted)]">
            暂无打卡记录。完成一次呼吸引导或颂钵静坐后即可在此留痕。
          </p>
        ) : (
          <div className="divide-y divide-[var(--border-color)]">
            {practiceLogs.slice(0, 15).map((log) => (
              <div key={log.id} className="flex items-center justify-between gap-3 py-3 text-xs">
                <div className="min-w-0 space-y-0.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-[var(--bg-subtle)] px-2 py-0.5 font-medium text-[var(--text-secondary)]">
                      {log.date}
                    </span>
                    <span className="font-semibold text-[var(--text-primary)]">
                      {LOG_TYPE_LABEL[log.type]}
                    </span>
                    <span className="text-[var(--accent-jade)]">{log.durationMinutes} 分钟</span>
                  </div>
                  {log.note && (
                    <p className="truncate text-[var(--text-muted)]">{log.note}</p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => deletePracticeLog(log.id)}
                  className="shrink-0 rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--accent-cinnabar)]"
                  title="删除记录"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 收藏法语与自定义经典 */}
      <div className="grid items-start gap-6 lg:grid-cols-2">
        <section className="card-editorial space-y-4 rounded-3xl p-6">
          <h2 className="font-serif-editorial inline-flex items-center gap-2 text-lg font-bold text-[var(--text-primary)]">
            <Quote className="h-4 w-4 text-[var(--accent-amber)]" /> 收藏金句（
            {bookmarkedQuotes.length}）
          </h2>
          {bookmarkedQuotes.length === 0 ? (
            <p className="text-xs text-[var(--text-muted)]">在宗师页原典摘录处点击书签即可收藏。</p>
          ) : (
            <div className="space-y-3">
              {bookmarkedQuotes.map((q) => (
                <div key={q.id} className="subtle-surface rounded-2xl p-3.5 text-xs">
                  <p className="font-serif-editorial text-sm leading-relaxed text-[var(--text-primary)]">
                    “{q.text}”
                  </p>
                  <div className="mt-2 flex items-center justify-between text-[var(--text-muted)]">
                    <Link to={`/master/${q.masterId}`} className="hover:text-[var(--accent-jade)]">
                      —— {q.masterName}《{q.source}》
                    </Link>
                    <button
                      type="button"
                      onClick={() => toggleQuoteBookmark(q)}
                      className="hover:text-[var(--accent-cinnabar)]"
                    >
                      移除
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="card-editorial space-y-4 rounded-3xl p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-serif-editorial inline-flex items-center gap-2 text-lg font-bold text-[var(--text-primary)]">
              <BookOpenText className="h-4 w-4 text-[var(--accent-amber)]" /> 自定义扩展经典（
              {customClassics.length}）
            </h2>
            <Link to="/reader" className="text-xs font-semibold text-[var(--accent-amber)] hover:underline">
              去扩展 →
            </Link>
          </div>
          {customClassics.length === 0 ? (
            <p className="text-xs text-[var(--text-muted)]">
              在「经典细读室」右上角点击「扩展经典片段」，可用 AI 或离线模板建立个人藏卷。
            </p>
          ) : (
            <div className="space-y-2">
              {customClassics.map((c) => (
                <div
                  key={c.id}
                  className="subtle-surface flex items-center justify-between gap-2 rounded-2xl p-3 text-xs"
                >
                  <Link to={`/reader/${c.id}`} className="min-w-0 flex-1">
                    <div className="font-serif-editorial truncate text-sm font-bold text-[var(--text-primary)]">
                      《{c.workTitle}》· {c.title}
                    </div>
                    <div className="text-[11px] text-[var(--text-muted)]">
                      {TRADITION_MAP[c.traditionId]?.name} · {c.passages.length} 节
                    </div>
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleDeleteCustomClassic(c.id)}
                    className="rounded-lg p-1.5 text-[var(--text-muted)] hover:text-[var(--accent-cinnabar)]"
                    title="删除"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* 个人宗师随笔与经典批注 */}
      <div className="grid items-start gap-6 lg:grid-cols-2">
        <section className="card-editorial space-y-4 rounded-3xl p-6">
          <h2 className="font-serif-editorial inline-flex items-center gap-2 text-lg font-bold text-[var(--text-primary)]">
            <PenLine className="h-4 w-4 text-[var(--accent-jade)]" /> 宗师随笔（{masterNotes.length}）
          </h2>
          {masterNotes.length === 0 ? (
            <p className="text-xs text-[var(--text-muted)]">在任意宗师详情页底部撰写的随笔会汇总于此。</p>
          ) : (
            <div className="space-y-3">
              {masterNotes.map(([mid, rec]) => {
                const m = MASTER_MAP[mid];
                return (
                  <div key={mid} className="subtle-surface rounded-2xl p-3.5 text-xs">
                    <Link
                      to={`/master/${mid}`}
                      className="font-serif-editorial text-sm font-bold text-[var(--text-primary)] hover:text-[var(--accent-jade)]"
                    >
                      {m ? `${m.name}（${m.title}）` : mid}
                    </Link>
                    <p className="mt-1.5 whitespace-pre-wrap leading-relaxed text-[var(--text-secondary)]">
                      {rec.text}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="card-editorial space-y-4 rounded-3xl p-6">
          <h2 className="font-serif-editorial inline-flex items-center gap-2 text-lg font-bold text-[var(--text-primary)]">
            <PenLine className="h-4 w-4 text-[var(--accent-indigo)]" /> 经典批注（{annotations.length}）
          </h2>
          {annotations.length === 0 ? (
            <p className="text-xs text-[var(--text-muted)]">在经典细读室每段下方撰写的批注会汇总于此。</p>
          ) : (
            <div className="space-y-3">
              {annotations.map(([key, ann]) => {
                const [cid] = key.split('::');
                const ch = CLASSIC_MAP[cid];
                return (
                  <div key={key} className="subtle-surface rounded-2xl p-3.5 text-xs">
                    <Link
                      to={`/reader/${cid}`}
                      className="font-serif-editorial text-sm font-bold text-[var(--text-primary)] hover:text-[var(--accent-indigo)]"
                    >
                      {ch ? `《${ch.workTitle}》· ${ch.title}` : cid}
                    </Link>
                    <p className="mt-1.5 whitespace-pre-wrap leading-relaxed text-[var(--text-secondary)]">
                      {ann.text}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
