/** Where a card of the carousel lies. Positions are in percent of the card's own size. */
export interface Pose {
  x: number;
  y: number;
  turn: number;
  scale: number;
  opacity: number;
  layer: number;
}

const wrap = (n: number, count: number) => ((n % count) + count) % count;

/** The place in the ring that this number stands for, from 0. */
export const placeOf = (n: number, count: number) => wrap(Math.round(n), count);

/**
 * How far a place is from the front: 0 is the front, -1 the next one on the left, 1 the next one on the right.
 * The cards form a ring, so this is always the short way round.
 */
export function away(place: number, front: number, count: number): number {
  const half = count / 2;
  return wrap(place - front + half, count) - half;
}

/** The cards lie like a hand of cards: the front one straight, the others turned and further back. */
export function pose(offset: number, count: number): Pose {
  const far = Math.abs(offset);
  const side = Math.sign(offset);
  return {
    x: side * (far <= 1 ? far * 54 : 54 + (far - 1) * 36),
    y: 2.2 * far ** 2,
    turn: offset * 4,
    scale: 1 - far * 0.07,
    // Halfway round the ring a card changes sides, so it has to be gone by then.
    opacity: count < 3 ? 1 : Math.min(1, Math.max(0, (count / 2 - far) / 0.4)),
    layer: 100 - Math.round(far * 10),
  };
}

/** All cards in one pile. It turns the other way in the second half of a shuffle. */
export function pile(offset: number, half: 1 | 2): Pose {
  const way = half === 1 ? 1 : -1;
  return { x: way * offset * 3, y: 2, turn: way * offset * 5, scale: 0.92, opacity: 1, layer: 100 - Math.round(Math.abs(offset) * 10) };
}
