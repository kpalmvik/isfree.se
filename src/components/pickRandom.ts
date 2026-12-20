// Picks n distinct items with a partial Fisher–Yates shuffle on a copy.
// The random function is injectable so tests can be deterministic.
const pickRandom = <T>(
  list: readonly T[],
  n: number,
  random: () => number = Math.random,
): T[] => {
  const copy = [...list];
  const count = Math.min(n, copy.length);

  for (let i = 0; i < count; i++) {
    const j = i + Math.floor(random() * (copy.length - i));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }

  return copy.slice(0, count);
};

export default pickRandom;
