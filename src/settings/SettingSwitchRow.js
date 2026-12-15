import { h } from '../runtime.js';

export function SettingSwitchRow({ title, description, descriptionId, enabled, disabled, failed, onToggle, t }) {
  return h('div', { className: 'dsh-codex-reasoning-effort-slider-settings-row' },
    h('div', { className: 'dsh-codex-reasoning-effort-slider-settings-copy' },
      h('div', { className: 'dsh-codex-reasoning-effort-slider-settings-title' }, title),
      h('div', { className: 'dsh-codex-reasoning-effort-slider-settings-description', id: descriptionId }, description),
      failed ? h('div', { className: 'dsh-codex-reasoning-effort-slider-settings-error', role: 'alert' }, t('settingsFailed')) : null),
    h('button', {
      type: 'button', role: 'switch', 'aria-checked': enabled, 'aria-label': title,
      'aria-describedby': descriptionId,
      disabled, className: 'dsh-codex-reasoning-effort-slider-settings-switch', onClick: onToggle
    }, h('span', { className: 'dsh-codex-reasoning-effort-slider-settings-switch-thumb' })));
}
