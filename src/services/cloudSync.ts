import type {
  ClassicChapter,
  NoteRecord,
  PathDiagnosisResult,
  PracticeSessionLog,
  QuoteBookmark,
  ReadingAnnotation,
} from '../types/cultivation';
import type { ConstitutionResult } from '../data/constitution';

export const DEFAULT_SYNC_ENDPOINT = 'https://wisdom-sync.shuhai-math.workers.dev';
export const SYNC_PROFILE_KEY = 'daoshu_sync_profile_v1';
export const APP_ID = 'daoshu';

export const DAOSHU_STORAGE_KEYS = {
  practiceState: 'daoshu_practice_state_v1',
  theme: 'daoshu_theme',
  weeklyReview: 'daoshu_weekly_review_v1',
  srsCards: 'daoshu_srs_cards_v1',
  feynmanRecords: 'daoshu_feynman_records_v1',
  customRoutines: 'daoshu_custom_routines_v1',
  bioExperiments: 'daoshu_bio_experiments_v1',
  customClassics: 'daoshu_custom_classics_v1',
  readerViewMode: 'daoshu_reader_view_mode_v1',
  aiConfig: 'daoshu_ai_config_v1',
} as const;

export const SYNC_HYDRATED_EVENT = 'daoshu-sync-hydrated';
export const LOCAL_MUTATED_EVENT = 'daoshu-local-mutated';

const PBKDF2_ITERATIONS = 210000;
const MAX_CONFLICT_RETRIES = 3;

export type SyncStatus = 'disconnected' | 'idle' | 'syncing' | 'synced' | 'error';

export interface SyncProfile {
  endpoint: string;
  spaceName: string;
  vaultId: string;
  authProof: string;
  encKeyJwk: JsonWebKey;
  deviceId: string;
  includeAiConfig: boolean;
  lastRevision: number;
  lastSyncedAt: number | null;
}

export interface DaoShuPracticeStatePayload {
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

export interface DaoShuWeeklyReviewPayload {
  mode: 'offline' | 'ai';
  content: string;
  createdAt: number;
  dateLabel: string;
  model?: string;
}

export interface DaoShuSrsRecordPayload {
  intervalDays: number;
  repetitions: number;
  nextDueAt: number;
  lastRating: 'hard' | 'good' | 'easy';
}

export interface DaoShuFeynmanRecordPayload {
  answer?: string;
  draft?: string;
  completed?: boolean;
  updatedAt?: number;
  [key: string]: unknown;
}

export interface DaoShuBioExperimentsPayload {
  bpmSessions: Array<{ id: string; timestamp?: number; [key: string]: unknown }>;
  boltRecords: Array<{ id: string; timestamp?: number; [key: string]: unknown }>;
  focusRecords: Array<{ id: string; timestamp?: number; [key: string]: unknown }>;
}

export interface DaoShuSnapshot {
  schemaVersion: 1;
  app: 'daoshu';
  exportedAt: number;
  practiceState: DaoShuPracticeStatePayload;
  weeklyReview: DaoShuWeeklyReviewPayload | null;
  srsCards: Record<string, DaoShuSrsRecordPayload>;
  feynmanRecords: Record<string, DaoShuFeynmanRecordPayload>;
  customRoutines: Array<{ id: string; [key: string]: unknown }> | null;
  bioExperiments: DaoShuBioExperimentsPayload;
  customClassics: ClassicChapter[];
  readerViewMode: 'single' | 'split';
  aiConfig?: Record<string, unknown> | null;
}

export interface RemoteVaultRecord {
  version: number;
  revision: number;
  updatedAt: number;
  deviceId: string;
  iv: string;
  ciphertext: string;
}

export interface SyncResult {
  revision: number;
  updatedAt: number;
  pushed: boolean;
  mergedPracticeState: DaoShuPracticeStatePayload;
  appliedRemoteAiConfig: boolean;
}

export function notifyDaoShuLocalMutated(): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new Event(LOCAL_MUTATED_EVENT));
}

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

function base64ToBytes(b64: string): Uint8Array {
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function toArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  return copy.buffer;
}

async function sha256Bytes(text: string): Promise<Uint8Array> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return new Uint8Array(digest);
}

