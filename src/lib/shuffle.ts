/** A new order in which nothing stays where it was, so a shuffle always shows. A single item has nowhere to go. */
export function shuffled<T>(items: readonly T[], random: () => number = Math.random): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    // Never i itself: that is what keeps every item moving.
    const j = Math.floor(random() * i);
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
