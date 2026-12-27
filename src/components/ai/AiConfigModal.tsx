import React, { useState } from 'react';
import { KeyRound, Trash2, X } from 'lucide-react';
import {
  AI_PROVIDER_PRESETS,
  clearAiConfig,
  saveAiConfig,
  type AiConfig,
  type AiProviderId,
} from '../../services/aiClient';

interface AiConfigModalProps {
  open: boolean;
  config: AiConfig;
  onClose: () => void;
  onSave: (cfg: AiConfig) => void;
}

export const AiConfigModal: React.FC<AiConfigModalProps> = ({ open, config, onClose, onSave }) => {
  const [draft, setDraft] = useState<AiConfig>(config);

  if (!open) return null;

  const activePreset =
    AI_PROVIDER_PRESETS.find((p) => p.id === draft.providerId) ?? AI_PROVIDER_PRESETS[0];

  const handleSelectProvider = (id: AiProviderId) => {
    const preset = AI_PROVIDER_PRESETS.find((p) => p.id === id);
    if (!preset) return;
    setDraft((prev) => ({
      ...prev,
      providerId: id,
      baseUrl: preset.baseUrl,
      model: preset.defaultModel,
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    saveAiConfig(draft);
    onSave(draft);
    onClose();
  };

  const handleClear = () => {
    clearAiConfig();
    const empty: AiConfig = {
      providerId: AI_PROVIDER_PRESETS[0].id,
      baseUrl: AI_PROVIDER_PRESETS[0].baseUrl,
      apiKey: '',
      model: AI_PROVIDER_PRESETS[0].defaultModel,
    };
    setDraft(empty);
    onSave(empty);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="配置自带 API 密钥"
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="card-editorial animate-fade-up w-full max-w-lg space-y-4 rounded-3xl p-6"
        style={{ boxShadow: 'var(--shadow-popover)' }}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="font-serif-editorial inline-flex items-center gap-2 text-lg font-bold text-[var(--text-primary)]">
              <KeyRound className="h-4 w-4 text-[var(--accent-indigo)]" /> BYOK AI 接口配置
            </h3>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              密钥仅保存在当前浏览器 localStorage，直连你的模型服务商，不经过任何第三方服务器。
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-[var(--bg-subtle)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {AI_PROVIDER_PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => handleSelectProvider(p.id)}
              className={`rounded-xl border px-3 py-1.5 text-xs font-medium transition ${
                draft.providerId === p.id
                  ? 'border-[var(--accent-indigo)] bg-[color-mix(in_srgb,var(--accent-indigo)_14%,var(--bg-surface))] text-[var(--accent-indigo)]'
                  : 'border-[var(--border-color)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
        <p className="text-[11px] text-[var(--text-muted)]">{activePreset.note}</p>

        <div className="space-y-3 text-xs">
          <div>
            <label className="mb-1 block font-semibold text-[var(--text-secondary)]">Base URL</label>
            <input
              value={draft.baseUrl}
              onChange={(e) => setDraft({ ...draft, baseUrl: e.target.value })}
              placeholder="https://api.deepseek.com/v1"
              className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)] px-3 py-2 text-[var(--text-primary)] focus:border-[var(--accent-indigo)] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block font-semibold text-[var(--text-secondary)]">API Key</label>
            <input
              type="password"
              value={draft.apiKey}
              onChange={(e) => setDraft({ ...draft, apiKey: e.target.value })}
              placeholder="sk-..."
              className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)] px-3 py-2 text-[var(--text-primary)] focus:border-[var(--accent-indigo)] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block font-semibold text-[var(--text-secondary)]">模型名称</label>
            <input
              value={draft.model}
              onChange={(e) => setDraft({ ...draft, model: e.target.value })}
              placeholder="deepseek-chat"
              className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)] px-3 py-2 text-[var(--text-primary)] focus:border-[var(--accent-indigo)] focus:outline-none"
            />
            {activePreset.models.length > 0 && (
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {activePreset.models.map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setDraft({ ...draft, model: m })}
                    className="rounded-md bg-[var(--bg-subtle)] px-2 py-0.5 text-[11px] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  >
                    {m}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between pt-2">
          <button
            type="button"
            onClick={handleClear}
            className="inline-flex items-center gap-1 rounded-xl px-3 py-2 text-xs text-[var(--accent-cinnabar)] hover:bg-[var(--bg-subtle)]"
          >
            <Trash2 className="h-3.5 w-3.5" /> 清除密钥
          </button>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-[var(--border-color)] px-4 py-2 text-xs font-medium text-[var(--text-secondary)]"
            >
              取消
            </button>
            <button
              type="submit"
              className="rounded-xl bg-[var(--accent-indigo)] px-4 py-2 text-xs font-semibold text-white hover:opacity-92"
            >
              保存配置
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
