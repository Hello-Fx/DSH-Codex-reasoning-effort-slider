import { useLayoutEffect } from '../../runtime.js';

export function usePopupLayout({ open, rootRef, popupRef, triggerRef, latest, close, setPane }) {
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
      popup.style.setProperty('--dsh-codex-reasoning-effort-slider-left', `${left}px`);
      popup.style.setProperty('--dsh-codex-reasoning-effort-slider-bottom', `${Math.max(12, innerHeight - trigger.top + 8)}px`);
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
}