function randomDeviceId(): string {
  if (typeof crypto.randomUUID === 'function') {
    return `dev_${crypto.randomUUID()}`;
  }
  const arr = crypto.getRandomValues(new Uint8Array(12));
  return `dev_${bytesToHex(arr)}`;
}

export function normalizeSpaceName(spaceName: string): string {
  return spaceName.trim().toLowerCase();
}

export function validateSyncInputs(spaceName: string, passphrase: string): string | null {
  const normalized = normalizeSpaceName(spaceName);
  if (normalized.length < 4 || normalized.length > 64) {
    return '同步空间名长度需在 4 到 64 个字符之间。';
  }
  if (passphrase.length < 8) {
    return '同步口令长度至少需要 8 位字符。';
  }
  return null;
}

export async function deriveSyncCredentials(
  spaceName: string,
  passphrase: string,
  appId: string = APP_ID,
): Promise<{
  normalizedSpace: string;
  vaultId: string;
  authProof: string;
  encKeyJwk: JsonWebKey;
}> {
  const normalizedSpace = normalizeSpaceName(spaceName);
  const vaultBytes = await sha256Bytes(`wisdom-sync-v1:vault:${appId}:${normalizedSpace}`);
  const saltBytes = await sha256Bytes(`wisdom-sync-v1:salt:${appId}:${normalizedSpace}`);

  const baseKey = await crypto.subtle.importKey(
    'raw',
    toArrayBuffer(new TextEncoder().encode(passphrase)),
    'PBKDF2',
    false,
    ['deriveBits'],
  );

  const derivedBits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: toArrayBuffer(saltBytes),
      iterations: PBKDF2_ITERATIONS,
      hash: 'SHA-256',
    },
    baseKey,
    512,
  );

  const derivedBytes = new Uint8Array(derivedBits);
  const encKeyRaw = derivedBytes.slice(0, 32);
  const authRaw = derivedBytes.slice(32, 64);

  const encKey = await crypto.subtle.importKey(
    'raw',
    toArrayBuffer(encKeyRaw),
    { name: 'AES-GCM', length: 256 },
    true,
    ['encrypt', 'decrypt'],
  );
  const encKeyJwk = await crypto.subtle.exportKey('jwk', encKey);
  const authDigest = await crypto.subtle.digest('SHA-256', toArrayBuffer(authRaw));

  return {
    normalizedSpace,
    vaultId: bytesToHex(vaultBytes),
    authProof: bytesToHex(new Uint8Array(authDigest)),
    encKeyJwk,
  };
}

export async function encryptPayload(
  payload: unknown,
  encKeyJwk: JsonWebKey,
): Promise<{ iv: string; ciphertext: string }> {
  const key = await crypto.subtle.importKey(
    'jwk',
    encKeyJwk,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt'],
  );
  const ivBytes = crypto.getRandomValues(new Uint8Array(12));
  const plainBytes = new TextEncoder().encode(JSON.stringify(payload));
  const cipherBuffer = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv: toArrayBuffer(ivBytes) },
    key,
    toArrayBuffer(plainBytes),
  );
  return {
    iv: bytesToBase64(ivBytes),
    ciphertext: bytesToBase64(new Uint8Array(cipherBuffer)),
  };
}

export async function decryptPayload<T>(
  iv: string,
  ciphertext: string,
  encKeyJwk: JsonWebKey,
): Promise<T> {
  const key = await crypto.subtle.importKey(
    'jwk',
    encKeyJwk,
    { name: 'AES-GCM', length: 256 },
    false,
    ['decrypt'],
  );
  try {
    const plainBuffer = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: toArrayBuffer(base64ToBytes(iv)) },
      key,
      toArrayBuffer(base64ToBytes(ciphertext)),
    );
    const text = new TextDecoder().decode(plainBuffer);
    return JSON.parse(text) as T;
  } catch {
    throw new Error('无法解密云端密文：同步口令不匹配或数据已损坏。');
  }
}

