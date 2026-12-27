import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { TRADITIONS } from '../data/traditions';
import { MASTER_MAP } from '../data/masters';
import { GLOSSARY_MAP } from '../data/glossary';
import { CLASSIC_MAP } from '../data/classics';
import type {
  NoteRecord,
  PathDiagnosisResult,
  PracticeSessionLog,
  QuoteBookmark,
  ReadingAnnotation,
  TraditionId,
} from '../types/cultivation';
import type { ConstitutionResult } from '../data/constitution';
import {
  clearSyncProfile,
  createSyncProfile,
  deleteRemoteDaoShuVault,
  loadSyncProfile,
  LOCAL_MUTATED_EVENT,
  saveSyncProfile,
  syncDaoShuVault,
  type SyncProfile,
  type SyncStatus,
} from '../services/cloudSync';

export interface PracticeState {
  completedMasters: string[];
  completedClassics: string[];
  completedProgramDays: string[];
  bookmarkedMasters: string[];
  bookmarkedTerms: string[];
  bookmarkedQuotes: QuoteBookmark[];
  notes: Record<string, NoteRecord>;
  readingAnnotations: Record<string, ReadingAnnotation>;
  practiceLogs: PracticeSessionLog[];
  solvedScenarios: string[];
  pathDiagnosis: PathDiagnosisResult | null;
  completedKoans: string[];
  completedAlchemy: string[];
  constitutionResult: ConstitutionResult | null;
  exploredResonanceAudio: boolean;
  theme: 'light' | 'dark';
}

export interface AddPracticeLogInput {
  type: PracticeSessionLog['type'];
  durationMinutes: number;
  patternId?: string;
  traditionId?: TraditionId | 'science';
  note?: string;
  date?: string;
  timestamp?: number;
}

export interface ImportResult {
  ok: boolean;
  message: string;
}

export interface SyncUIState {
  status: SyncStatus;
  spaceName: string;
  lastSyncedAt: number | null;
  lastRevision: number;
  error: string | null;
  includeAiConfig: boolean;
}

export interface PracticeContextValue extends PracticeState {
  totalMinutes: number;
  streakDays: number;
  toggleMasterComplete: (id: string) => void;
  toggleClassicComplete: (id: string) => void;
  toggleProgramDay: (dayKey: string) => void;
  toggleMasterBookmark: (id: string) => void;
  toggleTermBookmark: (id: string) => void;
  toggleQuoteBookmark: (quote: QuoteBookmark) => void;
  saveNote: (key: string, text: string) => void;
  saveReadingAnnotation: (annotationKey: string, text: string) => void;
  addPracticeLog: (input: AddPracticeLogInput) => void;
  deletePracticeLog: (logId: string) => void;
  markScenarioSolved: (scenarioId: string) => void;
  savePathDiagnosis: (result: PathDiagnosisResult) => void;
  clearPathDiagnosis: () => void;
  markKoanCompleted: (koanId: string) => void;
  markAlchemyCompleted: (alchemyId: string) => void;
  saveConstitutionResult: (res: ConstitutionResult) => void;
  clearConstitutionResult: () => void;
  markResonanceAudioExplored: () => void;
  toggleTheme: () => void;
  exportPracticeData: () => string;
  importPracticeData: (raw: string) => ImportResult;
  exportNotesMarkdown: () => string;
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  drawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
  syncOpen: boolean;
  setSyncOpen: (open: boolean) => void;
  syncState: SyncUIState;
  connectCloudSync: (
    spaceName: string,
    passphrase: string,
    includeAiConfig: boolean,
  ) => Promise<ImportResult>;
  syncCloudNow: () => Promise<ImportResult>;
  disconnectCloudSync: () => void;
  setCloudIncludeAiConfig: (enabled: boolean) => void;
  deleteCloudVault: () => Promise<ImportResult>;
}

const STORAGE_KEY = 'daoshu_practice_state_v1';
const THEME_KEY = 'daoshu_theme';

