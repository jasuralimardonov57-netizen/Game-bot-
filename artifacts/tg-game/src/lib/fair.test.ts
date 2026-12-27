import { describe, expect, it } from "vitest";
import { hiloNext, hiloStepMult, limboResult, rand, randInt } from "./fair";

describe("halol tasodif", () => {
  it("tanga taxminan 50/50 tushadi", () => {
    let heads = 0;
    const n = 40000;
    for (let i = 0; i < n; i++) if (randInt(2) === 0) heads++;
    expect(heads / n).toBeGreaterThan(0.48);
    expect(heads / n).toBeLessThan(0.52);
  });

  it("rand 0 va 1 orasida", () => {
    for (let i = 0; i < 1000; i++) { const r = rand(); expect(r).toBeGreaterThanOrEqual(0); expect(r).toBeLessThan(1); }
  });

  it("limbo: x2 ga yetish ehtimoli 0.97/2", () => {
    expect(limboResult(0)).toBe(1);
    expect(limboResult(0.5)).toBe(1.94);
    expect(limboResult(0.515)).toBe(2);
    let hit = 0;
    const n = 40000;
    for (let i = 0; i < n; i++) if (limboResult() >= 2) hit++;
    expect(hit / n).toBeGreaterThan(0.465);
    expect(hit / n).toBeLessThan(0.505);
  });

  it("hi-lo: koeffitsiyent imkoniyatga teskari, qaytim 96%", () => {
    expect(hiloStepMult(12, true)).toBe(0);
    expect(hiloStepMult(0, false)).toBe(0);
    expect(hiloStepMult(6, true)).toBe(1.92);
    expect(hiloStepMult(11, true)).toBe(11.52);
    for (let r = 0; r < 13; r++) for (let i = 0; i < 50; i++) expect(hiloNext(r)).not.toBe(r);
  });
});
