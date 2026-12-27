import {
  h,
  ReactDOM,
  useState,
  useEffect,
  useLayoutEffect,
  useRef,
  useSyncExternalStore
} from '../runtime.js';
import { BoltGlyph, TeamGlyph, icon } from '../icons.js';
import { PROVIDER_DEFAULT } from '../constants.js';
import styles from '../styles/selector.css';
import { deriveEffortState, getEffortLabel, selectionWithEffort } from './effort-state.js';
import { ModelsPane } from './ModelsPane.js';
import { TeamDisableModal } from './TeamDisableModal.js';
import { usePopupLayout } from './hooks/use-popup-layout.js';
import { useParticleField } from './hooks/use-particle-field.js';

const errorText = cause => String(cause?.message || cause || '');

export function Selector({ directory, load, select, setTeamMode, available, locked, sessionId, t, useSession, useProjection, useSessions, readDeploymentDefault, useUltraLabel = () => undefined, useTeamButton = () => undefined }) {
  const state = useSyncExternalStore(fn => directory.subscribe(fn), () => directory.getSnapshot());
  const ultraLabelSetting = useUltraLabel(value => value);
  const ultraLabelEnabled = ultraLabelSetting?.value?.ultraLabel === true;
  const teamButtonSetting = useTeamButton(value => value);
  const teamButtonEnabled = teamButtonSetting?.value?.teamButton === true;
  const [open, setOpen] = useState(false);
  const [present, setPresent] = useState(false);
  const [pane, setPane] = useState('effort');
  const [fast, setFast] = useState(false);
  const [preview, setPreview] = useState(null);
  const [hovered, setHovered] = useState(-1);
  const [dragging, setDragging] = useState(false);
  const [message, setMessage] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [teamLocal, setTeamLocal] = useState(null);
  const [teamPending, setTeamPending] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmSaving, setConfirmSaving] = useState(false);
  const [confirmError, setConfirmError] = useState(null);
  const [notice, setNotice] = useState('');
  const rootRef = useRef(null), popupRef = useRef(null), railRef = useRef(null);
  const canvasRef = useRef(null), burstRef = useRef(null), triggerRef = useRef(null);
  const previewRef = useRef(null), dragRef = useRef(false), dragPointerRef = useRef(null), mountedRef = useRef(true);
  const busyRef = useRef(false);
  const timersRef = useRef([]);
  const noticeTimerRef = useRef(0);
  const latest = useRef({});
  const [queued, setQueued] = useState(null);
  const [deploymentDefault, setDeploymentDefault] = useState(null);
  const [deploymentDefaultReady, setDeploymentDefaultReady] = useState(typeof readDeploymentDefault !== 'function');
  const teamProjection = useProjection('agentTeam');
  const teamProjectionOn = typeof teamProjection?.enabled === 'boolean' ? teamProjection.enabled : undefined;
  const addressedSubagent = useSession(s => s.subagent !== null);
  const listedSubagent = useSessions(snapshot => snapshot.byId[sessionId]?.origin === 'subagent');
  const sessionRunning = useSession(s => s.running) ?? false;
  const selection = state.pending || state.current;
  const group = state.groups.find(g => g.id === selection?.provider);
  const model = group?.models.find(m => m.id === selection?.model);
  const reasoning = model?.reasoning;
  const { sliderEfforts, topEffort, savedEffort, defaultEffort } = deriveEffortState({
    selection,
    reasoning,
    deploymentDefault,
    t
  });
  const displayed = preview || savedEffort;
  const index = Math.max(0, sliderEfforts.findIndex(e => e.id === displayed));
  const fraction = sliderEfforts.length > 1 ? index / (sliderEfforts.length - 1) : 0;
  const ultra = displayed !== undefined && displayed === topEffort;
  const modelName = model?.name || selection?.model || t('choose');
  // 回合进行中先记下完整选择，等回合结束后再统一提交。
  // 运行状态来自宿主插槽提供的 useSession 标准属性，不再探测已移除的 sessions 服务方法。
  const disabled = Boolean(locked || !available || state.pending);
  const teamOn = teamLocal ?? (teamProjectionOn === true);
  const showTeamButton = teamButtonEnabled && teamProjectionOn !== undefined && available
    && !addressedSubagent && !listedSubagent;
  const boostActive = showTeamButton ? teamOn : fast;
  const motion = useRef({ speed: 0, from: 0, target: 0, changedAt: 0, travel: 0, burst: 0 });
  latest.current = { open: present, visible: open, fast: boostActive, ultra, pane };

  useEffect(() => {
    if (!queued || disabled || sessionRunning || busyRef.current) return;
    setQueued(null);
    void commit(queued);
  }, [queued, disabled, sessionRunning]);

  useEffect(() => {
    if (available) load();
  }, [available, load]);
  useEffect(() => {
    if (teamProjectionOn !== undefined) setTeamLocal(null);
  }, [teamProjectionOn]);
  useEffect(() => {
    if (showTeamButton) return;
    clearTimeout(noticeTimerRef.current);
    setNotice('');
  }, [showTeamButton]);
  useEffect(() => {
    if (!open || typeof readDeploymentDefault !== 'function') return;
    let cancelled = false;
    setDeploymentDefaultReady(false);
    readDeploymentDefault().then((value) => {
      if (cancelled) return;
      if (value) setDeploymentDefault(value);
    }).catch(() => {}).finally(() => {
      if (!cancelled) setDeploymentDefaultReady(true);
    });
    return () => { cancelled = true; };
  }, [open, readDeploymentDefault]);
  useLayoutEffect(() => {
    if (open) {
      setPresent(true);
      return;
    }
    const timer = setTimeout(() => setPresent(false), 180);
    return () => clearTimeout(timer);
  }, [open]);
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      timersRef.current.forEach(clearTimeout);
      clearTimeout(noticeTimerRef.current);
    };
  }, []);
  function enterUltra() {
    timersRef.current.forEach(clearTimeout);
    clearTeamFeedback();
    setMessage(true);
    timersRef.current = [
      setTimeout(() => { motion.current.burst = performance.now(); }, 220),
      setTimeout(() => { if (mountedRef.current) setMessage(false); }, 1800)
    ];
  }
  function showEffort(id) {
    const before = previewRef.current || savedEffort;
    previewRef.current = id;
    setPreview(id);
    if (topEffort !== undefined && id === topEffort && before !== topEffort) enterUltra();
    else if (id !== topEffort) clearUltraFeedback();
  }
  async function commit(next) {
    if (disabled || busyRef.current || !next) return;
    const sameRoute = next.provider === selection?.provider && next.model === selection?.model;
    // 回合进行中只延迟同一模型下的档位切换；换模型交给宿主的下一步生效机制。
    if (sessionRunning && sameRoute) {
      setQueued(next);
      setPreview(null);
      previewRef.current = null;
      return;
    }
    if (!sameRoute) setQueued(null);
    busyRef.current = true;
    setBusy(true);
    setError('');
    try {
      const result = await select(next);
      if (result && !result.ok) throw new Error(result.error?.message || t('failed'));
      if (result === undefined) throw new Error(t('unavailable'));
    } catch (cause) {
      if (mountedRef.current) setError(cause.message || t('failed'));
    } finally {
      busyRef.current = false;
      if (mountedRef.current) {
        setBusy(false);
        setPreview(null);
        previewRef.current = null;
      }
    }
  }
  function chooseEffort(id) {
    if (!selection || disabled || busyRef.current || !sliderEfforts.some(e => e.id === id)) return;
    showEffort(id);
    if (id === savedEffort) {
      setQueued(null);
      previewRef.current = null;
      setPreview(null);
      return;
    }
    void commit(selectionWithEffort(selection.provider, selection.model, id));
  }
  function clearTeamFeedback() {
    clearTimeout(noticeTimerRef.current);
    setNotice('');
  }
  function clearUltraFeedback() {
    timersRef.current.forEach(clearTimeout);
    motion.current.burst = 0;
    setMessage(false);
  }
  function showNotice(text, duration) {
    clearTimeout(noticeTimerRef.current);
    setNotice(text);
    if (duration) {
      noticeTimerRef.current = setTimeout(() => {
        if (mountedRef.current) setNotice('');
      }, duration);
    }
  }
  function closeDisableConfirm() {
    if (confirmSaving) return;
    setConfirmOpen(false);
    setConfirmError(null);
  }
  async function applyTeamMode(enabled) {
    if (typeof setTeamMode !== 'function') throw new Error(t('teamFail'));
    const failure = await setTeamMode(enabled);
    if (failure) throw new Error(String(failure));
  }
  async function confirmDisableTeam() {
    if (confirmSaving) return;
    setConfirmError(null);
    setConfirmSaving(true);
    // 投影回来之前先用本地值隐藏开启动画。
    setTeamLocal(false);
    try {
      await applyTeamMode(false);
      if (mountedRef.current) setConfirmOpen(false);
    } catch (cause) {
      console.warn('[effort-slider] team disable failed', cause);
      const message = errorText(cause);
      if (mountedRef.current) {
        // 宿主可能已写入关闭选择却在持久化时失败；交还 agentTeam 投影。
        setTeamLocal(null);
        setConfirmError(message);
      }
    } finally {
      if (mountedRef.current) setConfirmSaving(false);
    }
  }
  async function toggleTeam() {
    if (teamPending || busyRef.current || locked) return;
    if (teamOn) {
      // 与原生智能体团队设置一致：先退出模型菜单，再弹出全屏确认。
      close();
      setConfirmError(null);
      setConfirmOpen(true);
      return;
    }
    clearTimeout(noticeTimerRef.current);
    setTeamPending(true);
    // 乐观切换：投影回来之前先用本地值渲染，避免连点或弹层闪烁。
    setTeamLocal(true);
    // 本地切换通常很快：慢的时候才显示「正在…」，避免文字连闪。
    const slowTimer = setTimeout(() => {
      if (mountedRef.current && latest.current.visible) setNotice(t('teamTurningOn'));
    }, 400);
    timersRef.current.push(slowTimer);
    try {
      await applyTeamMode(true);
      if (mountedRef.current && latest.current.visible) showNotice(t('teamOn'), 1500);
    } catch (cause) {
      console.warn('[effort-slider] team toggle failed', cause);
      const message = errorText(cause);
      // 宿主可能已写入选择却在持久化时失败；清除乐观值，让 agentTeam 投影决定最终显示。
      if (mountedRef.current) setTeamLocal(null);
      if (mountedRef.current && latest.current.visible) {
        const busy = /busy|running|generat|stream|in.?progress|locked|replying|turn/i.test(message);
        showNotice(busy ? t('teamBusy') : message === t('teamDefaultFailed') ? message : t('teamFail'), 3000);
      }
    } finally {
      clearTimeout(slowTimer);
      if (mountedRef.current) {
        setTeamPending(false);
      }
    }
  }
  function close() {
    discardDrag();
    setOpen(false);
    clearTeamFeedback();
    triggerRef.current?.focus({ preventScroll: true });
  }
  usePopupLayout({ open, rootRef, popupRef, triggerRef, latest, close, setPane });
  useParticleField({
    present,
    pane,
    railRef,
    canvasRef,
    burstRef,
    latest,
    motion,
    effortCount: sliderEfforts.length
  });
  function nearest(event) {
    const box = railRef.current.getBoundingClientRect();
    return Math.round(Math.max(0, Math.min(1, (event.clientX - box.left - 15) / (box.width - 30))) * (sliderEfforts.length - 1));
  }
  function pointerDown(event) {
    // 回合进行中仍允许拖动预览，但松手时 commit 只排队，不写配置。
    if (busyRef.current || disabled || sliderEfforts.length < 2) return;
    event.currentTarget.focus({ preventScroll: true });
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = true;
    dragPointerRef.current = event.pointerId;
    setDragging(true); setHovered(-1);
    showEffort(sliderEfforts[nearest(event)].id);
  }
  function pointerMove(event) {
    if (dragRef.current && event.pointerId === dragPointerRef.current) {
      showEffort(sliderEfforts[nearest(event)].id);
    } else {
      const i = nearest(event), box = railRef.current.getBoundingClientRect();
      const tickX = box.left + 15 + i / Math.max(1, sliderEfforts.length - 1) * (box.width - 30);
      setHovered(Math.abs(event.clientX - tickX) < 10 && i !== index ? i : -1);
    }
  }
  function finish(event) {
    if (!dragRef.current || event.pointerId !== dragPointerRef.current) return;
    const next = previewRef.current;
    dragRef.current = false;
    dragPointerRef.current = null;
    setDragging(false);
    chooseEffort(next);
  }
  function discardDrag() {
    if (!dragRef.current) return;
    dragRef.current = false;
    dragPointerRef.current = null;
    setDragging(false);
    previewRef.current = null;
    setPreview(null);
    clearUltraFeedback();
  }
  function keyDown(event) {
    let next = index;
    if (event.key === 'ArrowRight' || event.key === 'ArrowUp') next++;
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') next--;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = sliderEfforts.length - 1;
    else return;
    event.preventDefault();
    chooseEffort(sliderEfforts[Math.max(0, Math.min(sliderEfforts.length - 1, next))]?.id);
  }
  function chooseModel(provider, nextModel) {
    if (disabled || busyRef.current) return;
    const same = selection?.provider === provider && selection?.model === nextModel.id;
    const id = same ? savedEffort : nextModel.reasoning?.defaultEffort;
    setPane('effort');
    clearUltraFeedback();
    void commit(selectionWithEffort(provider, nextModel.id, id));
  }
  function modelKeyDown(event) {
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
    const options = [...popupRef.current.querySelectorAll('.dsh-codex-reasoning-effort-slider-models button:not(:disabled)')];
    if (!options.length) return;
    event.preventDefault();
    const active = options.indexOf(document.activeElement);
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? options.length - 1
      : (active + (event.key === 'ArrowDown' ? 1 : -1) + options.length) % options.length;
    options[next].focus({ preventScroll: true });
    options[next].scrollIntoView({ block: 'nearest' });
  }
  const classes = `dsh-codex-reasoning-effort-slider-popup${!open ? ' closed' : ''}${ultra ? ' ultra' : ''}${boostActive ? ' fast-mode' : ''}${message ? ' message' : ''}${notice ? ' compact' : ''}${disabled ? ' locked' : ''}`;
  const status = error || state.error || '';
  function effortLabel(id) {
    return getEffortLabel(id, {
      ultraLabelEnabled,
      topEffort,
      reasoning,
      retainedEffort: state.retainedEffort,
      t
    });
  }
  const currentLabel = effortLabel(displayed) || state.retainedEffort || '';
  const triggerLabel = effortLabel(savedEffort) || state.retainedEffort || '';
  const modelCount = state.groups.reduce((count, provider) => count + provider.models.length, 0);
  const menuHeight = 34 + Math.max(1, modelCount) * 30 + (state.groups.length > 1 ? state.groups.length * 22 : 0);
  const modelsView = h(ModelsPane, {
    t,
    pane,
    state,
    selection,
    busy,
    onBack: () => setPane('effort'),
    onChooseModel: chooseModel,
    onKeyDown: modelKeyDown
  });
  // 弹层必须 portal 到 body：聊天面板带 backdrop-filter 时会给 position:fixed 的后代
  // 重新创建包含块，弹层会按面板坐标漂移。
  const popupNode = h('section', { className: classes, ref: popupRef, role: 'dialog', 'aria-label': pane === 'models' ? t('model') : t('effort'),
    'aria-hidden': !open, inert: !open ? true : undefined, style: { '--dsh-codex-reasoning-effort-slider-height': `${pane === 'models' ? menuHeight : 104}px` } },
      modelsView,
      h('div', { className: `dsh-codex-reasoning-effort-slider-pane dsh-codex-reasoning-effort-slider-main${pane !== 'effort' ? ' hidden' : ''}`, inert: pane !== 'effort' ? true : undefined },
        h('button', {
          className: `dsh-codex-reasoning-effort-slider-tool dsh-codex-reasoning-effort-slider-fast${boostActive ? ' active' : ''}`,
          'aria-label': showTeamButton ? t('team') : t('fast'), 'aria-pressed': boostActive,
          'aria-busy': showTeamButton ? teamPending : undefined,
          'aria-disabled': showTeamButton && teamPending ? true : undefined,
          disabled: showTeamButton ? Boolean(locked) : undefined,
          onClick: showTeamButton ? toggleTeam : () => setFast(!fast)
        },
          showTeamButton ? h(TeamGlyph) : h(BoltGlyph),
          h('span', { className: 'dsh-codex-reasoning-effort-slider-tooltip', role: 'tooltip' },
            h('span', null, showTeamButton ? t('team') : t('fast')),
            h('span', null, t('usage')),
            h('span', null, showTeamButton ? t('teamHint') : t('visual')))),
        h('button', { className: 'dsh-codex-reasoning-effort-slider-model-link', onClick: () => setPane('models'), 'aria-label': t('model') },
          h('span', { className: 'dsh-codex-reasoning-effort-slider-heading' }, currentLabel || t('choose'), icon('chevron', true)),
          h('span', { className: 'dsh-codex-reasoning-effort-slider-model' }, modelName)),
        h('div', { className: 'dsh-codex-reasoning-effort-slider-warning', id: 'dsh-codex-reasoning-effort-slider-warning' },
          h('span', { title: notice || undefined }, notice || t('warning'))),
        h('button', { className: 'dsh-codex-reasoning-effort-slider-tool dsh-codex-reasoning-effort-slider-reset', disabled: busy || !model?.reasoning || !deploymentDefaultReady, 'aria-label': t('reset'),
          onClick: () => { clearTeamFeedback(); if (!showTeamButton) setFast(false); chooseEffort(defaultEffort); }
        }, icon('reset'), h('span', { className: 'dsh-codex-reasoning-effort-slider-tooltip', role: 'tooltip' }, t('reset'))),
        sliderEfforts.length ? h('div', { className: `dsh-codex-reasoning-effort-slider-rail${dragging ? ' dragging' : ''}`, ref: railRef,
          'data-effort': displayed || '', 'data-provider-default': displayed === PROVIDER_DEFAULT ? '' : undefined, 'data-locked': locked ? '' : undefined,
          style: { '--dsh-codex-reasoning-effort-slider-pos': fraction }, role: 'slider', tabIndex: 0,
          'aria-label': t('effort'), 'aria-valuemin': 0, 'aria-valuemax': sliderEfforts.length - 1,
          'aria-valuenow': index, 'aria-valuetext': currentLabel, 'aria-disabled': busy || disabled,
          onPointerDown: pointerDown, onPointerMove: pointerMove, onPointerUp: finish,
          onPointerCancel: finish, onLostPointerCapture: finish,
          onPointerLeave: () => setHovered(-1), onKeyDown: keyDown
        }, h('div', { className: 'dsh-codex-reasoning-effort-slider-fill' }),
        ...sliderEfforts.map((effort, i) => h('i', { key: effort.id,
          className: `dsh-codex-reasoning-effort-slider-dot${i <= index ? ' passed' : ''}${i < index ? ' covered' : ''}${hovered === i ? ' hovered' : ''}`,
          style: { '--dsh-codex-reasoning-effort-slider-tick': sliderEfforts.length > 1 ? i / (sliderEfforts.length - 1) : 0 } })),
        h('div', { className: 'dsh-codex-reasoning-effort-slider-sparks' }, h('canvas', { ref: canvasRef, className: 'dsh-codex-reasoning-effort-slider-particles', width: 496, height: 52 })),
        h('div', { className: 'dsh-codex-reasoning-effort-slider-knob' }), h('canvas', { ref: burstRef, className: 'dsh-codex-reasoning-effort-slider-burst', width: 144, height: 144 }))
          : h('div', { className: 'dsh-codex-reasoning-effort-slider-noeffort' }, t('unsupported'))),
      h('div', { className: 'dsh-codex-reasoning-effort-slider-sr', role: 'status', 'aria-live': 'polite', 'aria-atomic': true }, notice),
      busy ? h('div', { className: 'dsh-codex-reasoning-effort-slider-sr', role: 'status' }, t('busy')) : null,
      status ? h('div', { className: 'dsh-codex-reasoning-effort-slider-status dsh-codex-reasoning-effort-slider-error', role: 'alert' },
        h('span', { className: 'dsh-codex-reasoning-effort-slider-error-text', title: status }, status),
        h('button', { className: 'dsh-codex-reasoning-effort-slider-menu-back', 'aria-label': t('retry'), title: t('retry'),
          onClick: () => { setError(''); load(); } }, icon('reset', true))) : null);
  const disableModal = h(TeamDisableModal, {
    open: confirmOpen,
    saving: confirmSaving,
    error: confirmError,
    t,
    onClose: closeDisableConfirm,
    onConfirm: confirmDisableTeam
  });
  return h('div', { className: 'dsh-codex-reasoning-effort-slider-root', ref: rootRef, 'data-dsh-codex-reasoning-effort-slider-session': true },
    h('style', null, styles),
    disableModal,
    h('button', { className: `dsh-codex-reasoning-effort-slider-trigger${savedEffort !== undefined && savedEffort === topEffort ? ' ultra' : ''}`, ref: triggerRef, disabled,
      'aria-label': `${modelName} ${triggerLabel}${showTeamButton && teamOn ? ` ${t('teamOn')}` : ''}`, 'aria-expanded': open, 'aria-haspopup': 'dialog', 'aria-busy': busy,
      onClick: () => {
        if (open) close();
        else { setPane(model ? 'effort' : 'models'); setOpen(true); load(); }
      }
    }, boostActive ? (showTeamButton ? h(TeamGlyph, { trigger: true }) : h(BoltGlyph, { trigger: true })) : null,
    h('span', { className: 'dsh-codex-reasoning-effort-slider-compact' }, icon('model')),
    h('span', { className: 'dsh-codex-reasoning-effort-slider-caption' }, modelName,
      triggerLabel ? h('span', { className: 'dsh-codex-reasoning-effort-slider-trigger-effort' }, ` ${triggerLabel}`) : null), icon('down', true)),
    typeof document !== 'undefined' ? ReactDOM.createPortal(popupNode, document.body) : popupNode);
}
