import {
  NS,
  SETTINGS_ENTRY,
  ULTRA_LABEL_FIELD,
  TEAM_BUTTON_FIELD,
  SETTINGS_SECTION
} from './constants.js';
import { zh, en } from './locale.js';
import { SectionIcon } from './icons.js';
import { Selector } from './selector/Selector.js';
import { SettingsPage } from './settings/SettingsPage.js';

export default {
  inject: ['slots', 'modelDirectories', 'sessions', 'locale', 'remote', 'remote:models', 'configForms'],
  apply(ctx) {
    ctx.effect(() => ctx.locale.register(NS, { zh, en }));
    const t = ctx.locale.bind(NS);
    const sectionLabel = () => t('sectionLabel');
    const configForm = ctx.configForms.get(SETTINGS_ENTRY);
    // Agent Teams 是可选能力：不要把它放进静态 inject，否则未提供该服务的
    // DSH 组合会连整个滑块插件都无法加载。这里惰性读取，缺失时保留 Fast。
    const teamRemote = () => {
      try {
        return typeof ctx.get === 'function' ? ctx.get('remote:agentTeams') : undefined;
      } catch {
        return undefined;
      }
    };
    ctx.effect(() => ctx.configForms.whileServed([SETTINGS_ENTRY], () => {
      const disposeSection = ctx.slots.inject('settings.section', () => ctx.slots.register({
        name: 'settings.section',
        id: SETTINGS_SECTION,
        order: 30,
        label: sectionLabel,
        locale: NS,
        inject: () => ({
          hooks: { ultraLabel: configForm, teamButton: configForm },
          setUltraLabel: enabled => configForm.set(ULTRA_LABEL_FIELD, enabled),
          setTeamButton: enabled => configForm.set(TEAM_BUTTON_FIELD, enabled)
        })
      }, SettingsPage));
      const disposeIcon = ctx.slots.inject('settings.section.icon', () => ctx.slots.register({
        name: 'settings.section.icon',
        id: SETTINGS_SECTION,
        order: 30,
        label: sectionLabel
      }, SectionIcon));
      return () => { disposeSection(); disposeIcon(); };
    }));
    ctx.slots.inject('conversation.input.model', () => ctx.slots.register({
      name: 'conversation.input.model',
      locale: NS,
      // 低于内置模型选择控件的默认优先级，显式遮蔽它，避免同优先级注册冲突。
      priority: -1,
      inject(sessionId) {
        const directory = ctx.modelDirectories.directoryFor(sessionId);
        const address = ctx.sessions.subagentAddress(sessionId);
        const available = address === undefined || address.mode === 'continuable';
        return {
          available, directory: directory.store, sessionId, hooks: { ultraLabel: configForm, teamButton: configForm },
          load: () => { if (available) directory.load().catch(() => {}); },
          select: selection => available ? directory.select(selection) : Promise.resolve(undefined),
          setTeamMode: async enabled => {
            const teams = teamRemote();
            if (!teams) return t('teamFail');
            const response = await teams.setEnabled(sessionId, enabled);
            if (!response || !response.ok) {
              return (response && response.error && response.error.message) || t('teamFail');
            }
            // DSH 0.4 起团队开关同时保存新根会话的默认值，与原生菜单保持一致。
            const settings = ctx.configForms.get('agent-team');
            const saved = await settings.set('defaultEnabled', enabled).catch(() => false);
            return saved === false ? t('teamDefaultFailed') : null;
          },
          readDeploymentDefault: async () => {
            const response = await ctx.remote.models.catalog();
            return response.ok ? response.value.default : undefined;
          }
        };
      }
    }, Selector));
  }
};
