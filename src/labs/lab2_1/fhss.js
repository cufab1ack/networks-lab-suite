import { rng } from './codes.js';

export const HOP_COUNT = 32;

export function makeSequence(channels, seed) {
  const rand = rng(seed);
  return Array.from({ length: HOP_COUNT }, () => Math.floor(rand() * channels));
}

export function goodChannels(channels, badSet) {
  const good = [];
  for (let c = 0; c < channels; c++) if (!badSet.has(c)) good.push(c);
  return good;
}

export function simulateFhss({ channels, sequence, sequence2, badSet, afh, user2 }) {
  const good = goodChannels(channels, badSet);
  const hops = sequence.map((orig, i) => {
    let used = orig, remapped = false;
    if (afh && badSet.has(orig) && good.length > 0) {
      used = good[(orig + i) % good.length];
      remapped = true;
    }
    let u2 = null, collision = false;
    if (user2 && sequence2) {
      u2 = sequence2[i];
      collision = (u2 === used);
    }
    return { i, orig, used, remapped, hit: badSet.has(used), u2, collision };
  });

  const hitsRaw = sequence.filter(c => badSet.has(c)).length;
  const hits = hops.filter(h => h.hit).length;
  const collisions = hops.filter(h => h.collision).length;

  return {
    hops, total: hops.length, hitsRaw, hits, collisions,
    lossRaw: hops.length ? hitsRaw / hops.length : 0,
    loss: hops.length ? hits / hops.length : 0,
    allBad: good.length === 0
  };
}