export function loadSyncProfile(): SyncProfile | null {
  try {
    const raw = localStorage.getItem(SYNC_PROFILE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SyncProfile>;
    if (
      typeof parsed.endpoint !== 'string' ||
      typeof parsed.spaceName !== 'string' ||
      typeof parsed.vaultId !== 'string' ||
      typeof parsed.authProof !== 'string' ||
      !parsed.encKeyJwk ||
      typeof parsed.deviceId !== 'string'
    ) {
      return null;
    }
    return {
      endpoint: parsed.endpoint || DEFAULT_SYNC_ENDPOINT,
      spaceName: parsed.spaceName,
      vaultId: parsed.vaultId,
      authProof: parsed.authProof,
      encKeyJwk: parsed.encKeyJwk,
      deviceId: parsed.deviceId,
      includeAiConfig: Boolean(parsed.includeAiConfig),
      lastRevision: typeof parsed.lastRevision === 'number' ? parsed.lastRevision : 0,
      lastSyncedAt: typeof parsed.lastSyncedAt === 'number' ? parsed.lastSyncedAt : null,
    };
  } catch {
    return null;
  }
}

export function saveSyncProfile(profile: SyncProfile): void {
  try {
    localStorage.setItem(SYNC_PROFILE_KEY, JSON.stringify(profile));
  } catch {
    // ignore storage errors
  }
}

export function clearSyncProfile(): void {
  try {
    localStorage.removeItem(SYNC_PROFILE_KEY);
  } catch {
    // ignore storage errors
  }
}

export async function createSyncProfile(
  spaceName: string,
  passphrase: string,
  includeAiConfig: boolean,
  endpoint: string = DEFAULT_SYNC_ENDPOINT,
): Promise<SyncProfile> {
  const err = validateSyncInputs(spaceName, passphrase);
  if (err) throw new Error(err);
  const creds = await deriveSyncCredentials(spaceName, passphrase, APP_ID);
  return {
    endpoint: endpoint.replace(/\/+$/, ''),
    spaceName: creds.normalizedSpace,
    vaultId: creds.vaultId,
    authProof: creds.authProof,
    encKeyJwk: creds.encKeyJwk,
    deviceId: randomDeviceId(),
    includeAiConfig,
    lastRevision: 0,
    lastSyncedAt: null,
  };
}

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function captureDaoShuSnapshot(
  practiceState: DaoShuPracticeStatePayload,
  includeAiConfig: boolean,
): DaoShuSnapshot {
  const bioRaw = readJson<Partial<DaoShuBioExperimentsPayload>>(
    DAOSHU_STORAGE_KEYS.bioExperiments,
    {},
  );
  const routinesRaw = readJson<unknown>(DAOSHU_STORAGE_KEYS.customRoutines, null);
  const customClassicsRaw = readJson<unknown>(DAOSHU_STORAGE_KEYS.customClassics, []);
  const srsRaw = readJson<unknown>(DAOSHU_STORAGE_KEYS.srsCards, {});
  const feynmanRaw = readJson<unknown>(DAOSHU_STORAGE_KEYS.feynmanRecords, {});
  const weeklyRaw = readJson<DaoShuWeeklyReviewPayload | null>(
    DAOSHU_STORAGE_KEYS.weeklyReview,
    null,
  );
  const viewModeRaw =
    typeof localStorage !== 'undefined'
      ? localStorage.getItem(DAOSHU_STORAGE_KEYS.readerViewMode)
      : null;

  return {
    schemaVersion: 1,
    app: 'daoshu',
    exportedAt: Date.now(),
    practiceState,
    weeklyReview: weeklyRaw && typeof weeklyRaw.content === 'string' ? weeklyRaw : null,
    srsCards:
      srsRaw && typeof srsRaw === 'object'
        ? (srsRaw as Record<string, DaoShuSrsRecordPayload>)
        : {},
    feynmanRecords:
      feynmanRaw && typeof feynmanRaw === 'object'
        ? (feynmanRaw as Record<string, DaoShuFeynmanRecordPayload>)
        : {},
    customRoutines: Array.isArray(routinesRaw)
      ? (routinesRaw as Array<{ id: string; [key: string]: unknown }>)
      : null,
    bioExperiments: {
      bpmSessions: Array.isArray(bioRaw.bpmSessions) ? bioRaw.bpmSessions : [],
      boltRecords: Array.isArray(bioRaw.boltRecords) ? bioRaw.boltRecords : [],
      focusRecords: Array.isArray(bioRaw.focusRecords) ? bioRaw.focusRecords : [],
    },
    customClassics: Array.isArray(customClassicsRaw)
      ? (customClassicsRaw as ClassicChapter[])
      : [],
    readerViewMode: viewModeRaw === 'split' ? 'split' : 'single',
    ...(includeAiConfig
      ? { aiConfig: readJson<Record<string, unknown> | null>(DAOSHU_STORAGE_KEYS.aiConfig, null) }
      : {}),
  };
}

function uniqueStrings(a: string[] | undefined, b: string[] | undefined): string[] {
  const set = new Set<string>();
  if (Array.isArray(a)) for (const x of a) if (typeof x === 'string') set.add(x);
  if (Array.isArray(b)) for (const x of b) if (typeof x === 'string') set.add(x);
  return Array.from(set);
}

function mergeById<T extends { id: string }>(
  localArr: T[] | undefined,
  remoteArr: T[] | undefined,
  sortDescTimestamp?: boolean,
): T[] {
  const map = new Map<string, T>();
  if (Array.isArray(remoteArr)) {
    for (const item of remoteArr) {
      if (item && typeof item.id === 'string') map.set(item.id, item);
    }
  }
  if (Array.isArray(localArr)) {
    for (const item of localArr) {
      if (item && typeof item.id === 'string') map.set(item.id, item);
    }
  }
  const merged = Array.from(map.values());
  if (sortDescTimestamp) {
    merged.sort((a, b) => {
      const ta = Number((a as Record<string, unknown>).timestamp) || 0;
      const tb = Number((b as Record<string, unknown>).timestamp) || 0;
      return tb - ta;
    });
  }
  return merged;
}

function mergeTimestampMap<T extends { updatedAt?: number }>(
  localMap: Record<string, T> | undefined,
  remoteMap: Record<string, T> | undefined,
): Record<string, T> {
  const out: Record<string, T> = {};
  const keys = new Set([
    ...Object.keys(remoteMap && typeof remoteMap === 'object' ? remoteMap : {}),
    ...Object.keys(localMap && typeof localMap === 'object' ? localMap : {}),
  ]);
  for (const key of keys) {
    const l = localMap?.[key];
    const r = remoteMap?.[key];
    if (l && !r) out[key] = l;
    else if (!l && r) out[key] = r;
    else if (l && r) {
      out[key] = (Number(l.updatedAt) || 0) >= (Number(r.updatedAt) || 0) ? l : r;
    }
  }
  return out;
}

function mergeSrsMap(
  localMap: Record<string, DaoShuSrsRecordPayload> | undefined,
  remoteMap: Record<string, DaoShuSrsRecordPayload> | undefined,
): Record<string, DaoShuSrsRecordPayload> {
  const out: Record<string, DaoShuSrsRecordPayload> = {};
  const keys = new Set([
    ...Object.keys(remoteMap && typeof remoteMap === 'object' ? remoteMap : {}),
    ...Object.keys(localMap && typeof localMap === 'object' ? localMap : {}),
  ]);
  for (const key of keys) {
    const l = localMap?.[key];
    const r = remoteMap?.[key];
    if (l && !r) out[key] = l;
    else if (!l && r) out[key] = r;
    else if (l && r) {
      const lRep = Number(l.repetitions) || 0;
      const rRep = Number(r.repetitions) || 0;
      if (lRep !== rRep) {
        out[key] = lRep > rRep ? l : r;
      } else {
        out[key] = (Number(l.nextDueAt) || 0) >= (Number(r.nextDueAt) || 0) ? l : r;
      }
    }
  }
  return out;
}

function canonicalStringify(value: unknown): string {
  if (value === null || typeof value !== 'object') {
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) {
    return `[${value.map((v) => canonicalStringify(v)).join(',')}]`;
  }
  const obj = value as Record<string, unknown>;
  const keys = Object.keys(obj).sort();
  return `{${keys.map((k) => `${JSON.stringify(k)}:${canonicalStringify(obj[k])}`).join(',')}}`;
}

function pickLatestByField<T>(
  local: T | null | undefined,
  remote: T | null | undefined,
  field: keyof T,
): T | null {
  if (local && !remote) return local;
  if (!local && remote) return remote;
  if (!local && !remote) return null;
  const lt = Number(local![field]) || 0;
  const rt = Number(remote![field]) || 0;
  return lt >= rt ? local! : remote!;
}

export function mergeDaoShuSnapshots(
  local: DaoShuSnapshot,
  remote: DaoShuSnapshot,
  includeAiConfig: boolean,
): { merged: DaoShuSnapshot; changedFromRemote: boolean; appliedRemoteAiConfig: boolean } {
  const lp = local.practiceState;
  const rp = remote.practiceState;

  const mergedPracticeState: DaoShuPracticeStatePayload = {
    completedMasters: uniqueStrings(lp.completedMasters, rp.completedMasters),
    completedClassics: uniqueStrings(lp.completedClassics, rp.completedClassics),
    completedProgramDays: uniqueStrings(lp.completedProgramDays, rp.completedProgramDays),
    bookmarkedMasters: uniqueStrings(lp.bookmarkedMasters, rp.bookmarkedMasters),
    bookmarkedTerms: uniqueStrings(lp.bookmarkedTerms, rp.bookmarkedTerms),
    bookmarkedQuotes: mergeById(lp.bookmarkedQuotes, rp.bookmarkedQuotes),
    notes: mergeTimestampMap(lp.notes, rp.notes),
    readingAnnotations: mergeTimestampMap(lp.readingAnnotations, rp.readingAnnotations),
    practiceLogs: mergeById(lp.practiceLogs, rp.practiceLogs, true),
    solvedScenarios: uniqueStrings(lp.solvedScenarios, rp.solvedScenarios),
    pathDiagnosis: pickLatestByField(lp.pathDiagnosis, rp.pathDiagnosis, 'completedAt'),
    completedKoans: uniqueStrings(lp.completedKoans, rp.completedKoans),
    completedAlchemy: uniqueStrings(lp.completedAlchemy, rp.completedAlchemy),
    constitutionResult: pickLatestByField(
      lp.constitutionResult,
      rp.constitutionResult,
      'completedAt',
    ),
    exploredResonanceAudio: Boolean(lp.exploredResonanceAudio || rp.exploredResonanceAudio),
    theme: lp.theme === 'dark' ? 'dark' : rp.theme === 'dark' ? 'dark' : 'light',
  };

  const mergedWeeklyReview = pickLatestByField(local.weeklyReview, remote.weeklyReview, 'createdAt');
  const mergedSrs = mergeSrsMap(local.srsCards, remote.srsCards);
  const mergedFeynman = mergeTimestampMap(local.feynmanRecords, remote.feynmanRecords);

  let mergedRoutines: Array<{ id: string; [key: string]: unknown }> | null = null;
  if (local.customRoutines && remote.customRoutines) {
    mergedRoutines = mergeById(local.customRoutines, remote.customRoutines);
  } else {
    mergedRoutines = local.customRoutines ?? remote.customRoutines ?? null;
  }

  const mergedBio: DaoShuBioExperimentsPayload = {
    bpmSessions: mergeById(
      local.bioExperiments?.bpmSessions,
      remote.bioExperiments?.bpmSessions,
      true,
    ),
    boltRecords: mergeById(
      local.bioExperiments?.boltRecords,
      remote.bioExperiments?.boltRecords,
      true,
    ),
    focusRecords: mergeById(
      local.bioExperiments?.focusRecords,
      remote.bioExperiments?.focusRecords,
      true,
    ),
  };

  const mergedCustomClassics = mergeById(local.customClassics, remote.customClassics);
  const mergedViewMode: 'single' | 'split' =
    local.readerViewMode === 'split' || remote.readerViewMode === 'split' ? 'split' : 'single';

  let mergedAiConfig: Record<string, unknown> | null | undefined;
  let appliedRemoteAiConfig = false;
  if (includeAiConfig) {
    const localHasKey = Boolean(
      local.aiConfig && typeof local.aiConfig.apiKey === 'string' && local.aiConfig.apiKey.trim(),
    );
    const remoteHasKey = Boolean(
      remote.aiConfig && typeof remote.aiConfig.apiKey === 'string' && remote.aiConfig.apiKey.trim(),
    );
    if (localHasKey) {
      mergedAiConfig = local.aiConfig;
    } else if (remoteHasKey) {
      mergedAiConfig = remote.aiConfig;
      appliedRemoteAiConfig = true;
    } else {
      mergedAiConfig = local.aiConfig ?? remote.aiConfig ?? null;
    }
  } else if (remote.aiConfig !== undefined) {
    mergedAiConfig = remote.aiConfig;
  }

  const merged: DaoShuSnapshot = {
    schemaVersion: 1,
    app: 'daoshu',
    exportedAt: Date.now(),
    practiceState: mergedPracticeState,
    weeklyReview: mergedWeeklyReview,
    srsCards: mergedSrs,
    feynmanRecords: mergedFeynman,
    customRoutines: mergedRoutines,
    bioExperiments: mergedBio,
    customClassics: mergedCustomClassics,
    readerViewMode: mergedViewMode,
    ...(mergedAiConfig !== undefined ? { aiConfig: mergedAiConfig } : {}),
  };

  const comparable = (snap: DaoShuSnapshot) => ({
    practiceState: snap.practiceState,
    weeklyReview: snap.weeklyReview,
    srsCards: snap.srsCards,
    feynmanRecords: snap.feynmanRecords,
    customRoutines: snap.customRoutines,
    bioExperiments: snap.bioExperiments,
    customClassics: snap.customClassics,
    readerViewMode: snap.readerViewMode,
  });

  const dataChanged = canonicalStringify(comparable(merged)) !== canonicalStringify(comparable(remote));
  const aiChanged =
    includeAiConfig &&
    canonicalStringify(mergedAiConfig ?? null) !== canonicalStringify(remote.aiConfig ?? null);

  return {
    merged,
    changedFromRemote: dataChanged || aiChanged,
    appliedRemoteAiConfig,
  };
}

function applyDaoShuSnapshotToStorage(merged: DaoShuSnapshot, applyAiConfig: boolean): void {
  try {
    localStorage.setItem(DAOSHU_STORAGE_KEYS.practiceState, JSON.stringify(merged.practiceState));
    localStorage.setItem(DAOSHU_STORAGE_KEYS.theme, merged.practiceState.theme);
    if (merged.weeklyReview) {
      localStorage.setItem(DAOSHU_STORAGE_KEYS.weeklyReview, JSON.stringify(merged.weeklyReview));
    }
    localStorage.setItem(DAOSHU_STORAGE_KEYS.srsCards, JSON.stringify(merged.srsCards));
    localStorage.setItem(DAOSHU_STORAGE_KEYS.feynmanRecords, JSON.stringify(merged.feynmanRecords));
    if (merged.customRoutines) {
      localStorage.setItem(
        DAOSHU_STORAGE_KEYS.customRoutines,
        JSON.stringify(merged.customRoutines),
      );
    }
    localStorage.setItem(DAOSHU_STORAGE_KEYS.bioExperiments, JSON.stringify(merged.bioExperiments));
    localStorage.setItem(DAOSHU_STORAGE_KEYS.customClassics, JSON.stringify(merged.customClassics));
    localStorage.setItem(DAOSHU_STORAGE_KEYS.readerViewMode, merged.readerViewMode);
    if (applyAiConfig && merged.aiConfig) {
      localStorage.setItem(DAOSHU_STORAGE_KEYS.aiConfig, JSON.stringify(merged.aiConfig));
    }
  } catch {
    // ignore storage errors
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(SYNC_HYDRATED_EVENT));
  }
}

