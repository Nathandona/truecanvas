import { useSyncExternalStore } from "react";

/**
 * The one button of the page. Every version on the page reads it from here, so
 * changing it once really does change it everywhere.
 */
export const COLORS = ["coral", "lemon", "white", "black"] as const;
export type ButtonColor = (typeof COLORS)[number];

export const DEFAULT_LABEL = "Reserve a piece";
export const CLIENT_LABEL = "Book a visit";
export const MAX_LABEL = 16;

interface SharedButton {
  color: ButtonColor;
  label: string;
  /** Counts label changes made with a click. Typing does not animate, so it does not count. */
  labelSwaps: number;
  /** The button was changed at least once, by the opening or by the visitor */
  changed: boolean;
  /** The change has reached every version in the hero, so the line can leave it */
  settled: boolean;
}

const initial: SharedButton = { color: "white", label: DEFAULT_LABEL, labelSwaps: 0, changed: false, settled: false };
let state = initial;
const listeners = new Set<() => void>();

function set(next: Partial<SharedButton>) {
  state = { ...state, ...next };
  listeners.forEach((listener) => listener());
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};

export const getButton = () => state;
export const setColor = (color: ButtonColor) => set({ color, changed: true });
export const nextColor = () => setColor(COLORS[(COLORS.indexOf(state.color) + 1) % COLORS.length]);
export const typeLabel = (label: string) => set({ label: label.slice(0, MAX_LABEL) });
export const swapLabel = (label: string) => set({ label, labelSwaps: state.labelSwaps + 1 });
export const settle = () => set({ settled: true });

export function useButton() {
  return useSyncExternalStore(subscribe, getButton, () => initial);
}

/** What the button looked like before the change, which is also what production still shows. */
export const colorBefore = (color: ButtonColor): ButtonColor => (color === "white" ? "coral" : "white");

const FRENCH: Record<string, string> = { [DEFAULT_LABEL]: "Réserver une pièce", [CLIENT_LABEL]: "Prendre rendez-vous" };
export const inFrench = (label: string) => FRENCH[label] ?? label;
