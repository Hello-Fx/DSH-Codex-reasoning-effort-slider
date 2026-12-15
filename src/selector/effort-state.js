import { OFF_HIDDEN_PROVIDERS, PROVIDER_DEFAULT } from '../constants.js';

export function deriveEffortState({ selection, reasoning, deploymentDefault, t }) {
  const hidesOff = OFF_HIDDEN_PROVIDERS.has(selection?.provider);
  const keepOff = !hidesOff || reasoning?.defaultEffort === 'off';
  const efforts = (reasoning?.efforts || []).filter(e => keepOff || e.id !== 'off');
  const hasProviderDefault = reasoning !== undefined && reasoning.defaultEffort === undefined;
  const sliderEfforts = hasProviderDefault
    ? [{ id: PROVIDER_DEFAULT, name: t('providerDefault') }, ...efforts]
    : efforts;
  const topEffort = [...efforts].reverse().find(e => e.id !== 'off')?.id;
  const modelDefaultEffort = reasoning?.defaultEffort;
  const savedEffort = selection?.reasoningEffort || modelDefaultEffort
    || (hasProviderDefault ? PROVIDER_DEFAULT : undefined);
  // DSH 的 models/catalog 响应带一个部署级 default（当前默认模型及其档位）。
  // 当前模型就是默认模型时优先用它；否则退回模型自己的 defaultEffort。
  const deploymentDefaultEffort = selection && deploymentDefault
    && deploymentDefault.provider === selection.provider
    && deploymentDefault.model === selection.model
    && deploymentDefault.reasoningEffort !== undefined
    && efforts.some(e => e.id === deploymentDefault.reasoningEffort)
    ? deploymentDefault.reasoningEffort
    : undefined;
  const defaultEffort = deploymentDefaultEffort ?? modelDefaultEffort
    ?? (hasProviderDefault ? PROVIDER_DEFAULT : undefined);
  return { sliderEfforts, topEffort, savedEffort, defaultEffort };
}

export function selectionWithEffort(provider, model, effort) {
  return {
    provider, model,
    ...(effort === undefined || effort === PROVIDER_DEFAULT ? {} : { reasoningEffort: effort })
  };
}

export function getEffortLabel(id, { ultraLabelEnabled, topEffort, reasoning, retainedEffort, t }) {
  if (id === undefined) return '';
  if (id === PROVIDER_DEFAULT) return t('providerDefault');
  if (ultraLabelEnabled && topEffort !== undefined && id === topEffort) return 'Ultra';
  if (reasoning) return reasoning.efforts.find(e => e.id === id)?.name ?? id;
  return retainedEffort || id;
}
