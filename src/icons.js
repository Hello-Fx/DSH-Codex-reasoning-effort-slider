import { h } from './runtime.js';

const FAST_BOLT_PATH = 'M14.4 2Q16 .2 15.8 2.5L15.1 8.5H20.5Q22 8.5 21 9.8L10.7 21.7Q9 23.4 9.2 21.2L10 14.2H4.2Q2.6 14.2 3.6 12.9L14.4 2Z';

export function BoltGlyph({ trigger = false }) {
  return h('svg', {
    className: `dsh-codex-reasoning-effort-slider-${trigger ? 'trigger-bolt' : 'bolt'}`,
    viewBox: '0 0 24 24', 'aria-hidden': true
  }, h('path', { d: FAST_BOLT_PATH }));
}

export function TeamGlyph({ trigger = false }) {
  return h('svg', {
    className: `dsh-codex-reasoning-effort-slider-${trigger ? 'trigger-team' : 'team'}`,
    viewBox: '0 0 24 24', 'aria-hidden': true
  },
  h('path', { d: 'M12 8v4.2M12 12.2 6.4 15.6M12 12.2l5.6 3.4' }),
  h('circle', { cx: 12, cy: 5.4, r: 2.4 }),
  h('circle', { cx: 5.2, cy: 18, r: 2.2 }),
  h('circle', { cx: 18.8, cy: 18, r: 2.2 }));
}

const MODEL_PATH = 'M12 3 3 8l9 5 9-5-9-5ZM3 12l9 5 9-5M3 16l9 5 9-5';
const ICON_PATHS = {
  chevron: 'm9 18 6-6-6-6', down: 'm6 9 6 6 6-6',
  reset: 'M3 11a9 9 0 1 1 2.6 7M3 4v7h7',
  check: 'm20 6-11 11-5-5', back: 'm15 18-6-6 6-6',
  model: MODEL_PATH
};

export function icon(name, small = false) {
  return h('svg', { className: `dsh-codex-reasoning-effort-slider-icon${small ? ' dsh-codex-reasoning-effort-slider-small' : ''}`, viewBox: '0 0 24 24', 'aria-hidden': true },
    h('path', { d: ICON_PATHS[name] || MODEL_PATH }));
}

export function SectionIcon({ size = 16 }) {
  return h('svg', {
    width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor',
    strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true
  }, h('path', { d: MODEL_PATH }));
}
