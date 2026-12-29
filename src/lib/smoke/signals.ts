/** Lets any part of the page ask for smoke. Nothing happens when the smoke is off, unsupported or still loading. */

export interface Emitter {
  /** Where the smoke comes from right now, in window pixels. Null while that place is off screen. */
  place: () => { x: number; y: number } | null;
  seconds: number;
  /** How much smoke per second. 1 is a thin wisp, 6 a thick plume. */
  density: number;
  /** How fast it rises, in window heights per second. */
  rise: number;
  /** In window heights. */
  radius: number;
}

interface Listener {
  emit: (emitter: Emitter) => () => void;
  gust: () => void;
  begin: () => void;
}

let listener: Listener | null = null;

/** Called by the smoke itself. */
export function listen(next: Listener): () => void {
  listener = next;
  return () => {
    if (listener === next) listener = null;
  };
}

/** Starts a source of smoke. Returns a function that stops it early. */
export const emit = (emitter: Emitter): (() => void) => listener?.emit(emitter) ?? (() => {});

/** One small puff from a point in the window. */
export const puff = (x: number, y: number) =>
  emit({ place: () => ({ x, y }), seconds: 0.2, density: 9, rise: 0.4, radius: 0.042 });

/** Wind from the left that clears the air. */
export const gust = () => listener?.gust();

/** The opening no longer holds back the hero's own smoke. */
export const begin = () => listener?.begin();

/*
  The switch in the header. It stays hidden until the smoke is known to work, so the server and the first render
  always say "hidden".
*/
export type SwitchState = "hidden" | "on" | "off";

const KEY = "smoke";
let state: SwitchState = "hidden";
const watchers = new Set<() => void>();

export const smokeSwitch = {
  read: () => state,
  readOnServer: (): SwitchState => "hidden",
  watch(watcher: () => void) {
    watchers.add(watcher);
    return () => void watchers.delete(watcher);
  },
  set(next: SwitchState) {
    if (state === next) return;
    state = next;
    watchers.forEach((w) => w());
  },
  /** What the visitor chose last time, if they did. Storage can be blocked. */
  saved(): "on" | "off" | null {
    try {
      const value = localStorage.getItem(KEY);
      return value === "on" || value === "off" ? value : null;
    } catch {
      return null;
    }
  },
  choose(next: "on" | "off") {
    try {
      localStorage.setItem(KEY, next);
    } catch {
      // It still works for this visit.
    }
    smokeSwitch.set(next);
  },
};
