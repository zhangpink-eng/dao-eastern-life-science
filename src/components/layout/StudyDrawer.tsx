import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bookmark,
  BookMarked,
  CheckCircle2,
  Cloud,
  Download,
  Flame,
  Quote,
  RefreshCw,
  Upload,
  Wind,
  X,
} from 'lucide-react';
import { TRADITIONS } from '../../data/traditions';
import { MASTERS, MASTER_MAP } from '../../data/masters';
import { GLOSSARY_MAP } from '../../data/glossary';
import { CLASSIC_CHAPTERS } from '../../data/classics';
import { usePractice } from '../../context/PracticeContext';

export const StudyDrawer: React.FC = () => {
  const {
    drawerOpen,
    setDrawerOpen,
    completedMasters,
    completedClassics,
    bookmarkedMasters,
    bookmarkedTerms,
    bookmarkedQuotes,
    practiceLogs,
    totalMinutes,
    streakDays,
    toggleMasterBookmark,
    toggleTermBookmark,
    toggleQuoteBookmark,
    exportPracticeData,
    importPracticeData,
    setSyncOpen,
    syncState,
    syncCloudNow,
  } = usePractice();

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);

  if (!drawerOpen) return null;

  const masterTotal = MASTERS.length;
  const pct = masterTotal > 0 ? Math.round((completedMasters.length / masterTotal) * 100) : 0;

  const handleExport = () => {
    const json = exportPracticeData();
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `daoshu-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setNotice({ ok: true, text: '已导出道枢修学进度与实修打卡备份（JSON）。' });
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const res = importPracticeData(text);
      setNotice({ ok: res.ok, text: res.message });
    } catch {
      setNotice({ ok: false, text: '读取文件失败，请重试。' });
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-[2px]"
      onClick={() => setDrawerOpen(false)}
      role="dialog"
      aria-modal="true"
      aria-label="修学进度与收藏"
    >
      <aside
        className="card-editorial flex h-full w-full max-w-md flex-col overflow-hidden border-l border-[var(--border-color)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[var(--border-color)] px-5 py-4">
          <div>
            <h2 className="font-serif-editorial text-lg font-bold text-[var(--text-primary)]">
              我的修学与功课
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              数据保存于本地浏览器，支持 JSON 跨设备迁移
            </p>
          </div>
          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            className="rounded-lg p-1.5 text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]"
            aria-label="关闭抽屉"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto p-5">
          <Link
            to="/study"
            onClick={() => setDrawerOpen(false)}
            className="flex items-center justify-between rounded-2xl border border-[var(--accent-jade)]/40 bg-[color-mix(in_srgb,var(--accent-jade)_10%,var(--bg-surface))] px-4 py-3 text-xs font-semibold text-[var(--accent-jade)] transition hover:border-[var(--accent-jade)]"
          >
            <span className="inline-flex items-center gap-2">
              <BookMarked className="h-4 w-4" /> 进入个人书房（路径诊断 · 打卡日历 · 导出笔记）
            </span>
            <span>→</span>
          </Link>

          {/* 实修统计卡 */}
          <div className="grid grid-cols-3 gap-2.5">
            <div className="subtle-surface rounded-2xl p-3 text-center">
              <div className="inline-flex items-center gap-1 text-[11px] text-[var(--text-muted)]">
                <Wind className="h-3 w-3 text-[var(--accent-jade)]" /> 累计实修
              </div>
              <div className="font-serif-editorial mt-1 text-lg font-bold text-[var(--text-primary)]">
                {totalMinutes}
                <span className="ml-0.5 text-xs font-normal text-[var(--text-muted)]">分</span>
              </div>
            </div>
            <div className="subtle-surface rounded-2xl p-3 text-center">
              <div className="inline-flex items-center gap-1 text-[11px] text-[var(--text-muted)]">
                <Flame className="h-3 w-3 text-[var(--accent-cinnabar)]" /> 连续打卡
              </div>
              <div className="font-serif-editorial mt-1 text-lg font-bold text-[var(--text-primary)]">
                {streakDays}
                <span className="ml-0.5 text-xs font-normal text-[var(--text-muted)]">天</span>
              </div>
            </div>
            <div className="subtle-surface rounded-2xl p-3 text-center">
              <div className="text-[11px] text-[var(--text-muted)]">打卡次数</div>
              <div className="font-serif-editorial mt-1 text-lg font-bold text-[var(--text-primary)]">
                {practiceLogs.length}
                <span className="ml-0.5 text-xs font-normal text-[var(--text-muted)]">次</span>
              </div>
            </div>
          </div>

          {/* 四教研习进度 */}
          <div className="subtle-surface rounded-2xl p-4">
            <div className="flex items-center justify-between text-sm">
              <span className="font-semibold text-[var(--text-primary)]">四教宗师研习进度</span>
              <span className="font-serif-editorial font-bold text-[var(--accent-jade)]">
                {completedMasters.length} / {masterTotal} ({pct}%)
              </span>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-[var(--border-color)]">
              <div
                className="h-full rounded-full bg-[var(--accent-jade)] transition-all duration-300"
                style={{ width: `${pct}%` }}
              />
            </div>
            <div className="mt-3 text-xs text-[var(--text-secondary)]">
              已精读经典：
              <strong>
                {completedClassics.length} / {CLASSIC_CHAPTERS.length}
              </strong>
            </div>

            <div className="mt-4 space-y-2">
              {TRADITIONS.map((tr) => {
                const done = tr.masterIds.filter((id) => completedMasters.includes(id)).length;
                const total = tr.masterIds.length;
                return (
                  <Link
                    key={tr.id}
                    to={`/tradition/${tr.id}`}
                    onClick={() => setDrawerOpen(false)}
                    className="flex items-center gap-2 text-xs hover:text-[var(--accent-jade)]"
                  >
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: `var(${tr.accentVar})` }}
                    />
                    <span className="flex-1 truncate text-[var(--text-primary)]">{tr.name}</span>
                    <span className="text-[var(--text-muted)]">
                      {done}/{total}
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>

          {/* 收藏宗师 */}
          <div>
            <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-[var(--text-secondary)]">
              <Bookmark className="h-3.5 w-3.5 text-[var(--accent-amber)]" /> 收藏的宗师 (
              {bookmarkedMasters.length})
            </div>
            {bookmarkedMasters.length === 0 ? (
              <p className="text-xs text-[var(--text-muted)]">
                在宗师精讲页右上角点击书签图标即可加入。
              </p>
            ) : (
              <div className="space-y-2">
                {bookmarkedMasters.map((mid) => {
                  const m = MASTER_MAP[mid];
                  if (!m) return null;
                  return (
                    <div
                      key={mid}
                      className="flex items-center justify-between rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)] px-3 py-2"
                    >
                      <Link
                        to={`/master/${mid}`}
                        onClick={() => setDrawerOpen(false)}
                        className="flex items-center gap-2 text-sm font-medium text-[var(--text-primary)] hover:text-[var(--accent-jade)]"
                      >
                        {completedMasters.includes(mid) && (
                          <CheckCircle2 className="h-3.5 w-3.5 text-[var(--accent-jade)]" />
                        )}
                        {m.name}
                      </Link>
                      <button
                        type="button"
                        onClick={() => toggleMasterBookmark(mid)}
                        className="text-xs text-[var(--text-muted)] hover:text-[var(--accent-cinnabar)]"
                      >
                        移除
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* 收藏术语 */}
          <div>
            <div className="mb-2 text-xs font-semibold text-[var(--text-secondary)]">
              收藏的术语 ({bookmarkedTerms.length})
            </div>
            {bookmarkedTerms.length === 0 ? (
              <p className="text-xs text-[var(--text-muted)]">
                点击正文中的松玉虚线术语或在词典中收藏。
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {bookmarkedTerms.map((tid) => {
                  const t = GLOSSARY_MAP[tid];
                  if (!t) return null;
                  return (
                    <span
                      key={tid}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-color)] bg-[var(--bg-page)] px-3 py-1 text-xs"
                    >
                      <Link
                        to={`/glossary?q=${encodeURIComponent(t.term)}`}
                        onClick={() => setDrawerOpen(false)}
                        className="font-medium text-[var(--accent-jade)] hover:underline"
                      >
                        {t.term}
                      </Link>
                      <button
                        type="button"
                        onClick={() => toggleTermBookmark(tid)}
                        className="text-[var(--text-muted)] hover:text-[var(--accent-cinnabar)]"
                      >
                        ×
                      </button>
                    </span>
                  );
                })}
              </div>
            )}
          </div>

          {/* 收藏法语 */}
          <div>
            <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-[var(--text-secondary)]">
              <Quote className="h-3.5 w-3.5 text-[var(--accent-cinnabar)]" /> 收藏的原典法语 (
              {bookmarkedQuotes.length})
            </div>
            {bookmarkedQuotes.length === 0 ? (
              <p className="text-xs text-[var(--text-muted)]">
                在宗师页原典对照模块中收藏触动你的法语。
              </p>
            ) : (
              <div className="space-y-2.5">
                {bookmarkedQuotes.map((q) => (
                  <div
                    key={q.id}
                    className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)] p-3 text-xs"
                  >
                    <p className="font-serif-editorial text-sm leading-relaxed text-[var(--text-primary)]">
                      “{q.text}”
                    </p>
                    <div className="mt-2 flex items-center justify-between text-[var(--text-muted)]">
                      <Link
                        to={`/master/${q.masterId}`}
                        onClick={() => setDrawerOpen(false)}
                        className="hover:text-[var(--accent-jade)]"
                      >
                        —— {q.masterName} · {q.source}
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
          </div>
        </div>

        {/* JSON 备份/恢复底部栏 */}
        <div className="space-y-2.5 border-t border-[var(--border-color)] bg-[var(--bg-subtle)]/50 px-5 py-4">
          <div className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] px-3 py-2 text-xs">
            <span className="inline-flex min-w-0 items-center gap-1.5 truncate text-[var(--text-secondary)]">
              <Cloud className="h-3.5 w-3.5 shrink-0 text-[var(--accent-jade)]" />
              <span className="truncate">
                {syncState.status === 'disconnected'
                  ? '端到端加密云同步：未连接'
                  : syncState.status === 'syncing'
                    ? '云端加密同步中…'
                    : syncState.status === 'error'
                      ? '云同步异常'
                      : `已连：${syncState.spaceName}`}
              </span>
            </span>
            <div className="flex shrink-0 items-center gap-1.5">
              {syncState.status !== 'disconnected' && (
                <button
                  type="button"
                  onClick={() => void syncCloudNow()}
                  className="rounded-lg border border-[var(--border-color)] px-2 py-1 text-[11px] font-medium text-[var(--accent-jade)] hover:border-[var(--accent-jade)]"
                >
                  <RefreshCw className={`h-3 w-3 ${syncState.status === 'syncing' ? 'animate-spin' : ''}`} />
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  setSyncOpen(true);
                }}
                className="rounded-lg bg-[var(--accent-jade)] px-2.5 py-1 text-[11px] font-semibold text-white hover:opacity-90"
              >
                {syncState.status === 'disconnected' ? '开启同步' : '管理'}
              </button>
            </div>
          </div>

          {notice && (
            <div
              className="rounded-lg border px-3 py-2 text-xs leading-relaxed"
              style={{
                backgroundColor: notice.ok
                  ? 'color-mix(in srgb, var(--accent-jade) 12%, var(--bg-surface))'
                  : 'color-mix(in srgb, var(--accent-cinnabar) 12%, var(--bg-surface))',
                borderColor: notice.ok ? 'var(--accent-jade)' : 'var(--accent-cinnabar)',
                color: notice.ok ? 'var(--accent-jade)' : 'var(--accent-cinnabar)',
              }}
            >
              {notice.text}
            </div>
          )}
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 text-xs font-medium text-[var(--text-primary)] transition hover:border-[var(--accent-jade)] hover:text-[var(--accent-jade)]"
            >
              <Download className="h-3.5 w-3.5" /> 导出 JSON 备份
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 text-xs font-medium text-[var(--text-primary)] transition hover:border-[var(--accent-indigo)] hover:text-[var(--accent-indigo)]"
            >
              <Upload className="h-3.5 w-3.5" /> 导入备份恢复
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              className="hidden"
              onChange={handleImportFile}
            />
          </div>
        </div>
      </aside>
    </div>
  );
};
