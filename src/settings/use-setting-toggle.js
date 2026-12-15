import { useState } from '../runtime.js';

export function useSettingToggle(setting, enabled, setValue) {
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const disabled = busy || !setting || setting.status !== 'ready' || !setting.writable;
  function toggle() {
    if (disabled) return;
    setFailed(false);
    setBusy(true);
    Promise.resolve().then(() => setValue(!enabled)).then((accepted) => {
      setFailed(accepted === false);
    }, () => {
      setFailed(true);
    }).finally(() => {
      setBusy(false);
    });
  }
  return { disabled, failed, toggle };
}
