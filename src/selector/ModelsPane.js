import { h } from '../runtime.js';
import { icon } from '../icons.js';

export function ModelsPane({ t, pane, state, selection, busy, onBack, onChooseModel, onKeyDown }) {
  const { groups } = state;
  const active = pane === 'models';
  return h('div', { className: `dsh-codex-reasoning-effort-slider-pane dsh-codex-reasoning-effort-slider-models${active ? '' : ' hidden'}`,
    role: 'menu', 'aria-label': t('model'), inert: active ? undefined : true, onKeyDown },
    h('div', { className: 'dsh-codex-reasoning-effort-slider-menu-title' }, t('choose'),
      h('button', { className: 'dsh-codex-reasoning-effort-slider-menu-back', role: 'menuitem', 'aria-label': t('back'), title: t('back'), onClick: onBack }, icon('back', true))),
    ...groups.map((provider) => {
      const providerSelected = selection?.provider === provider.id;
      return h('div', { key: provider.id },
        groups.length > 1 ? h('div', { className: 'dsh-codex-reasoning-effort-slider-group' }, provider.name) : null,
        ...provider.models.map((option) => {
          const selected = providerSelected && selection?.model === option.id;
          return h('button', {
            key: option.id, className: 'dsh-codex-reasoning-effort-slider-option', role: 'menuitemradio',
            'aria-checked': selected, disabled: busy, onClick: () => onChooseModel(provider.id, option)
          }, h('span', { className: 'dsh-codex-reasoning-effort-slider-option-name', title: option.name }, option.name),
          selected ? icon('check', true) : null);
        }));
    }),
    !groups.length ? h('div', { className: 'dsh-codex-reasoning-effort-slider-status' }, state.status === 'loading' ? t('loading') : t('empty')) : null);
}