const DEFAULT_STATE: PracticeState = {
  completedMasters: [],
  completedClassics: [],
  completedProgramDays: [],
  bookmarkedMasters: [],
  bookmarkedTerms: [],
  bookmarkedQuotes: [],
  notes: {},
  readingAnnotations: {},
  practiceLogs: [],
  solvedScenarios: [],
  pathDiagnosis: null,
  completedKoans: [],
  completedAlchemy: [],
  constitutionResult: null,
  exploredResonanceAudio: false,
  theme: 'light',
};

function formatLocalDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function computeStreakDays(logs: PracticeSessionLog[]): number {
  if (logs.length === 0) return 0;
  const dateSet = new Set(logs.map((l) => l.date));
  const cursor = new Date();
  const todayStr = formatLocalDate(cursor);
  if (!dateSet.has(todayStr)) {
    cursor.setDate(cursor.getDate() - 1);
    if (!dateSet.has(formatLocalDate(cursor))) return 0;
  }
  let streak = 0;
  while (dateSet.has(formatLocalDate(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

const PracticeContext = createContext<PracticeContextValue | null>(null);

export const PracticeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PracticeState>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const savedTheme = localStorage.getItem(THEME_KEY);
      const parsed = raw ? (JSON.parse(raw) as Partial<PracticeState>) : {};
      return {
        completedMasters: Array.isArray(parsed.completedMasters) ? parsed.completedMasters : [],
        completedClassics: Array.isArray(parsed.completedClassics) ? parsed.completedClassics : [],
        completedProgramDays: Array.isArray(parsed.completedProgramDays)
          ? parsed.completedProgramDays
          : [],
        bookmarkedMasters: Array.isArray(parsed.bookmarkedMasters) ? parsed.bookmarkedMasters : [],
        bookmarkedTerms: Array.isArray(parsed.bookmarkedTerms) ? parsed.bookmarkedTerms : [],
        bookmarkedQuotes: Array.isArray(parsed.bookmarkedQuotes) ? parsed.bookmarkedQuotes : [],
        notes: parsed.notes && typeof parsed.notes === 'object' ? parsed.notes : {},
        readingAnnotations:
          parsed.readingAnnotations && typeof parsed.readingAnnotations === 'object'
            ? parsed.readingAnnotations
            : {},
        practiceLogs: Array.isArray(parsed.practiceLogs) ? parsed.practiceLogs : [],
        solvedScenarios: Array.isArray(parsed.solvedScenarios) ? parsed.solvedScenarios : [],
        pathDiagnosis:
          parsed.pathDiagnosis && typeof parsed.pathDiagnosis === 'object'
            ? parsed.pathDiagnosis
            : null,
        completedKoans: Array.isArray(parsed.completedKoans) ? parsed.completedKoans : [],
        completedAlchemy: Array.isArray(parsed.completedAlchemy) ? parsed.completedAlchemy : [],
        constitutionResult:
          parsed.constitutionResult &&
          typeof parsed.constitutionResult === 'object' &&
          typeof (parsed.constitutionResult as ConstitutionResult).tcmPrimary === 'string' &&
          typeof (parsed.constitutionResult as ConstitutionResult).doshaPrimary === 'string'
            ? (parsed.constitutionResult as ConstitutionResult)
            : null,
        exploredResonanceAudio: Boolean(parsed.exploredResonanceAudio),
        theme: savedTheme === 'dark' ? 'dark' : 'light',
      };
    } catch {
      return DEFAULT_STATE;
    }
  });

  const [searchOpen, setSearchOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [syncOpen, setSyncOpen] = useState(false);

  const [syncProfile, setSyncProfile] = useState<SyncProfile | null>(() => loadSyncProfile());
  const [syncStatus, setSyncStatus] = useState<SyncStatus>(() =>
    loadSyncProfile() ? 'idle' : 'disconnected',
  );
  const [syncError, setSyncError] = useState<string | null>(null);

  const stateRef = useRef<PracticeState>(state);
  const syncProfileRef = useRef<SyncProfile | null>(syncProfile);
  const isHydratingRef = useRef(false);
  const isSyncingRef = useRef(false);
  const hasMountedRef = useRef(false);
  const debounceTimerRef = useRef<number | null>(null);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  useEffect(() => {
    syncProfileRef.current = syncProfile;
  }, [syncProfile]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      localStorage.setItem(THEME_KEY, state.theme);
    } catch {
      // ignore storage errors
    }
    if (state.theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [state]);

  const performSyncWithProfile = useCallback(async (profile: SyncProfile): Promise<ImportResult> => {
    if (isSyncingRef.current) {
      return { ok: false, message: '同步正在进行中，请稍候。' };
    }
    isSyncingRef.current = true;
    setSyncStatus('syncing');
    setSyncError(null);
    try {
      const result = await syncDaoShuVault(profile, stateRef.current);
      const updatedProfile: SyncProfile = {
        ...profile,
        lastRevision: result.revision,
        lastSyncedAt: result.updatedAt,
      };
      saveSyncProfile(updatedProfile);
      setSyncProfile(updatedProfile);
      syncProfileRef.current = updatedProfile;

      isHydratingRef.current = true;
      setState(result.mergedPracticeState);
      stateRef.current = result.mergedPracticeState;
      window.setTimeout(() => {
        isHydratingRef.current = false;
      }, 0);

      setSyncStatus('synced');
      const aiNote = result.appliedRemoteAiConfig ? '（已同步远端 AI 配置）' : '';
      return {
        ok: true,
        message: result.pushed
          ? `同步完成（v${result.revision}），全部 8 大档案已无损合并并上传${aiNote}。`
          : `已是最新（v${result.revision}），已无损拉取并合并云端档案${aiNote}。`,
      };
    } catch (err) {
      const msg = err instanceof Error ? err.message : '云同步失败，请稍后重试。';
      setSyncStatus('error');
      setSyncError(msg);
      return { ok: false, message: msg };
    } finally {
      isSyncingRef.current = false;
    }
  }, []);

  const scheduleDebouncedSync = useCallback(() => {
    if (isHydratingRef.current) return;
    if (!syncProfileRef.current) return;
    if (debounceTimerRef.current !== null) {
      window.clearTimeout(debounceTimerRef.current);
    }
    debounceTimerRef.current = window.setTimeout(() => {
      debounceTimerRef.current = null;
      if (syncProfileRef.current && !isSyncingRef.current) {
        void performSyncWithProfile(syncProfileRef.current);
      }
    }, 2500);
  }, [performSyncWithProfile]);

  const connectCloudSync = useCallback(
    async (
      spaceName: string,
      passphrase: string,
      includeAiConfig: boolean,
    ): Promise<ImportResult> => {
      setSyncStatus('syncing');
      setSyncError(null);
      try {
        const profile = await createSyncProfile(spaceName, passphrase, includeAiConfig);
        const res = await performSyncWithProfile(profile);
        if (!res.ok) {
          setSyncStatus('disconnected');
          setSyncProfile(null);
          syncProfileRef.current = null;
          clearSyncProfile();
        }
        return res;
      } catch (err) {
        const msg = err instanceof Error ? err.message : '连接云同步失败。';
        setSyncStatus('disconnected');
        setSyncError(msg);
        return { ok: false, message: msg };
      }
    },
    [performSyncWithProfile],
  );

  const syncCloudNow = useCallback(async (): Promise<ImportResult> => {
    const profile = syncProfileRef.current;
    if (!profile) {
      return { ok: false, message: '尚未连接云同步空间。' };
    }
    return performSyncWithProfile(profile);
  }, [performSyncWithProfile]);

  const disconnectCloudSync = useCallback(() => {
    if (debounceTimerRef.current !== null) {
      window.clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }
    clearSyncProfile();
    setSyncProfile(null);
    syncProfileRef.current = null;
    setSyncStatus('disconnected');
    setSyncError(null);
  }, []);

  const setCloudIncludeAiConfig = useCallback((enabled: boolean) => {
    setSyncProfile((prev) => {
      if (!prev) return null;
      const next = { ...prev, includeAiConfig: enabled };
      saveSyncProfile(next);
      syncProfileRef.current = next;
      return next;
    });
  }, []);

  const deleteCloudVault = useCallback(async (): Promise<ImportResult> => {
    const profile = syncProfileRef.current;
    if (!profile) {
      return { ok: false, message: '尚未连接云同步空间。' };
    }
    setSyncStatus('syncing');
    setSyncError(null);
    try {
      await deleteRemoteDaoShuVault(profile);
      clearSyncProfile();
      setSyncProfile(null);
      syncProfileRef.current = null;
      setSyncStatus('disconnected');
      return { ok: true, message: '已删除云端密文副本并断开本机连接，本地数据完整保留。' };
    } catch (err) {
      const msg = err instanceof Error ? err.message : '删除云端副本失败。';
      setSyncStatus('error');
      setSyncError(msg);
      return { ok: false, message: msg };
    }
  }, []);

  // Auto-pull once on mount if connected
  useEffect(() => {
    if (syncProfileRef.current) {
      void performSyncWithProfile(syncProfileRef.current);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Auto-push debounced 2.5s after PracticeState changes
  useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      return;
    }
    scheduleDebouncedSync();
  }, [state, scheduleDebouncedSync]);

  // Listen to independent storage components (SRS, Feynman, WeeklyReview, Routines, BioLab, CustomClassics)
  useEffect(() => {
    const onLocalMutated = () => scheduleDebouncedSync();
    window.addEventListener(LOCAL_MUTATED_EVENT, onLocalMutated);
    return () => {
      window.removeEventListener(LOCAL_MUTATED_EVENT, onLocalMutated);
      if (debounceTimerRef.current !== null) {
        window.clearTimeout(debounceTimerRef.current);
        debounceTimerRef.current = null;
      }
    };
  }, [scheduleDebouncedSync]);

  // Auto-pull when returning to tab if >= 30s since last sync
  useEffect(() => {
    const onVisibility = () => {
      if (document.visibilityState !== 'visible') return;
      const profile = syncProfileRef.current;
      if (!profile || isSyncingRef.current) return;
      const elapsed = Date.now() - (profile.lastSyncedAt ?? 0);
      if (elapsed >= 30000) {
        void performSyncWithProfile(profile);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [performSyncWithProfile]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setSearchOpen(false);
        setDrawerOpen(false);
        setSyncOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const toggleInList = (list: string[], id: string) =>
    list.includes(id) ? list.filter((x) => x !== id) : [...list, id];

  const toggleMasterComplete = useCallback((id: string) => {
    setState((s) => ({
      ...s,
      completedMasters: toggleInList(s.completedMasters, id),
    }));
  }, []);

  const toggleClassicComplete = useCallback((id: string) => {
    setState((s) => ({
      ...s,
      completedClassics: toggleInList(s.completedClassics, id),
    }));
  }, []);

  const toggleProgramDay = useCallback((dayKey: string) => {
    setState((s) => ({
      ...s,
      completedProgramDays: toggleInList(s.completedProgramDays, dayKey),
    }));
  }, []);

  const toggleMasterBookmark = useCallback((id: string) => {
    setState((s) => ({
      ...s,
      bookmarkedMasters: toggleInList(s.bookmarkedMasters, id),
    }));
  }, []);

  const toggleTermBookmark = useCallback((id: string) => {
    setState((s) => ({
      ...s,
      bookmarkedTerms: toggleInList(s.bookmarkedTerms, id),
    }));
  }, []);

  const toggleQuoteBookmark = useCallback((quote: QuoteBookmark) => {
    setState((s) => ({
      ...s,
      bookmarkedQuotes: s.bookmarkedQuotes.some((q) => q.id === quote.id)
        ? s.bookmarkedQuotes.filter((q) => q.id !== quote.id)
        : [quote, ...s.bookmarkedQuotes],
    }));
  }, []);

  const saveNote = useCallback((key: string, text: string) => {
    setState((s) => {
      const next = { ...s.notes };
      if (text.trim() === '') {
        delete next[key];
      } else {
        next[key] = { text, updatedAt: Date.now() };
      }
      return { ...s, notes: next };
    });
  }, []);

  const saveReadingAnnotation = useCallback((annotationKey: string, text: string) => {
    setState((s) => {
      const next = { ...s.readingAnnotations };
      if (text.trim() === '') {
        delete next[annotationKey];
      } else {
        next[annotationKey] = { text, updatedAt: Date.now() };
      }
      return { ...s, readingAnnotations: next };
    });
  }, []);

  const addPracticeLog = useCallback((input: AddPracticeLogInput) => {
    const now = input.timestamp ?? Date.now();
    const log: PracticeSessionLog = {
      id: `log_${now}_${Math.random().toString(36).slice(2, 7)}`,
      date: input.date ?? formatLocalDate(new Date(now)),
      timestamp: now,
      type: input.type,
      durationMinutes: Math.max(1, Math.round(input.durationMinutes)),
      patternId: input.patternId,
      traditionId: input.traditionId,
      note: input.note?.trim() || undefined,
    };
    setState((s) => ({
      ...s,
      practiceLogs: [log, ...s.practiceLogs],
    }));
  }, []);

  const deletePracticeLog = useCallback((logId: string) => {
    setState((s) => ({
      ...s,
      practiceLogs: s.practiceLogs.filter((l) => l.id !== logId),
    }));
  }, []);

  const markScenarioSolved = useCallback((scenarioId: string) => {
    setState((s) => ({
      ...s,
      solvedScenarios: s.solvedScenarios.includes(scenarioId)
        ? s.solvedScenarios
        : [...s.solvedScenarios, scenarioId],
    }));
  }, []);

  const savePathDiagnosis = useCallback((result: PathDiagnosisResult) => {
    setState((s) => ({
      ...s,
      pathDiagnosis: result,
    }));
  }, []);

  const clearPathDiagnosis = useCallback(() => {
    setState((s) => ({
      ...s,
      pathDiagnosis: null,
    }));
  }, []);

  const markKoanCompleted = useCallback((koanId: string) => {
    setState((s) => ({
      ...s,
      completedKoans: s.completedKoans.includes(koanId)
        ? s.completedKoans
        : [...s.completedKoans, koanId],
    }));
  }, []);

  const markAlchemyCompleted = useCallback((alchemyId: string) => {
    setState((s) => ({
      ...s,
      completedAlchemy: s.completedAlchemy.includes(alchemyId)
        ? s.completedAlchemy
        : [...s.completedAlchemy, alchemyId],
    }));
  }, []);

  const saveConstitutionResult = useCallback((res: ConstitutionResult) => {
    setState((s) => ({
      ...s,
      constitutionResult: res,
    }));
  }, []);

  const clearConstitutionResult = useCallback(() => {
    setState((s) => ({
      ...s,
      constitutionResult: null,
    }));
  }, []);

  const markResonanceAudioExplored = useCallback(() => {
    setState((s) => (s.exploredResonanceAudio ? s : { ...s, exploredResonanceAudio: true }));
  }, []);

  const toggleTheme = useCallback(() => {
    setState((s) => ({
      ...s,
      theme: s.theme === 'dark' ? 'light' : 'dark',
    }));
  }, []);

  const totalMinutes = useMemo(
    () => state.practiceLogs.reduce((sum, l) => sum + (Number(l.durationMinutes) || 0), 0),
    [state.practiceLogs],
  );

  const streakDays = useMemo(() => computeStreakDays(state.practiceLogs), [state.practiceLogs]);

  const exportPracticeData = useCallback(() => {
    return JSON.stringify(
      {
        app: 'daoshu-eastern-cultivation',
        version: '2.5',
        exportedAt: new Date().toISOString(),
        data: state,
      },
      null,
      2,
    );
  }, [state]);

  const importPracticeData = useCallback((raw: string): ImportResult => {
    try {
      const parsed = JSON.parse(raw) as Record<string, unknown>;
      const payload = (
        parsed && typeof parsed.data === 'object' && parsed.data !== null ? parsed.data : parsed
      ) as Record<string, unknown>;

      if (
        !Array.isArray(payload.completedMasters) &&
        !Array.isArray(payload.completedClassics) &&
        !Array.isArray(payload.completedProgramDays) &&
        !Array.isArray(payload.practiceLogs) &&
        !Array.isArray(payload.bookmarkedTerms) &&
        !Array.isArray(payload.completedKoans) &&
        !Array.isArray(payload.completedAlchemy) &&
        typeof payload.notes !== 'object'
      ) {
        return { ok: false, message: '备份文件格式无效：未找到有效的道枢修学数据字段。' };
      }

      const safeStringArr = (v: unknown) =>
        Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [];

      const safeQuotes = Array.isArray(payload.bookmarkedQuotes)
        ? payload.bookmarkedQuotes.filter(
            (q): q is QuoteBookmark =>
              Boolean(q) &&
              typeof q === 'object' &&
              typeof (q as QuoteBookmark).id === 'string' &&
              typeof (q as QuoteBookmark).text === 'string' &&
              typeof (q as QuoteBookmark).masterId === 'string',
          )
        : [];

      const safeNotes: Record<string, NoteRecord> = {};
      if (payload.notes && typeof payload.notes === 'object') {
        for (const [k, val] of Object.entries(payload.notes as Record<string, unknown>)) {
          if (val && typeof val === 'object' && typeof (val as NoteRecord).text === 'string') {
            safeNotes[k] = {
              text: (val as NoteRecord).text,
              updatedAt:
                typeof (val as NoteRecord).updatedAt === 'number'
                  ? (val as NoteRecord).updatedAt
                  : Date.now(),
            };
          }
        }
      }

      const safeAnnotations: Record<string, ReadingAnnotation> = {};
      if (payload.readingAnnotations && typeof payload.readingAnnotations === 'object') {
        for (const [k, val] of Object.entries(
          payload.readingAnnotations as Record<string, unknown>,
        )) {
          if (
            val &&
            typeof val === 'object' &&
            typeof (val as ReadingAnnotation).text === 'string'
          ) {
            safeAnnotations[k] = {
              text: (val as ReadingAnnotation).text,
              updatedAt:
                typeof (val as ReadingAnnotation).updatedAt === 'number'
                  ? (val as ReadingAnnotation).updatedAt
                  : Date.now(),
            };
          }
        }
      }

      const safeLogs: PracticeSessionLog[] = Array.isArray(payload.practiceLogs)
        ? payload.practiceLogs.filter(
            (l): l is PracticeSessionLog =>
              Boolean(l) &&
              typeof l === 'object' &&
              typeof (l as PracticeSessionLog).id === 'string' &&
              typeof (l as PracticeSessionLog).date === 'string' &&
              typeof (l as PracticeSessionLog).durationMinutes === 'number',
          )
        : [];

      const safeDiagnosis =
        payload.pathDiagnosis &&
        typeof payload.pathDiagnosis === 'object' &&
        typeof (payload.pathDiagnosis as PathDiagnosisResult).primaryTradition === 'string'
          ? (payload.pathDiagnosis as PathDiagnosisResult)
          : null;

      const safeConstitution =
        payload.constitutionResult &&
        typeof payload.constitutionResult === 'object' &&
        typeof (payload.constitutionResult as ConstitutionResult).tcmPrimary === 'string' &&
        typeof (payload.constitutionResult as ConstitutionResult).doshaPrimary === 'string' &&
        typeof (payload.constitutionResult as ConstitutionResult).doshaScores === 'object'
          ? (payload.constitutionResult as ConstitutionResult)
          : null;

      const nextState: PracticeState = {
        completedMasters: safeStringArr(payload.completedMasters),
        completedClassics: safeStringArr(payload.completedClassics),
        completedProgramDays: safeStringArr(payload.completedProgramDays),
        bookmarkedMasters: safeStringArr(payload.bookmarkedMasters),
        bookmarkedTerms: safeStringArr(payload.bookmarkedTerms),
        bookmarkedQuotes: safeQuotes,
        notes: safeNotes,
        readingAnnotations: safeAnnotations,
        practiceLogs: safeLogs,
        solvedScenarios: safeStringArr(payload.solvedScenarios),
        pathDiagnosis: safeDiagnosis,
        completedKoans: safeStringArr(payload.completedKoans),
        completedAlchemy: safeStringArr(payload.completedAlchemy),
        constitutionResult: safeConstitution,
        exploredResonanceAudio: Boolean(payload.exploredResonanceAudio),
        theme: payload.theme === 'dark' ? 'dark' : 'light',
      };

      setState(nextState);
      return {
        ok: true,
        message: `已恢复：${nextState.completedMasters.length} 位已修宗师、${nextState.completedClassics.length} 篇经典、${nextState.completedProgramDays.length} 个微课打卡日、${nextState.practiceLogs.length} 条实修打卡、${nextState.completedKoans.length} 场已参公案、${nextState.completedAlchemy.length} 项烦恼炼金、${Object.keys(nextState.notes).length} 篇随笔。`,
      };
    } catch {
      return { ok: false, message: 'JSON 解析失败，请确认选择的是正确的道枢备份文件。' };
    }
  }, []);

  const exportNotesMarkdown = useCallback(() => {
    const lines: string[] = [
      '# 道枢 · 东方生命科学修行笔记',
      '',
      `> 导出时间：${new Date().toLocaleString('zh-CN')}`,
      `> 修学进度：已修 ${state.completedMasters.length} 位宗师 ｜ 精读 ${state.completedClassics.length} 篇经典 ｜ 7 日微课完课 ${state.completedProgramDays.length} 天 ｜ 参究公案 ${state.completedKoans.length} 场 ｜ 烦恼炼金 ${state.completedAlchemy.length} 项 ｜ 累计实修 ${totalMinutes} 分钟（${state.practiceLogs.length} 次打卡）`,
      '',
      '---',
      '',
      '## 一、四教修学进度总览',
      '',
    ];

    TRADITIONS.forEach((tr) => {
      const done = tr.masterIds.filter((id) => state.completedMasters.includes(id)).length;
      lines.push(`- **${tr.name}**（${tr.subtitle}）：${done} / ${tr.masterIds.length}`);
    });

    if (state.pathDiagnosis) {
      const primary = TRADITIONS.find((t) => t.id === state.pathDiagnosis?.primaryTradition);
      const secondary = TRADITIONS.find((t) => t.id === state.pathDiagnosis?.secondaryTradition);
      lines.push(
        '',
        '## 二、修学路径诊断结果',
        '',
        `- 主契合法脉：**${primary?.name ?? state.pathDiagnosis.primaryTradition}**${
          secondary ? `（辅修推荐：${secondary.name}）` : ''
        }`,
      );
    }

    lines.push('', '## 三、近期实修打卡记录', '');
    if (state.practiceLogs.length === 0) {
      lines.push('_暂未记录实修打卡。可在「实修道场」完成调息或静坐后自动记录。_');
    } else {
      const typeLabel: Record<PracticeSessionLog['type'], string> = {
        meditation: '静坐止观',
        breathing: '调息吐纳',
        reading: '经典细读',
        contemplation: '日常观照',
      };
      state.practiceLogs.slice(0, 30).forEach((l) => {
        lines.push(
          `- \`${l.date}\` **${typeLabel[l.type]}** · ${l.durationMinutes} 分钟${l.note ? ` —— ${l.note}` : ''}`,
        );
      });
    }

    if (state.completedProgramDays.length > 0) {
      lines.push('', '### 7 日进阶微课完课记录', '');
      state.completedProgramDays.forEach((key) => {
        const [progId, day] = key.split('::');
        lines.push(`- \`${progId}\` · 第 ${day} 日已完课`);
      });
    }

    const noteEntries = Object.entries(state.notes);
    lines.push('', '## 四、宗师研习随笔', '');
    if (noteEntries.length === 0) {
      lines.push('_暂未撰写随笔。可在任意宗师学习页底部记录体悟。_');
    } else {
      noteEntries.forEach(([mid, n]) => {
        const m = MASTER_MAP[mid];
        lines.push(`### ${m ? `${m.name}（${m.title}）` : mid}`);
        lines.push('');
        lines.push(n.text.trim());
        lines.push('');
      });
    }

    lines.push('## 五、收藏的原典法语', '');
    if (state.bookmarkedQuotes.length === 0) {
      lines.push('_暂未收藏法语金句。_');
    } else {
      state.bookmarkedQuotes.forEach((q) => {
        lines.push(`> “${q.text}”`);
        lines.push(`> —— ${q.masterName}《${q.source}》`);
        lines.push('');
      });
    }

    lines.push('## 六、收藏的修行与生命科学术语', '');
    if (state.bookmarkedTerms.length === 0) {
      lines.push('_暂未收藏术语。_');
    } else {
      state.bookmarkedTerms.forEach((tid) => {
        const t = GLOSSARY_MAP[tid];
        if (!t) return;
        lines.push(`- **${t.term}**（\`${t.original}\` · ${t.language}）：${t.definition}`);
      });
    }

    const annEntries = Object.entries(state.readingAnnotations);
    lines.push('', '## 七、经典细读批注', '');
    if (annEntries.length === 0) {
      lines.push('_暂未撰写经典细读批注。_');
    } else {
      annEntries.forEach(([key, ann]) => {
        const [cid, pid] = key.split('::');
        const ch = CLASSIC_MAP[cid];
        const label = ch ? `《${ch.workTitle}》· ${ch.title}（${pid}）` : `${cid}（${pid}）`;
        lines.push(`### ${label}`);
        lines.push('');
        lines.push(ann.text.trim());
        lines.push('');
      });
    }

    lines.push('', '## 八、雅集共振与心境实验（V2.5）', '');
    lines.push(`- 已参公案：${state.completedKoans.length} 场`);
    lines.push(`- 烦恼炼金术完成：${state.completedAlchemy.length} 项`);
    lines.push(`- 五音共鸣探索：${state.exploredResonanceAudio ? '已聆听' : '尚未探索'}`);
    if (state.constitutionResult) {
      lines.push(
        `- 体质双自测：中医主质 \`${state.constitutionResult.tcmPrimary}\`${
          state.constitutionResult.tcmSecondary
            ? `（辅质 \`${state.constitutionResult.tcmSecondary}\`）`
            : ''
        } ｜ 阿育吠陀主导 \`${state.constitutionResult.doshaPrimary}\`（Vata ${state.constitutionResult.doshaScores.vata ?? 0}% / Pitta ${state.constitutionResult.doshaScores.pitta ?? 0}% / Kapha ${state.constitutionResult.doshaScores.kapha ?? 0}%）`,
      );
    }

    return lines.join('\n') + '\n';
  }, [state, totalMinutes]);

  return (
    <PracticeContext.Provider
      value={{
        ...state,
        totalMinutes,
        streakDays,
        toggleMasterComplete,
        toggleClassicComplete,
        toggleProgramDay,
        toggleMasterBookmark,
        toggleTermBookmark,
        toggleQuoteBookmark,
        saveNote,
        saveReadingAnnotation,
        addPracticeLog,
        deletePracticeLog,
        markScenarioSolved,
        savePathDiagnosis,
        clearPathDiagnosis,
        markKoanCompleted,
        markAlchemyCompleted,
        saveConstitutionResult,
        clearConstitutionResult,
        markResonanceAudioExplored,
        toggleTheme,
        exportPracticeData,
        importPracticeData,
        exportNotesMarkdown,
        searchOpen,
        setSearchOpen,
        drawerOpen,
        setDrawerOpen,
        syncOpen,
        setSyncOpen,
        syncState: {
          status: syncStatus,
          spaceName: syncProfile?.spaceName ?? '',
          lastSyncedAt: syncProfile?.lastSyncedAt ?? null,
          lastRevision: syncProfile?.lastRevision ?? 0,
          error: syncError,
          includeAiConfig: syncProfile?.includeAiConfig ?? false,
        },
        connectCloudSync,
        syncCloudNow,
        disconnectCloudSync,
        setCloudIncludeAiConfig,
        deleteCloudVault,
      }}
    >
      {children}
    </PracticeContext.Provider>
  );
};

export function usePractice(): PracticeContextValue {
  const ctx = useContext(PracticeContext);
  if (!ctx) throw new Error('usePractice must be used within PracticeProvider');
  return ctx;
}
