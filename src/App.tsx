import React, { Suspense, lazy } from 'react';
import { HashRouter, Route, Routes } from 'react-router-dom';
import { PracticeProvider } from './context/PracticeContext';
import { Navbar } from './components/layout/Navbar';
import { GlobalSearchModal } from './components/layout/GlobalSearchModal';
import { StudyDrawer } from './components/layout/StudyDrawer';
import { CloudSyncModal } from './components/layout/CloudSyncModal';

const HomePage = lazy(() => import('./pages/HomePage').then((m) => ({ default: m.HomePage })));
const TraditionPage = lazy(() =>
  import('./pages/TraditionPage').then((m) => ({ default: m.TraditionPage })),
);
const MasterPage = lazy(() =>
  import('./pages/MasterPage').then((m) => ({ default: m.MasterPage })),
);
const ModelsPage = lazy(() =>
  import('./pages/ModelsPage').then((m) => ({ default: m.ModelsPage })),
);
const PracticePage = lazy(() =>
  import('./pages/PracticePage').then((m) => ({ default: m.PracticePage })),
);
const ComparePage = lazy(() =>
  import('./pages/ComparePage').then((m) => ({ default: m.ComparePage })),
);
const ReaderPage = lazy(() =>
  import('./pages/ReaderPage').then((m) => ({ default: m.ReaderPage })),
);
const GlossaryPage = lazy(() =>
  import('./pages/GlossaryPage').then((m) => ({ default: m.GlossaryPage })),
);
const DialoguePage = lazy(() =>
  import('./pages/DialoguePage').then((m) => ({ default: m.DialoguePage })),
);
const ResonancePage = lazy(() =>
  import('./pages/ResonancePage').then((m) => ({ default: m.ResonancePage })),
);
const StudyPage = lazy(() => import('./pages/StudyPage').then((m) => ({ default: m.StudyPage })));

const PageLoader: React.FC = () => (
  <div className="mx-auto flex min-h-[55vh] max-w-4xl items-center justify-center px-4">
    <div className="flex flex-col items-center gap-3 text-[var(--text-muted)]">
      <span className="font-serif-editorial flex h-11 w-11 animate-pulse items-center justify-center rounded-2xl border border-[var(--accent-jade)]/40 bg-[color-mix(in_srgb,var(--accent-jade)_10%,var(--bg-surface))] text-xl font-bold text-[var(--accent-jade)]">
        道
      </span>
      <span className="text-xs tracking-widest">正在展开东方修行卷帙…</span>
    </div>
  </div>
);

const Footer: React.FC = () => (
  <footer className="border-t border-[var(--border-color)] py-10 text-center text-xs text-[var(--text-muted)]">
    <div className="mx-auto max-w-6xl space-y-1.5 px-4">
      <div className="font-serif-editorial text-sm font-semibold text-[var(--text-secondary)]">
        道枢 · DaoShu — 东方生命科学修行体系
      </div>
      <p>
        佛 · 道 · 儒 · 瑜伽四大传统与现代生命科学互证 ｜ 实修道场 · 旗舰图谱 · 经典细读 · 四教对比 · 跨时空问道 · 雅集共振 · 公案修心 · 个人书房
      </p>
      <p>纯前端离线可用 · Flow Music 东方实录音景与自然人声 · 端到端加密跨端云同步 · 颂钵木鱼调息提示 · 支持 JSON / Markdown 导出 · 按 ⌘K 随时检索</p>
    </div>
  </footer>
);

export const App: React.FC = () => {
  return (
    <PracticeProvider>
      <HashRouter>
        <div className="paper-backdrop flex min-h-screen flex-col">
          <Navbar />
          <main className="flex-1">
            <Suspense fallback={<PageLoader />}>
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/tradition/:id" element={<TraditionPage />} />
                <Route path="/master/:id" element={<MasterPage />} />
                <Route path="/models" element={<ModelsPage />} />
                <Route path="/practice" element={<PracticePage />} />
                <Route path="/sandbox" element={<PracticePage defaultTab="sandbox" />} />
                <Route path="/compare" element={<ComparePage />} />
                <Route path="/reader" element={<ReaderPage />} />
                <Route path="/reader/:id" element={<ReaderPage />} />
                <Route path="/glossary" element={<GlossaryPage />} />
                <Route path="/dialogue" element={<DialoguePage />} />
                <Route path="/resonance" element={<ResonancePage />} />
                <Route path="/study" element={<StudyPage />} />
                <Route path="*" element={<HomePage />} />
              </Routes>
            </Suspense>
          </main>
          <Footer />
          <GlobalSearchModal />
          <StudyDrawer />
          <CloudSyncModal />
        </div>
      </HashRouter>
    </PracticeProvider>
  );
};

export default App;