async function fetchVault(
  url: string,
  method: 'GET' | 'PUT' | 'DELETE',
  authProof: string,
  body?: unknown,
): Promise<Response> {
  try {
    return await fetch(url, {
      method,
      headers: {
        'X-Sync-Auth': authProof,
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error('无法连接至云同步服务，请检查网络或稍后再试。');
  }
}

export async function syncDaoShuVault(
  profile: SyncProfile,
  localPracticeState: DaoShuPracticeStatePayload,
): Promise<SyncResult> {
  const url = `${profile.endpoint}/api/v1/vault/${APP_ID}/${profile.vaultId}`;
  const localSnapshot = captureDaoShuSnapshot(localPracticeState, profile.includeAiConfig);

  const getRes = await fetchVault(url, 'GET', profile.authProof);
  if (getRes.status === 401) {
    throw new Error('同步口令与云端空间不匹配，请核对空间名与口令。');
  }

  let remoteRecord: RemoteVaultRecord | null = null;
  if (getRes.status === 200) {
    remoteRecord = (await getRes.json()) as RemoteVaultRecord;
  } else if (getRes.status !== 404) {
    throw new Error(`云端拉取失败（HTTP ${getRes.status}），请稍后重试。`);
  }

  if (!remoteRecord) {
    const encrypted = await encryptPayload(localSnapshot, profile.encKeyJwk);
    const putRes = await fetchVault(url, 'PUT', profile.authProof, {
      version: 1,
      expectedRevision: 0,
      deviceId: profile.deviceId,
      iv: encrypted.iv,
      ciphertext: encrypted.ciphertext,
    });
    if (putRes.status === 401) {
      throw new Error('同步口令与云端空间不匹配，请核对空间名与口令。');
    }
    if (putRes.status === 413) {
      throw new Error('同步数据超过 2MB 上限，请清理部分自定义文本后重试。');
    }
    if (putRes.status === 200) {
      const okData = (await putRes.json()) as { revision: number; updatedAt: number };
      return {
        revision: okData.revision,
        updatedAt: okData.updatedAt,
        pushed: true,
        mergedPracticeState: localPracticeState,
        appliedRemoteAiConfig: false,
      };
    }
    if (putRes.status === 409) {
      const conflictBody = (await putRes.json()) as { remote: RemoteVaultRecord | null };
      if (!conflictBody.remote) throw new Error('云端版本冲突，请重试同步。');
      remoteRecord = conflictBody.remote;
    } else {
      throw new Error(`云端创建空间失败（HTTP ${putRes.status}）。`);
    }
  }

  let currentRemote = remoteRecord;
  for (let attempt = 0; attempt < MAX_CONFLICT_RETRIES; attempt += 1) {
    const remoteSnapshot = await decryptPayload<DaoShuSnapshot>(
      currentRemote.iv,
      currentRemote.ciphertext,
      profile.encKeyJwk,
    );
    const { merged, changedFromRemote, appliedRemoteAiConfig } = mergeDaoShuSnapshots(
      localSnapshot,
      remoteSnapshot,
      profile.includeAiConfig,
    );

    applyDaoShuSnapshotToStorage(merged, appliedRemoteAiConfig);

    if (!changedFromRemote) {
      return {
        revision: currentRemote.revision,
        updatedAt: currentRemote.updatedAt,
        pushed: false,
        mergedPracticeState: merged.practiceState,
        appliedRemoteAiConfig,
      };
    }

    const encrypted = await encryptPayload(merged, profile.encKeyJwk);
    const putRes = await fetchVault(url, 'PUT', profile.authProof, {
      version: 1,
      expectedRevision: currentRemote.revision,
      deviceId: profile.deviceId,
      iv: encrypted.iv,
      ciphertext: encrypted.ciphertext,
    });

    if (putRes.status === 401) {
      throw new Error('同步口令与云端空间不匹配，请核对空间名与口令。');
    }
    if (putRes.status === 413) {
      throw new Error('同步数据超过 2MB 上限，请清理部分自定义文本后重试。');
    }
    if (putRes.status === 200) {
      const okData = (await putRes.json()) as { revision: number; updatedAt: number };
      return {
        revision: okData.revision,
        updatedAt: okData.updatedAt,
        pushed: true,
        mergedPracticeState: merged.practiceState,
        appliedRemoteAiConfig,
      };
    }
    if (putRes.status === 409) {
      const conflictBody = (await putRes.json()) as { remote: RemoteVaultRecord | null };
      if (!conflictBody.remote) throw new Error('云端版本冲突，请重试同步。');
      currentRemote = conflictBody.remote;
      continue;
    }
    throw new Error(`云端写入失败（HTTP ${putRes.status}）。`);
  }

  throw new Error('检测到多端持续并发写入，请稍后重新点击同步。');
}

export async function deleteRemoteDaoShuVault(profile: SyncProfile): Promise<void> {
  const url = `${profile.endpoint}/api/v1/vault/${APP_ID}/${profile.vaultId}`;
  const res = await fetchVault(url, 'DELETE', profile.authProof);
  if (res.status === 401) {
    throw new Error('同步口令与云端空间不匹配，无法删除云端副本。');
  }
  if (res.status !== 200 && res.status !== 404) {
    throw new Error(`删除云端副本失败（HTTP ${res.status}）。`);
  }
}
