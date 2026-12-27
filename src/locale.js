export const zh = {
  choose: '选择模型', effort: '思考等级', providerDefault: 'Default', sectionLabel: '思考强度滑块', fast: '1.5倍速', usage: '用量更多', visual: '(无实际作用)',
  team: '智能体团队协作', teamHint: '共享任务板协作', teamBusy: '模型正在输出，稍后再试',
  teamTurningOn: '正在开启团队…', teamOn: '已开启智能体团队协作', teamFail: '无法确认智能体团队协作设置已保存，请重试',
  teamDefaultFailed: '本次会话已切换，无法确认新会话的默认值是否已保存',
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

export const en = {
  choose: 'Select model', effort: 'Reasoning effort', providerDefault: 'Default', sectionLabel: 'Reasoning effort slider', fast: '1.5x speed', usage: 'Uses more quota', visual: '(No actual effect)',
  team: 'Agent teamwork', teamHint: 'Shared task board', teamBusy: 'The model is still replying. Try again in a moment',
  teamTurningOn: 'Turning teamwork on…', teamOn: 'Agent teamwork on', teamFail: 'Could not confirm Agent teamwork was saved. Try again.',
  teamDefaultFailed: 'Team mode changed for this session. Could not confirm the default was saved for new sessions.',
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
