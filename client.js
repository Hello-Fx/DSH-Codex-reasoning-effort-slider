window.__ModuleLoader__.load({
  id: '@local/dsh-codex-reasoning-effort-slider',
  factory(require) {
    const React = require('react');
    const ReactDOM = require('react-dom');
    const { Button, Modal } = require('@deepseek-ai/dsh-client-ui-primitives/client');
    const h = React.createElement;
    const { useState, useEffect, useLayoutEffect, useRef, useSyncExternalStore } = React;
    const NS = 'dsh-codex-reasoning-effort-slider';
    const zh = {
      choose: '选择模型', effort: '思考等级', providerDefault: 'Default', sectionLabel: '思考强度滑块', fast: '1.5倍速', usage: '用量更多', visual: '(无实际作用)',
      team: '智能体团队协作', teamHint: '共享任务板协作', teamBusy: '模型正在输出，稍后再试',
      teamTurningOn: '正在开启团队…', teamOn: '已开启智能体团队协作', teamFail: '无法确认智能体团队协作设置已保存，请重试',
      teamSaveFailed: '无法确认智能体团队协作设置已保存，请重试：{message}',
      disableTitle: '确认关闭智能体团队协作？',
      disableDescription: '对话过程中关闭智能体团队协作，将停止共享任务工具和团队协调指令。',
      disableWarning: '关闭后可能影响缓存复用、增加后续 token 用量与开销，并影响当前任务的协作效果。',
      disableCancel: '取消', disableConfirm: '确认关闭', disableClose: '关闭',
      reset: '重置为默认', warning: '更快消耗使用额度', model: '切换模型', back: '返回',
      loading: '正在加载模型', empty: '没有可用模型', unsupported: '此模型未提供思考等级',
      retry: '重试', busy: '正在切换', failed: '切换失败', unavailable: '此会话不能切换模型',
      ultraLabelTitle: '将最高思考强度显示为 “Ultra”',
      ultraLabelDescription: '仅改变显示名称，实际提交的思考强度档位不变。',
      teamButtonTitle: '将 Fast（1.5倍速）按钮替换为智能体团队协作',
      teamButtonDescription: '开启后，在支持智能体团队协作的会话中原 Fast 按钮变为团队开关，保留“用量更多”提示与开启后的动画；关闭后恢复 Fast 按钮。',
      settingsFailed: '保存失败，请重试'
    };
    const en = {
      choose: 'Select model', effort: 'Reasoning effort', providerDefault: 'Default', sectionLabel: 'Reasoning effort slider', fast: '1.5x speed', usage: 'Uses more quota', visual: '(No actual effect)',
      team: 'Agent teamwork', teamHint: 'Shared task board', teamBusy: 'The model is still replying. Try again in a moment',
      teamTurningOn: 'Turning teamwork on…', teamOn: 'Agent teamwork on', teamFail: 'Could not confirm Agent teamwork was saved. Try again.',
      teamSaveFailed: 'Could not confirm the agent teamwork setting was saved. Try again: {message}',
      disableTitle: 'Disable agent teamwork?',
      disableDescription: 'Disabling agent teamwork during a conversation stops the use of shared task tools and team coordination instructions.',
      disableWarning: 'Disabling it may affect cache reuse, increase subsequent token usage and costs, and affect collaboration on the current task.',
      disableCancel: 'Cancel', disableConfirm: 'Disable', disableClose: 'Close',
      reset: 'Reset to default', warning: 'Consumes usage quota faster', model: 'Switch model', back: 'Back',
      loading: 'Loading models', empty: 'No available models', unsupported: 'No reasoning levels for this model',
      retry: 'Retry', busy: 'Switching', failed: 'Selection failed', unavailable: 'Model selection unavailable',
      ultraLabelTitle: 'Show the highest reasoning effort as "Ultra"',
      ultraLabelDescription: 'Changes only the displayed name; the submitted reasoning effort stays the same.',
      teamButtonTitle: 'Replace the Fast (1.5x speed) button with Agent teamwork',
      teamButtonDescription: 'When on, the Fast button in sessions that support Agent teamwork becomes a teamwork toggle while keeping the "Uses more quota" hint and activation animation. Turn it off to restore Fast.',
      settingsFailed: 'Could not save. Try again.'
    };
    // 与原生模型选择控件一致：只有这两个 provider 默认隐藏 off，除非它是模型的默认档位。
    const OFF_HIDDEN_PROVIDERS = new Set(['deepseek-account', 'deepseek-official']);
    const PROVIDER_DEFAULT = '__dsh_codex_provider_default__';
    const SETTINGS_ENTRY = NS;
    const ULTRA_LABEL_FIELD = 'ultraLabel';
    const TEAM_BUTTON_FIELD = 'teamButton';
    const SETTINGS_SECTION = 'reasoning-effort-slider';
    const styles = `
      .dsh-codex-reasoning-effort-slider-root{position:relative;display:inline-flex;font-family:var(--dsw-font-family);font-size:14px;letter-spacing:0}
      .dsh-codex-reasoning-effort-slider-root *,.dsh-codex-reasoning-effort-slider-popup *{box-sizing:border-box;corner-shape:round}
      .dsh-codex-reasoning-effort-slider-root button,.dsh-codex-reasoning-effort-slider-popup button{font:inherit;cursor:pointer;border:0}
      .dsh-codex-reasoning-effort-slider-trigger{display:inline-flex;align-items:center;gap:5px;max-width:250px;height:28px;padding:0 7px;background:transparent;color:var(--dsw-alias-label-caption);border-radius:8px;font-size:13px!important}
      .dsh-codex-reasoning-effort-slider-trigger:hover{background:var(--dsw-alias-interactive-bg-hover)}
      .dsh-codex-reasoning-effort-slider-trigger>.dsh-codex-reasoning-effort-slider-icon{transition:transform .18s ease}
      .dsh-codex-reasoning-effort-slider-trigger[aria-expanded=true]>.dsh-codex-reasoning-effort-slider-icon{transform:rotate(180deg)}
      .dsh-codex-reasoning-effort-slider-trigger[aria-busy=true]{opacity:.7}
      .dsh-codex-reasoning-effort-slider-caption{display:var(--dsh-composer-model-text-display,inline);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
      .dsh-codex-reasoning-effort-slider-trigger.ultra .dsh-codex-reasoning-effort-slider-trigger-effort{color:#9c4ce3}
      .dsh-codex-reasoning-effort-slider-trigger-bolt{width:14px;height:16px;flex:none;fill:currentColor;stroke:currentColor;stroke-width:.7;stroke-linejoin:round;color:var(--dsw-alias-label-primary)}
      .dsh-codex-reasoning-effort-slider-trigger-team{width:14px;height:16px;flex:none;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round;color:var(--dsw-alias-label-primary)}
      .dsh-codex-reasoning-effort-slider-trigger-team circle{fill:currentColor;stroke-width:1.4}
      .dsh-codex-reasoning-effort-slider-compact{display:var(--dsh-composer-model-icon-display,none)}
      .dsh-codex-reasoning-effort-slider-root button:disabled,.dsh-codex-reasoning-effort-slider-popup button:disabled{cursor:default;opacity:.5}
      .dsh-codex-reasoning-effort-slider-root button[aria-disabled=true],.dsh-codex-reasoning-effort-slider-popup button[aria-disabled=true]{cursor:default;opacity:.5}
      .dsh-codex-reasoning-effort-slider-root button:focus-visible,.dsh-codex-reasoning-effort-slider-popup button:focus-visible,.dsh-codex-reasoning-effort-slider-rail:focus-visible{outline:2px solid var(--dsw-focus-ring-color);outline-offset:2px}
      .dsh-codex-reasoning-effort-slider-popup{font-family:var(--dsw-font-family);font-size:14px;letter-spacing:0;position:fixed;bottom:var(--dsh-codex-reasoning-effort-slider-bottom,40px);left:var(--dsh-codex-reasoning-effort-slider-left,12px);width:272px;max-width:calc(100vw - 24px);height:var(--dsh-codex-reasoning-effort-slider-height,104px);max-height:calc(100vh - var(--dsh-codex-reasoning-effort-slider-bottom,40px) - 12px);padding:0;background:var(--dsw-specific-menu,var(--dsw-alias-bg-layer-2));border-radius:14px;box-shadow:var(--dsw-elevation-panel);backdrop-filter:var(--dsw-menu-backdrop-filter);z-index:1100;transform-origin:bottom left;transition:opacity .18s ease,transform .18s ease,height .2s cubic-bezier(.2,.8,.2,1),visibility 0s}
      .dsh-codex-reasoning-effort-slider-popup.closed{opacity:0;pointer-events:none;visibility:hidden;transform:translateY(5px) scale(.98);transition-delay:0s,0s,0s,.18s}
      .dsh-codex-reasoning-effort-slider-pane{position:absolute;left:0;right:0;bottom:0;opacity:1;transform:translateY(0);transition:opacity .14s ease,transform .2s ease,visibility 0s}
      .dsh-codex-reasoning-effort-slider-pane.hidden{opacity:0;pointer-events:none;visibility:hidden;transform:translateY(5px);transition-delay:0s,0s,.14s}
      .dsh-codex-reasoning-effort-slider-main{height:104px}
      .dsh-codex-reasoning-effort-slider-icon{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round;flex:none}
      .dsh-codex-reasoning-effort-slider-small{width:14px;height:14px}
      .dsh-codex-reasoning-effort-slider-tool{position:absolute;top:7px;width:28px;height:28px;display:flex;align-items:center;justify-content:center;padding:0;background:transparent;border-radius:8px;color:var(--dsw-alias-label-caption)}
      .dsh-codex-reasoning-effort-slider-tool:hover{background:var(--dsw-alias-interactive-bg-hover)}
      .dsh-codex-reasoning-effort-slider-fast{left:7px}.dsh-codex-reasoning-effort-slider-reset{right:7px}
      .dsh-codex-reasoning-effort-slider-tool>.dsh-codex-reasoning-effort-slider-icon{width:16px;height:16px}
      .dsh-codex-reasoning-effort-slider-fast.active{color:#3988f6}.dsh-codex-reasoning-effort-slider-popup.ultra .dsh-codex-reasoning-effort-slider-fast.active{color:#9b48eb}
      .dsh-codex-reasoning-effort-slider-bolt{width:15px;height:17px;fill:none;stroke:currentColor;stroke-width:1.5;stroke-linejoin:round}
      .dsh-codex-reasoning-effort-slider-fast.active .dsh-codex-reasoning-effort-slider-bolt{fill:currentColor;stroke-width:.7}
      .dsh-codex-reasoning-effort-slider-team{width:15px;height:17px;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}
      .dsh-codex-reasoning-effort-slider-team circle{fill:currentColor;stroke-width:1.4}
      .dsh-codex-reasoning-effort-slider-model-link{position:absolute;left:43px;right:43px;top:8px;height:42px;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:2px 4px;background:transparent;border-radius:5px;transition:opacity .2s ease}
      .dsh-codex-reasoning-effort-slider-model-link:hover{background:var(--dsw-alias-interactive-bg-hover)}
      .dsh-codex-reasoning-effort-slider-heading{display:flex;gap:3px;justify-content:center;align-items:center;max-width:100%;height:20px;color:#3989e9;font-size:14px;line-height:20px}
      .dsh-codex-reasoning-effort-slider-popup.ultra .dsh-codex-reasoning-effort-slider-heading{color:#9c4ce3}
      .dsh-codex-reasoning-effort-slider-heading .dsh-codex-reasoning-effort-slider-icon{width:10px;height:10px;color:var(--dsw-alias-label-caption)}
      .dsh-codex-reasoning-effort-slider-model{display:block;max-width:100%;height:18px;color:var(--dsw-alias-label-secondary);font-size:12px;line-height:18px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
      .dsh-codex-reasoning-effort-slider-tool,.dsh-codex-reasoning-effort-slider-warning{transition:opacity .2s ease}
      .dsh-codex-reasoning-effort-slider-warning{position:absolute;left:29px;right:29px;top:20px;text-align:center;line-height:18px;font-size:13px;opacity:0;pointer-events:none}
      .dsh-codex-reasoning-effort-slider-warning span{display:inline-block;background:linear-gradient(90deg,#a965dd 0%,#a965dd 42%,#653780 50%,#a965dd 58%,#a965dd 100%);background-size:300% 100%;background-position:0% 0;background-clip:text;-webkit-background-clip:text;color:transparent;-webkit-text-fill-color:transparent}
      .dsh-codex-reasoning-effort-slider-popup.message .dsh-codex-reasoning-effort-slider-model-link,.dsh-codex-reasoning-effort-slider-popup.message .dsh-codex-reasoning-effort-slider-tool{opacity:0;pointer-events:none}
      .dsh-codex-reasoning-effort-slider-popup.message .dsh-codex-reasoning-effort-slider-warning{opacity:1}
      .dsh-codex-reasoning-effort-slider-popup.message .dsh-codex-reasoning-effort-slider-warning span{animation:dsh-codex-reasoning-effort-slider-sweep 1.1s linear .2s 1 both}
      /* 团队开关的进度/结果复用警告行；最多两行显示，避免长文案被 nowrap 截断。 */
      .dsh-codex-reasoning-effort-slider-popup.compact .dsh-codex-reasoning-effort-slider-model-link,.dsh-codex-reasoning-effort-slider-popup.compact .dsh-codex-reasoning-effort-slider-reset{opacity:0;pointer-events:none;visibility:hidden}
      .dsh-codex-reasoning-effort-slider-popup.compact .dsh-codex-reasoning-effort-slider-warning{opacity:1;top:22px;left:44px;right:12px;font-size:12px;line-height:16px;text-align:left}
      .dsh-codex-reasoning-effort-slider-popup.compact .dsh-codex-reasoning-effort-slider-warning span{animation:none;display:-webkit-box;width:100%;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:normal;-webkit-line-clamp:2;-webkit-box-orient:vertical;background:none;color:var(--dsw-alias-label-secondary);-webkit-text-fill-color:currentColor}
      @keyframes dsh-codex-reasoning-effort-slider-sweep{from{background-position:100% 0}to{background-position:0% 0}}
      .dsh-codex-reasoning-effort-slider-rail{position:absolute;left:12px;right:12px;top:65px;height:26px;border-radius:16px;background:var(--dsw-alias-border-l2);touch-action:none;cursor:grab}
      .dsh-codex-reasoning-effort-slider-rail.dragging{cursor:grabbing}
      /* 填充色块只保留左端圆角，右端直角：一直伸到手柄正下方，不与手柄拼出两个圆角接缝 */
      .dsh-codex-reasoning-effort-slider-fill,.dsh-codex-reasoning-effort-slider-sparks{position:absolute;inset:0 auto 0 0;width:calc((100% - 30px)*var(--dsh-codex-reasoning-effort-slider-pos,0) + 15px);border-radius:16px 0 0 16px;overflow:hidden;pointer-events:none;transition:width .18s cubic-bezier(.2,.8,.2,1)}
      .dsh-codex-reasoning-effort-slider-fill{background:#3988f6;overflow:hidden}
      /* 手柄宽度 30，15px 刚好压到第一格；Off 档再压掉这半格，左端不留蓝色残影 */
      .dsh-codex-reasoning-effort-slider-rail[data-effort="off"] .dsh-codex-reasoning-effort-slider-fill,.dsh-codex-reasoning-effort-slider-rail[data-provider-default] .dsh-codex-reasoning-effort-slider-fill{width:0;opacity:0}
      /* 运行中（runActive）思考档位被钉在本次回合的请求上，此时立刻提交会让已保存的历史与请求档位错配 */
      .dsh-codex-reasoning-effort-slider-rail[data-locked]{cursor:not-allowed}
      .dsh-codex-reasoning-effort-slider-popup.locked .dsh-codex-reasoning-effort-slider-knob{cursor:not-allowed}
      .dsh-codex-reasoning-effort-slider-fill:after{content:"";position:absolute;inset:-12px -24px;border-radius:28px;background:linear-gradient(95deg,#3065de 0%,#7757ee 32%,#b052f1 53%,#7d42e7 76%,#5631d0 100%);filter:blur(5px);opacity:0;mask-image:linear-gradient(90deg,transparent 0%,#000 22%,#000 78%,transparent 100%);-webkit-mask-image:linear-gradient(90deg,transparent 0%,#000 22%,#000 78%,transparent 100%);transform:translateX(42%);transform-origin:right center;transition:transform 1.8s cubic-bezier(.16,1,.3,1),opacity 1.25s ease,filter 1.8s ease}
      .dsh-codex-reasoning-effort-slider-popup.ultra .dsh-codex-reasoning-effort-slider-fill:after{opacity:.9;transform:translateX(0)}
      .dsh-codex-reasoning-effort-slider-popup.ultra .dsh-codex-reasoning-effort-slider-fill:before{content:"";position:absolute;inset:-10px -40px;background:linear-gradient(100deg,transparent 18%,#ffffff08 35%,#ffffff30 48%,#ffffff06 66%,transparent 84%);animation:dsh-codex-reasoning-effort-slider-shimmer 4.5s ease-in-out infinite alternate;z-index:1}
      @keyframes dsh-codex-reasoning-effort-slider-colorflow{from{background-position:0 0}to{background-position:100% 0}}
      @keyframes dsh-codex-reasoning-effort-slider-shimmer{from{transform:translateX(-45%)}to{transform:translateX(45%)}}
      .dsh-codex-reasoning-effort-slider-dot{position:absolute;top:11px;left:calc((100% - 30px)*var(--dsh-codex-reasoning-effort-slider-tick) + 15px);width:4px;height:4px;margin-left:-2px;border-radius:50%;background:var(--dsw-alias-label-caption);pointer-events:none;transition:opacity .18s ease .22s,transform .14s ease}
      .dsh-codex-reasoning-effort-slider-dot.passed{background:#ffffff65}.dsh-codex-reasoning-effort-slider-dot.hovered{transform:scale(1.75)}
      .dsh-codex-reasoning-effort-slider-popup.ultra .dsh-codex-reasoning-effort-slider-dot,.dsh-codex-reasoning-effort-slider-popup.fast-mode .dsh-codex-reasoning-effort-slider-dot.covered{opacity:0;transition-delay:0s}
      .dsh-codex-reasoning-effort-slider-sparks{opacity:0;transition:width .18s cubic-bezier(.2,.8,.2,1),opacity .25s ease}
      .dsh-codex-reasoning-effort-slider-popup.fast-mode .dsh-codex-reasoning-effort-slider-sparks{opacity:1;transition-delay:0s,.18s}
      .dsh-codex-reasoning-effort-slider-popup.ultra .dsh-codex-reasoning-effort-slider-sparks{opacity:1}
      .dsh-codex-reasoning-effort-slider-particles{display:block;width:var(--dsh-codex-reasoning-effort-slider-rail-width,248px);height:26px}
      .dsh-codex-reasoning-effort-slider-knob{position:absolute;z-index:2;left:calc((100% - 30px)*var(--dsh-codex-reasoning-effort-slider-pos,0));top:-2px;width:30px;height:30px;border-radius:50%;background:var(--dsw-alias-bg-layer-2);box-shadow:var(--dsw-elevation-panel);border:.5px solid var(--dsw-alias-border-l1);pointer-events:auto;cursor:grab;transform:scale(1);transition:left .18s cubic-bezier(.2,.8,.2,1),transform .14s ease}
      .dsh-codex-reasoning-effort-slider-knob:hover,.dsh-codex-reasoning-effort-slider-rail.dragging .dsh-codex-reasoning-effort-slider-knob{transform:scale(1.08)}
      .dsh-codex-reasoning-effort-slider-rail.dragging .dsh-codex-reasoning-effort-slider-knob{cursor:grabbing}
      .dsh-codex-reasoning-effort-slider-burst{position:absolute;left:calc(100% - 41px);top:-13px;width:52px;height:52px;pointer-events:none;z-index:4}
      .dsh-codex-reasoning-effort-slider-tooltip{position:absolute;bottom:calc(100% + 4px);padding:6px 9px;white-space:nowrap;background:var(--dsw-alias-bg-layer-2);box-shadow:var(--dsw-elevation-panel);border-radius:8px;font-size:12px;line-height:18px;text-align:center;color:var(--dsw-alias-label-primary);opacity:0;pointer-events:none;transition:opacity .12s;z-index:130}
      .dsh-codex-reasoning-effort-slider-tooltip span{color:var(--dsw-alias-label-secondary)}
      .dsh-codex-reasoning-effort-slider-fast .dsh-codex-reasoning-effort-slider-tooltip span{display:block}
      .dsh-codex-reasoning-effort-slider-fast .dsh-codex-reasoning-effort-slider-tooltip span:first-child{color:var(--dsw-alias-label-primary)}
      .dsh-codex-reasoning-effort-slider-fast .dsh-codex-reasoning-effort-slider-tooltip{left:50%;transform:translateX(-50%)}.dsh-codex-reasoning-effort-slider-reset .dsh-codex-reasoning-effort-slider-tooltip{right:-15px}
      .dsh-codex-reasoning-effort-slider-tool:hover .dsh-codex-reasoning-effort-slider-tooltip,.dsh-codex-reasoning-effort-slider-tool:focus-visible .dsh-codex-reasoning-effort-slider-tooltip{opacity:1}
      .dsh-codex-reasoning-effort-slider-models{height:100%;padding:5px;overflow:auto;overscroll-behavior:contain}
      .dsh-codex-reasoning-effort-slider-menu-title{display:flex;align-items:center;justify-content:space-between;height:24px;padding:0 8px;color:var(--dsw-alias-label-caption);font-size:12px}
      .dsh-codex-reasoning-effort-slider-menu-back{display:flex;align-items:center;justify-content:center;flex:none;width:22px;height:22px;padding:0;border-radius:5px;background:transparent;color:inherit}
      .dsh-codex-reasoning-effort-slider-menu-back:hover{background:var(--dsw-alias-interactive-bg-hover)}
      .dsh-codex-reasoning-effort-slider-group{height:22px;padding:3px 8px;color:var(--dsw-alias-label-secondary);font-size:11px}
      .dsh-codex-reasoning-effort-slider-option{width:100%;height:30px;display:flex;align-items:center;justify-content:space-between;gap:8px;text-align:left;padding:0 8px;border-radius:8px;background:transparent;color:var(--dsw-alias-label-primary);font-size:13px!important}
      .dsh-codex-reasoning-effort-slider-option:hover,.dsh-codex-reasoning-effort-slider-option:focus-visible{background:var(--dsw-alias-interactive-bg-hover)}
      .dsh-codex-reasoning-effort-slider-option-name{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;line-height:19px}
      .dsh-codex-reasoning-effort-slider-status{padding:8px;color:var(--dsw-alias-label-secondary);font-size:11px;line-height:16px}
      .dsh-codex-reasoning-effort-slider-error{position:absolute;top:7px;left:37px;right:37px;display:flex;align-items:center;gap:4px;padding:3px 5px;max-height:48px;background:var(--dsw-specific-menu,var(--dsw-alias-bg-layer-2));color:var(--dsw-alias-state-error-primary);border-radius:5px;z-index:5}
      .dsh-codex-reasoning-effort-slider-error-text{overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
      .dsh-codex-reasoning-effort-slider-sr{position:absolute;width:1px;height:1px;padding:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
      .dsh-codex-reasoning-effort-slider-noeffort{position:absolute;top:65px;left:12px;right:12px;text-align:center;font-size:12px;color:var(--dsw-alias-label-secondary)}
      .dsh-codex-reasoning-effort-slider-team-dialog{width:min(440px,100%);max-height:100%}
      .dsh-codex-reasoning-effort-slider-team-dialog-content{min-height:0;overflow-y:auto;overscroll-behavior:contain}
      .dsh-codex-reasoning-effort-slider-team-dialog-copy{min-width:0;overflow-wrap:anywhere;color:var(--dsw-alias-label-secondary);font-size:14px;line-height:22px}
      .dsh-codex-reasoning-effort-slider-team-dialog-copy p{margin:0}
      .dsh-codex-reasoning-effort-slider-team-dialog-copy p+p{margin-top:12px}
      .dsh-codex-reasoning-effort-slider-team-dialog-error{color:var(--dsw-alias-state-error-primary);overflow-wrap:anywhere}
    `;
    const settingsStyles = `
      .dsh-codex-reasoning-effort-slider-settings-page{display:flex;flex-direction:column;gap:16px;width:100%;max-width:760px;min-width:0;padding:8px 0;color:var(--dsw-alias-label-primary)}
      .dsh-codex-reasoning-effort-slider-settings-page-title{margin:0;font-size:18px;line-height:28px;font-weight:500}
      .dsh-codex-reasoning-effort-slider-settings-card{min-width:0;padding:0 16px;border:.5px solid var(--dsw-alias-settings-card-stroke);border-radius:var(--dsw-radius-xl);background:var(--dsw-alias-settings-card-fill)}
      .dsh-codex-reasoning-effort-slider-settings-row{display:flex;align-items:center;justify-content:space-between;gap:24px;padding:16px 0;font-family:var(--dsw-font-family)}
      .dsh-codex-reasoning-effort-slider-settings-row+.dsh-codex-reasoning-effort-slider-settings-row{border-top:.5px solid var(--dsw-alias-border-l1)}
      .dsh-codex-reasoning-effort-slider-settings-copy{min-width:0}
      .dsh-codex-reasoning-effort-slider-settings-title{font-size:14px;line-height:20px;color:var(--dsw-alias-label-primary)}
      .dsh-codex-reasoning-effort-slider-settings-description{margin-top:4px;color:var(--dsw-alias-label-secondary);font-size:12px;line-height:18px}
      .dsh-codex-reasoning-effort-slider-settings-error{margin-top:4px;color:var(--dsw-alias-state-error-primary);font-size:12px;line-height:18px}
      .dsh-codex-reasoning-effort-slider-settings-switch{box-sizing:border-box;position:relative;flex:none;width:36px;height:20px;padding:2px;border:0;border-radius:999px;corner-shape:round;background:var(--dsw-alias-border-l3);cursor:pointer}
      .dsh-codex-reasoning-effort-slider-settings-switch[aria-checked="true"]{background:var(--dsw-alias-brand-primary)}
      .dsh-codex-reasoning-effort-slider-settings-switch:disabled{cursor:default;opacity:.5}
      .dsh-codex-reasoning-effort-slider-settings-switch:focus-visible{outline:var(--dsw-focus-ring-width) solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary));outline-offset:2px}
      .dsh-codex-reasoning-effort-slider-settings-switch-thumb{display:block;width:16px;height:16px;border-radius:50%;corner-shape:round;background:var(--dsw-alias-switch-thumb);transition:transform 120ms ease}
      .dsh-codex-reasoning-effort-slider-settings-switch[aria-checked="true"] .dsh-codex-reasoning-effort-slider-settings-switch-thumb{transform:translateX(16px);background:var(--dsw-alias-label-primary-foreground)}
    `;
    const particleSeeds = [[17,15],[20,12],[28,18],[48,21],[69,23],[95,15],[112,20],
      [134,15],[138,24],[150,9],[165,20],[177,10],[190,22],[198,26],[217,15],
      [237,18],[254,12],[275,24],[290,14],[315,20]];
    const FAST_BOLT_PATH = 'M14.4 2Q16 .2 15.8 2.5L15.1 8.5H20.5Q22 8.5 21 9.8L10.7 21.7Q9 23.4 9.2 21.2L10 14.2H4.2Q2.6 14.2 3.6 12.9L14.4 2Z';
    function BoltGlyph({ trigger = false }) {
      return h('svg', {
        className: `dsh-codex-reasoning-effort-slider-${trigger ? 'trigger-bolt' : 'bolt'}`,
        viewBox: '0 0 24 24', 'aria-hidden': true
      }, h('path', { d: FAST_BOLT_PATH }));
    }
    function TeamGlyph({ trigger = false }) {
      return h('svg', {
        className: `dsh-codex-reasoning-effort-slider-${trigger ? 'trigger-team' : 'team'}`,
        viewBox: '0 0 24 24', 'aria-hidden': true
      },
      h('path', { d: 'M12 8v4.2M12 12.2 6.4 15.6M12 12.2l5.6 3.4' }),
      h('circle', { cx: 12, cy: 5.4, r: 2.4 }),
      h('circle', { cx: 5.2, cy: 18, r: 2.2 }),
      h('circle', { cx: 18.8, cy: 18, r: 2.2 }));
    }
    function icon(name, small = false) {
      const paths = {
        chevron: 'm9 18 6-6-6-6', down: 'm6 9 6 6 6-6',
        reset: 'M3 11a9 9 0 1 1 2.6 7M3 4v7h7',
        check: 'm20 6-11 11-5-5', back: 'm15 18-6-6 6-6',
        model: 'M12 3 3 8l9 5 9-5-9-5ZM3 12l9 5 9-5M3 16l9 5 9-5'
      };
      return h('svg', { className: `dsh-codex-reasoning-effort-slider-icon${small ? ' dsh-codex-reasoning-effort-slider-small' : ''}`, viewBox: '0 0 24 24', 'aria-hidden': true },
        h('path', { d: paths[name] || paths.model }));
    }
    function Selector({ directory, load, select, setTeamMode, available, locked, sessionId, t, useSession, useProjection, useSessions, readDeploymentDefault, useUltraLabel = () => undefined, useTeamButton = () => undefined }) {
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
      const teamProjectionOn = teamProjection && typeof teamProjection.enabled === 'boolean' ? teamProjection.enabled : undefined;
      const addressedSubagent = useSession(s => s.subagent !== null) ?? false;
      const listedSubagent = useSessions(snapshot => snapshot.byId[sessionId]?.origin === 'subagent') ?? false;
      const sessionRunning = useSession(s => s.running) ?? false;
      const selection = state.pending || state.current;
      const group = state.groups.find(g => g.id === selection?.provider);
      const model = group?.models.find(m => m.id === selection?.model);
      const reasoning = model?.reasoning;
      const hidesOff = OFF_HIDDEN_PROVIDERS.has(selection?.provider);
      const efforts = (reasoning?.efforts || []).filter(e =>
        !hidesOff || e.id !== 'off' || e.id === reasoning?.defaultEffort);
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
      const displayed = preview || savedEffort;
      const index = Math.max(0, sliderEfforts.findIndex(e => e.id === displayed));
      const fraction = sliderEfforts.length > 1 ? index / (sliderEfforts.length - 1) : 0;
      const ultra = displayed !== undefined && displayed === topEffort;
      const modelName = model?.name || selection?.model || t('choose');
      // 回合进行中先记下完整选择，等回合结束后再统一提交。
      // 运行状态来自宿主插槽提供的 useSession 标准属性，不再探测已移除的 sessions 服务方法。
      const disabled = Boolean(locked || !available || state.pending);
      const teamOn = teamLocal !== null ? teamLocal : teamProjectionOn === true;
      const showTeamButton = teamButtonEnabled && teamProjectionOn !== undefined && available
        && !addressedSubagent && !listedSubagent;
      const boostActive = showTeamButton ? teamOn : fast;
      const motion = useRef({ speed: 0, from: 0, target: 0, changedAt: 0, travel: 0, burst: 0 });
      latest.current = { open: present, visible: open, fast: boostActive, ultra, pane, disabled };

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
        else if (id !== topEffort) {
          timersRef.current.forEach(clearTimeout);
          motion.current.burst = 0;
          setMessage(false);
        }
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
      function selectionWithEffort(provider, model, effort) {
        return {
          provider, model,
          ...(effort === undefined || effort === PROVIDER_DEFAULT ? {} : { reasoningEffort: effort })
        };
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
      async function confirmDisableTeam() {
        if (confirmSaving) return;
        setConfirmError(null);
        setConfirmSaving(true);
        // 投影回来之前先用本地值隐藏开启动画。
        setTeamLocal(false);
        try {
          const failure = await (typeof setTeamMode === 'function'
            ? setTeamMode(false)
            : Promise.reject(new Error(t('teamFail'))));
          if (failure) throw new Error(String(failure));
          if (mountedRef.current) setConfirmOpen(false);
        } catch (cause) {
          if (typeof console !== 'undefined') console.warn('[effort-slider] team disable failed', cause);
          const message = String((cause && cause.message) || cause || '');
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
          const failure = await (typeof setTeamMode === 'function'
            ? setTeamMode(true)
            : Promise.reject(new Error(t('teamFail'))));
          if (failure) throw new Error(String(failure));
          if (mountedRef.current && latest.current.visible) showNotice(t('teamOn'), 1500);
        } catch (cause) {
          if (typeof console !== 'undefined') console.warn('[effort-slider] team toggle failed', cause);
          const message = String((cause && cause.message) || cause || '');
          // 宿主可能已写入选择却在持久化时失败；清除乐观值，让 agentTeam 投影决定最终显示。
          if (mountedRef.current) setTeamLocal(null);
          if (mountedRef.current && latest.current.visible) {
            showNotice(/busy|running|generat|stream|in.?progress|locked|replying|turn/i.test(message) ? t('teamBusy') : t('teamFail'), 3000);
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
      useLayoutEffect(() => {
        if (!open) return;
        let layoutFrame = 0;
        function outside(event) {
          if (!rootRef.current?.contains(event.target) && !popupRef.current?.contains(event.target)) close();
        }
        function escape(event) {
          if (event.key !== 'Escape') return;
          event.preventDefault();
          event.stopPropagation();
          if (latest.current.pane === 'models') setPane('effort');
          else close();
        }
        function align() {
          const trigger = triggerRef.current?.getBoundingClientRect();
          const popup = popupRef.current;
          if (!trigger || !popup) return;
          const width = Math.min(272, innerWidth - 24);
          const left = Math.max(12, Math.min((trigger.left + trigger.right - width) / 2, innerWidth - width - 12));
          // 弹层已 portal 到 body，定位变量必须写在弹层自身（跨树无法从 root 继承）
          const anchor = popupRef.current ?? rootRef.current;
          anchor.style.setProperty('--dsh-codex-reasoning-effort-slider-left', `${left}px`);
          anchor.style.setProperty('--dsh-codex-reasoning-effort-slider-bottom', `${Math.max(12, innerHeight - trigger.top + 8)}px`);
        }
        function resized() {
          cancelAnimationFrame(layoutFrame);
          const until = performance.now() + 500;
          function settle() {
            align();
            if (performance.now() < until) layoutFrame = requestAnimationFrame(settle);
          }
          layoutFrame = requestAnimationFrame(settle);
        }
        document.addEventListener('pointerdown', outside);
        document.addEventListener('keydown', escape, true);
        window.addEventListener('resize', resized);
        document.addEventListener('scroll', align, true);
        align();
        return () => {
          document.removeEventListener('pointerdown', outside);
          document.removeEventListener('keydown', escape, true);
          window.removeEventListener('resize', resized);
          document.removeEventListener('scroll', align, true);
          cancelAnimationFrame(layoutFrame);
        };
      }, [open]);
      useEffect(() => {
        if (!present || pane !== 'effort') return;
        let frame = 0, last = 0, width = 248;
        const rail = railRef.current, canvas = canvasRef.current, burst = burstRef.current;
        if (!rail || !canvas || !burst) return;
        const ctx = canvas.getContext('2d'), bctx = burst.getContext('2d');
        const observer = new ResizeObserver(entries => {
          width = entries[0].contentRect.width || 248;
          canvas.width = Math.round(width * 2);
          rail.style.setProperty('--dsh-codex-reasoning-effort-slider-rail-width', `${width}px`);
        });
        observer.observe(rail);
        function draw(time) {
          const delta = last ? Math.min(time - last, 50) / 1000 : 0;
          last = time;
          const current = latest.current;
          const m = motion.current;
          const target = current.ultra && current.fast ? 1 : 0;
          if (target !== m.target) {
            m.from = m.speed; m.target = target; m.changedAt = time;
          }
          const p = Math.min(1, Math.max(0, (time - m.changedAt) / (m.target ? 600 : 750)));
          m.speed = m.from + (m.target - m.from) * p * p * (3 - 2 * p);
          if (current.ultra) m.travel += delta * m.speed;
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          bctx.clearRect(0, 0, 144, 144);
          if (current.open) {
            const t = time / 1000, speed = current.ultra ? m.speed : 0;
            particleSeeds.forEach(([px, py], i) => {
              const phase = i * 2.39;
              const offset = current.ultra ? m.travel * (145 + i % 6 * 17) : 0;
              const x = ((px / 346 * width - offset + Math.sin(t * 9 + phase) * .7 * (1 - speed)) % width + width) % width;
              const y = (py + Math.cos(t * 10 + phase) * .55 * (1 - speed) + Math.sin(t * 1.3 + phase) * .8 * speed) * 26 / 36;
              const idle = .55 + .3 * (.5 + .5 * Math.sin(t * 1.1 + phase));
              const moving = .3 + .45 * (.5 + .5 * Math.sin(t * 2.4 + phase));
              const radius = (i % 7 === 0 ? 2.1 : i % 4 === 0 ? 1.55 : 1.1) * 26 / 36;
              ctx.beginPath(); ctx.arc(x * 2, y * 2, radius * 2, 0, Math.PI * 2);
              ctx.fillStyle = `rgba(255,255,255,${idle + (moving - idle) * speed})`; ctx.fill();
            });
            if (m.burst && time - m.burst < 520) {
              const age = (time - m.burst) / 1000;
              for (let i = 0; i < 22; i++) {
                const angle = i * 2.399 + .18;
                const x = 72 + Math.cos(angle) * (43 + (48 + i % 5 * 12) * age * 2);
                const y = 72 + Math.sin(angle) * (43 + (48 + i % 4 * 10) * age * 2);
                bctx.beginPath(); bctx.arc(x, y, (i % 6 === 0 ? 2.3 : 1.35) * 2 * (1 - age), 0, Math.PI * 2);
                bctx.fillStyle = `rgba(165,107,233,${.7 * (1 - age / .52)})`; bctx.fill();
              }
            }
          }
          frame = requestAnimationFrame(draw);
        }
        frame = requestAnimationFrame(draw);
        return () => { cancelAnimationFrame(frame); observer.disconnect(); };
      }, [sliderEfforts.length, pane, present]);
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
        timersRef.current.forEach(clearTimeout);
        motion.current.burst = 0;
        setMessage(false);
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
        timersRef.current.forEach(clearTimeout);
        motion.current.burst = 0;
        setMessage(false);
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
        if (id === undefined) return '';
        if (id === PROVIDER_DEFAULT) return t('providerDefault');
        if (ultraLabelEnabled && topEffort !== undefined && id === topEffort) return 'Ultra';
        if (reasoning) return reasoning.efforts.find(e => e.id === id)?.name ?? id;
        return state.retainedEffort || id;
      }
      const currentLabel = effortLabel(displayed) || state.retainedEffort || '';
      const triggerLabel = effortLabel(savedEffort) || state.retainedEffort || '';
      const modelCount = state.groups.reduce((count, provider) => count + provider.models.length, 0);
      const menuHeight = 34 + Math.max(1, modelCount) * 30 + (state.groups.length > 1 ? state.groups.length * 22 : 0);
      const modelsView = h('div', { className: `dsh-codex-reasoning-effort-slider-pane dsh-codex-reasoning-effort-slider-models${pane !== 'models' ? ' hidden' : ''}`,
        role: 'menu', 'aria-label': t('model'), inert: pane !== 'models' ? true : undefined, onKeyDown: modelKeyDown },
        h('div', { className: 'dsh-codex-reasoning-effort-slider-menu-title' }, t('choose'),
          h('button', { className: 'dsh-codex-reasoning-effort-slider-menu-back', role: 'menuitem', 'aria-label': t('back'), title: t('back'), onClick: () => setPane('effort') }, icon('back', true))),
        ...state.groups.map(provider => h('div', { key: provider.id },
          state.groups.length > 1 ? h('div', { className: 'dsh-codex-reasoning-effort-slider-group' }, provider.name) : null,
          ...provider.models.map(option => h('button', {
            key: option.id, className: 'dsh-codex-reasoning-effort-slider-option', role: 'menuitemradio',
            'aria-checked': selection?.provider === provider.id && selection?.model === option.id,
            disabled: busy, onClick: () => chooseModel(provider.id, option)
          }, h('span', { className: 'dsh-codex-reasoning-effort-slider-option-name', title: option.name }, option.name),
          selection?.provider === provider.id && selection?.model === option.id ? icon('check', true) : null)))),
        !state.groups.length ? h('div', { className: 'dsh-codex-reasoning-effort-slider-status' }, state.status === 'loading' ? t('loading') : t('empty')) : null);
      // 弹层必须 portal 到 body：聊天面板带 backdrop-filter 时会给 position:fixed 的后代
      // 重新创建包含块，弹层会按面板坐标漂移。
      const popupNode = h('section', { className: classes, ref: popupRef, role: 'dialog', 'aria-label': pane === 'models' ? t('model') : t('effort'),
        'aria-hidden': !open, inert: !open ? true : undefined, style: { '--dsh-codex-reasoning-effort-slider-height': `${pane === 'models' ? menuHeight : 104}px` } },
          modelsView,
          h('div', { className: `dsh-codex-reasoning-effort-slider-pane dsh-codex-reasoning-effort-slider-main${pane !== 'effort' ? ' hidden' : ''}`, inert: pane !== 'effort' ? true : undefined },
            h('button', {
              className: `dsh-codex-reasoning-effort-slider-tool dsh-codex-reasoning-effort-slider-fast${boostActive ? ' active' : ''}`,
              'aria-label': showTeamButton ? t('team') : t('fast'), 'aria-pressed': boostActive,
              'aria-busy': showTeamButton ? teamPending : undefined, title: showTeamButton ? t('team') : undefined,
              'aria-disabled': showTeamButton && teamPending ? true : undefined,
              disabled: showTeamButton ? Boolean(locked) : undefined,
              onClick: showTeamButton ? toggleTeam : () => setFast(!fast)
            },
              showTeamButton ? h(TeamGlyph) : h(BoltGlyph),
              h('span', { className: 'dsh-codex-reasoning-effort-slider-tooltip', role: 'tooltip' },
                h('span', null, showTeamButton ? t('team') : t('fast')),
                h('span', null, t('usage')),
                h('span', null, showTeamButton ? t('teamHint') : t('visual')))),
            h('button', { className: 'dsh-codex-reasoning-effort-slider-model-link', onClick: () => setPane('models'), 'aria-label': t('model'), title: modelName },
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
      const disableModal = h(Modal, {
        open: confirmOpen, tone: 'warning', title: t('disableTitle'), closeLabel: t('disableClose'),
        onClose: closeDisableConfirm,
        className: 'dsh-codex-reasoning-effort-slider-team-dialog',
        contentClassName: 'dsh-codex-reasoning-effort-slider-team-dialog-content',
        footer: h(React.Fragment, null,
          h(Button, { variant: 'outline', disabled: confirmSaving, 'data-modal-autofocus': true, onClick: closeDisableConfirm }, t('disableCancel')),
          h(Button, { variant: 'primary', disabled: confirmSaving, onClick: confirmDisableTeam }, t('disableConfirm')))
      }, h('div', { className: 'dsh-codex-reasoning-effort-slider-team-dialog-copy' },
        h('p', null, t('disableDescription')),
        h('p', null, t('disableWarning')),
        confirmError !== null
          ? h('p', { role: 'alert', className: 'dsh-codex-reasoning-effort-slider-team-dialog-error' },
            t('teamSaveFailed', { message: confirmError || t('teamFail') }))
          : null));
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
    function UltraLabelRow({ useUltraLabel = () => undefined, setUltraLabel = async () => false, t }) {
      const setting = useUltraLabel(value => value);
      const [busy, setBusy] = useState(false);
      const [failed, setFailed] = useState(false);
      const enabled = setting?.value?.ultraLabel === true;
      const disabled = busy || !setting || setting.status !== 'ready' || !setting.writable;
      function toggle() {
        if (disabled) return;
        setFailed(false);
        setBusy(true);
        Promise.resolve().then(() => setUltraLabel(!enabled)).then((accepted) => {
          setFailed(accepted === false);
        }, () => {
          setFailed(true);
        }).finally(() => {
          setBusy(false);
        });
      }
      return h('div', { className: 'dsh-codex-reasoning-effort-slider-settings-row' },
        h('div', { className: 'dsh-codex-reasoning-effort-slider-settings-copy' },
          h('div', { className: 'dsh-codex-reasoning-effort-slider-settings-title' }, t('ultraLabelTitle')),
          h('div', { className: 'dsh-codex-reasoning-effort-slider-settings-description', id: 'dsh-codex-reasoning-effort-slider-ultra-label-description' }, t('ultraLabelDescription')),
          failed ? h('div', { className: 'dsh-codex-reasoning-effort-slider-settings-error', role: 'alert' }, t('settingsFailed')) : null),
        h('button', {
          type: 'button', role: 'switch', 'aria-checked': enabled, 'aria-label': t('ultraLabelTitle'),
          'aria-describedby': 'dsh-codex-reasoning-effort-slider-ultra-label-description',
          disabled, className: 'dsh-codex-reasoning-effort-slider-settings-switch', onClick: toggle
      }, h('span', { className: 'dsh-codex-reasoning-effort-slider-settings-switch-thumb' })));
    }
    function TeamButtonRow({ useTeamButton = () => undefined, setTeamButton = async () => false, t }) {
      const setting = useTeamButton(value => value);
      const [busy, setBusy] = useState(false);
      const [failed, setFailed] = useState(false);
      const enabled = setting?.value?.teamButton === true;
      const disabled = busy || !setting || setting.status !== 'ready' || !setting.writable;
      function toggle() {
        if (disabled) return;
        setFailed(false);
        setBusy(true);
        Promise.resolve().then(() => setTeamButton(!enabled)).then((accepted) => {
          setFailed(accepted === false);
        }, () => {
          setFailed(true);
        }).finally(() => {
          setBusy(false);
        });
      }
      return h('div', { className: 'dsh-codex-reasoning-effort-slider-settings-row' },
        h('div', { className: 'dsh-codex-reasoning-effort-slider-settings-copy' },
          h('div', { className: 'dsh-codex-reasoning-effort-slider-settings-title' }, t('teamButtonTitle')),
          h('div', { className: 'dsh-codex-reasoning-effort-slider-settings-description', id: 'dsh-codex-reasoning-effort-slider-team-button-description' }, t('teamButtonDescription')),
          failed ? h('div', { className: 'dsh-codex-reasoning-effort-slider-settings-error', role: 'alert' }, t('settingsFailed')) : null),
        h('button', {
          type: 'button', role: 'switch', 'aria-checked': enabled, 'aria-label': t('teamButtonTitle'),
          'aria-describedby': 'dsh-codex-reasoning-effort-slider-team-button-description',
          disabled, className: 'dsh-codex-reasoning-effort-slider-settings-switch', onClick: toggle
        }, h('span', { className: 'dsh-codex-reasoning-effort-slider-settings-switch-thumb' })));
    }
    function SettingsPage({ useUltraLabel, setUltraLabel, useTeamButton, setTeamButton, t }) {
      return h(React.Fragment, null,
        h('style', null, settingsStyles),
        h('div', { className: 'dsh-codex-reasoning-effort-slider-settings-page' },
          h('h2', { className: 'dsh-codex-reasoning-effort-slider-settings-page-title' }, t('sectionLabel')),
          h('div', { className: 'dsh-codex-reasoning-effort-slider-settings-card' },
            h(UltraLabelRow, { useUltraLabel, setUltraLabel, t }),
            h(TeamButtonRow, { useTeamButton, setTeamButton, t }))));
    }
    function SectionIcon({ size = 16 }) {
      return h('svg', {
        width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true
      }, h('path', { d: 'M12 3 3 8l9 5 9-5-9-5ZM3 12l9 5 9-5M3 16l9 5 9-5' }));
    }
    return {
      inject: ['slots', 'modelDirectories', 'sessions', 'uiSession', 'locale', 'remote', 'remote.models', 'configForms'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, { zh, en }));
        const t = ctx.locale.bind(NS);
        const configForm = ctx.configForms.get(SETTINGS_ENTRY);
        // Agent Teams 是可选能力：不要把它放进静态 inject，否则未提供该服务的
        // DSH 组合会连整个滑块插件都无法加载。这里惰性读取，缺失时保留 Fast。
        const teamRemote = () => {
          try {
            return typeof ctx.get === 'function' ? ctx.get('remote.agentTeams') : undefined;
          } catch {
            return undefined;
          }
        };
        ctx.effect(() => ctx.configForms.whileServed([SETTINGS_ENTRY], () => {
          const disposeSection = ctx.slots.inject('settings.section', () => ctx.slots.register({
            name: 'settings.section',
            id: SETTINGS_SECTION,
            order: 30,
            label: () => t('sectionLabel'),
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
            label: () => t('sectionLabel')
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
              setTeamMode: enabled => {
                const teams = teamRemote();
                if (!teams) return Promise.resolve('unavailable');
                return teams.setEnabled(sessionId, enabled).then(response => (
                  response && response.ok ? null : ((response && response.error && response.error.message) || 'unavailable')
                ));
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
  }
});
