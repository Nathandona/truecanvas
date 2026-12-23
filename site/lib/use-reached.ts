import { useCallback, useSyncExternalStore } from "react";

/** Dispatched on an element when the coral line reaches it, and again when it leaves. */
export const LINE_EVENT = "line";

/** Whether the coral line is on the element with this `data-line` name right now. */
export function useReached(name?: string) {
  const find = useCallback(() => (name ? document.querySelector(`[data-line="${name}"]`) : null), [name]);
  const subscribe = useCallback(
    (listener: () => void) => {
      const el = find();
      el?.addEventListener(LINE_EVENT, listener);
      return () => el?.removeEventListener(LINE_EVENT, listener);
    },
    [find],
  );
  return useSyncExternalStore(subscribe, () => find()?.hasAttribute("data-on") ?? false, () => false);
}
