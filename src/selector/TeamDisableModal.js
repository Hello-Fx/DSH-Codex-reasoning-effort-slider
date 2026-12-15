import { h, React, Button, Modal } from '../runtime.js';

export function TeamDisableModal({ open, saving, error, t, onClose, onConfirm }) {
  return h(Modal, {
    open, tone: 'warning', title: t('disableTitle'), closeLabel: t('disableClose'),
    onClose,
    className: 'dsh-codex-reasoning-effort-slider-team-dialog',
    contentClassName: 'dsh-codex-reasoning-effort-slider-team-dialog-content',
    footer: h(React.Fragment, null,
      h(Button, { variant: 'outline', disabled: saving, 'data-modal-autofocus': true, onClick: onClose }, t('disableCancel')),
      h(Button, { variant: 'primary', disabled: saving, onClick: onConfirm }, t('disableConfirm')))
  }, h('div', { className: 'dsh-codex-reasoning-effort-slider-team-dialog-copy' },
    h('p', null, t('disableDescription')),
    h('p', null, t('disableWarning')),
    error !== null
      ? h('p', { role: 'alert', className: 'dsh-codex-reasoning-effort-slider-team-dialog-error' },
        t('teamSaveFailed', { message: error || t('teamFail') }))
      : null));
}
