// locale 与设置表单沿用短命名空间，与已发布配置保持兼容（不是包名）。
export const NS = 'dsh-codex-reasoning-effort-slider';

// 与原生模型选择控件一致：只有这两个 provider 默认隐藏 off，除非它是模型的默认档位。
export const OFF_HIDDEN_PROVIDERS = new Set(['deepseek-account', 'deepseek-official']);
export const PROVIDER_DEFAULT = '__dsh_codex_provider_default__';

export const SETTINGS_ENTRY = NS;
export const ULTRA_LABEL_FIELD = 'ultraLabel';
export const TEAM_BUTTON_FIELD = 'teamButton';
export const SETTINGS_SECTION = 'reasoning-effort-slider';
