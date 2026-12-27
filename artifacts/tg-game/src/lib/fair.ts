/**
 * Halol tasodif: natija avval tushadi, yutuq shundan kelib chiqadi.
 * Hech qaysi funksiya o'yinchi tanlovini yoki admin foizini bilmaydi.
 * Uy foydasi faqat ochiq ko'rsatilgan koeffitsiyentlarda.
 */
export function rand(): number {
  const c = globalThis.crypto;
  if (c?.getRandomValues) {
    const b = new Uint32Array(1);
    c.getRandomValues(b);
    return b[0] / 4294967296;
  }
  return Math.random();
}

/** 0..n-1 oralig'ida teng ehtimolli butun son */
export function randInt(n: number): number {
  return Math.floor(rand() * n);
}

export function pickOne<T>(items: readonly T[]): T {
  return items[randInt(items.length)];
}

/** Limbo: natija >= x bo'lish ehtimoli 0.97 / x */
export const LIMBO_RTP = 0.97;
export function limboResult(u: number = rand()): number {
  const raw = LIMBO_RTP / (1 - u);
  return Math.max(1, Math.min(1000, Math.floor(raw * 100) / 100));
}

/** Hi-Lo: 13 ta daraja (0..12), keyingi karta boshqa 12 darajadan teng ehtimol bilan */
export const HILO_RTP = 0.96;
export function hiloWays(rank: number, higher: boolean): number {
  return higher ? 12 - rank : rank;
}
export function hiloStepMult(rank: number, higher: boolean): number {
  const ways = hiloWays(rank, higher);
  if (ways <= 0) return 0;
  return Math.floor((HILO_RTP * 12 / ways) * 100) / 100;
}
export function hiloNext(rank: number): number {
  const f = randInt(12);
  return f >= rank ? f + 1 : f;
}
