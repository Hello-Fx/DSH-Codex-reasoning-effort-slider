import { h, React } from '../runtime.js';
import settingsStyles from '../styles/settings.css';
import { SettingSwitchRow } from './SettingSwitchRow.js';
import { useSettingToggle } from './use-setting-toggle.js';

function SettingRow({ field, useSetting, setSetting, title, description, descriptionId, t }) {
  const setting = useSetting(value => value);
  const enabled = setting?.value?.[field] === true;
  const { disabled, failed, toggle } = useSettingToggle(setting, enabled, setSetting);
  return h(SettingSwitchRow, {
    title, description, descriptionId,
    enabled, disabled, failed, onToggle: toggle, t
  });
}

export function SettingsPage({
  useUltraLabel = () => undefined,
  setUltraLabel = async () => false,
  useTeamButton = () => undefined,
  setTeamButton = async () => false,
  t
}) {
  const rows = [
    {
      field: 'ultraLabel', useSetting: useUltraLabel, setSetting: setUltraLabel,
      title: t('ultraLabelTitle'), description: t('ultraLabelDescription'),
      descriptionId: 'dsh-codex-reasoning-effort-slider-ultra-label-description'
    },
    {
      field: 'teamButton', useSetting: useTeamButton, setSetting: setTeamButton,
      title: t('teamButtonTitle'), description: t('teamButtonDescription'),
      descriptionId: 'dsh-codex-reasoning-effort-slider-team-button-description'
    }
  ];
  return h(React.Fragment, null,
    h('style', null, settingsStyles),
    h('div', { className: 'dsh-codex-reasoning-effort-slider-settings-page' },
      h('h2', { className: 'dsh-codex-reasoning-effort-slider-settings-page-title' }, t('sectionLabel')),
      h('div', { className: 'dsh-codex-reasoning-effort-slider-settings-card' },
        ...rows.map(row => h(SettingRow, { key: row.field, ...row, t })))));
}
