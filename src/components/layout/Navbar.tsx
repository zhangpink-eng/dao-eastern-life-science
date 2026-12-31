import React from 'react';
import { Link, NavLink } from 'react-router-dom';
import {
  Bookmark,
  BookMarked,
  BookOpenText,
  BookText,
  Cloud,
  Compass,
  GitCompareArrows,
  Layers,
  MessageSquareQuote,
  Moon,
  RefreshCw,
  Search,
  Sparkles,
  Sun,
  Wind,
} from 'lucide-react';
import { usePractice } from '../../context/PracticeContext';
import { MASTERS } from '../../data/masters';
import { AmbientAudioControl } from './AmbientAudioControl';

const NAV_ITEMS = [
  { to: '/', label: '总览', icon: Compass, end: true },
  { to: '/practice', label: '实修', icon: Wind, end: false },
  { to: '/models', label: '图谱', icon: Layers, end: false },
  { to: '/reader', label: '细读', icon: BookOpenText, end: false },
  { to: '/compare', label: '对比', icon: GitCompareArrows, end: false },
  { to: '/dialogue', label: '问道', icon: MessageSquareQuote, end: false },
  { to: '/resonance', label: '雅集', icon: Sparkles, end: false },
  { to: '/glossary', label: '词典', icon: BookText, end: false },
  { to: '/study', label: '书房', icon: BookMarked, end: false },
] as const;

export const Navbar: React.FC = () => {
  const {
    theme,
    toggleTheme,
    setSearchOpen,
    setDrawerOpen,
    setSyncOpen,
    syncState,
    completedMasters,
    bookmarkedMasters,
    bookmarkedTerms,
    bookmarkedQuotes,
    totalMinutes,
  } = usePractice();

  const savedCount =
    bookmarkedMasters.length + bookmarkedTerms.length + bookmarkedQuotes.length;

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-lg px-2 py-1.5 text-[12.5px] font-medium transition xl:gap-1.5 xl:px-2.5 xl:text-[13px] ${
      isActive
        ? 'bg-[color-mix(in_srgb,var(--accent-jade)_13%,transparent)] text-[var(--accent-jade)]'
        : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]'
    }`;

  const mobileLinkClass = ({ isActive }: { isActive: boolean }) =>
    `shrink-0 whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-medium transition ${
      isActive
        ? 'bg-[color-mix(in_srgb,var(--accent-jade)_15%,transparent)] text-[var(--accent-jade)]'
        : 'text-[var(--text-secondary)]'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border-color)] bg-[var(--bg-page)]/92 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-4 sm:px-6">
        <Link to="/" className="flex shrink-0 items-center gap-2.5">
          <span className="font-serif-editorial flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--accent-cinnabar)]/45 bg-[var(--accent-cinnabar)] text-lg font-bold text-[#F7F3EA] shadow-sm">
            道
          </span>
          <div className="leading-tight">
            <div className="font-serif-editorial whitespace-nowrap text-base font-bold tracking-wide text-[var(--text-primary)]">
              道枢<span className="hidden xl:inline"> · 明心见性</span>
            </div>
            <div className="whitespace-nowrap text-[10px] tracking-[0.12em] text-[var(--text-muted)] uppercase">
              DaoShu · 东方生命科学
            </div>
          </div>
        </Link>

        <nav className="hidden items-center gap-0.5 lg:flex" aria-label="主导航">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} className={linkClass}>
              <Icon className="h-3.5 w-3.5" /> {label}
            </NavLink>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
            aria-label="打开全局搜索"
          >
            <Search className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">检索</span>
            <kbd className="hidden rounded border border-[var(--border-color)] bg-[var(--bg-subtle)] px-1 py-0.5 text-[10px] text-[var(--text-muted)] xl:inline">
              ⌘K
            </kbd>
          </button>

          <AmbientAudioControl />

          <button
            type="button"
            onClick={() => setSyncOpen(true)}
            className="relative inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] text-[var(--text-secondary)] transition hover:border-[var(--accent-jade)] hover:text-[var(--accent-jade)]"
            aria-label="跨设备端到端加密云同步"
            title={
              syncState.status === 'synced'
                ? `已同步至云端空间：${syncState.spaceName}`
                : syncState.status === 'syncing'
                  ? '正在加密同步…'
                  : syncState.status === 'error'
                    ? '云同步异常，点击查看'
                    : '跨设备端到端加密云同步'
            }
          >
            {syncState.status === 'syncing' ? (
              <RefreshCw className="h-3.5 w-3.5 animate-spin text-[var(--accent-indigo)]" />
            ) : (
              <Cloud className="h-3.5 w-3.5" />
            )}
            {syncState.status === 'synced' && (
              <span className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-[var(--accent-jade)]" />
            )}
            {syncState.status === 'error' && (
              <span className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-[var(--accent-cinnabar)]" />
            )}
            {syncState.status === 'idle' && (
              <span className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-[var(--accent-amber)]" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-secondary)] transition hover:border-[var(--accent-amber)] hover:text-[var(--accent-amber)]"
            title="修学进度、实修统计与备份抽屉"
          >
            <Bookmark className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">
              {MASTERS.length > 0
                ? `${completedMasters.length}/${MASTERS.length}`
                : `${totalMinutes}分`}
            </span>
            {savedCount > 0 && (
              <span className="rounded-full bg-[var(--accent-cinnabar)] px-1.5 py-0 text-[10px] text-white">
                {savedCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
            aria-label={theme === 'dark' ? '切换为宣纸日间模式' : '切换为墨韵夜间模式'}
            title={theme === 'dark' ? '切换宣纸日间模式' : '切换墨韵夜间模式'}
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* 移动端与平板横排导航 */}
      <nav
        className="flex items-center justify-between gap-1 overflow-x-auto border-t border-[var(--border-color)] px-3 py-1.5 lg:hidden"
        aria-label="移动端导航"
      >
        {NAV_ITEMS.map(({ to, label, end }) => (
          <NavLink key={to} to={to} end={end} className={mobileLinkClass}>
            {label}
          </NavLink>
        ))}
      </nav>
    </header>
  );
};
