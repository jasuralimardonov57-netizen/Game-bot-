import { Ambient } from "@/components/casino/GameAtmosphere";
import StageFx from "@/components/casino/StageFx";
import { useState, useRef, useEffect } from "react";
import { useLang } from "@/lib/lang-context";
import { useTheme, GAME_BG, pageBg, GOLD } from "@/lib/theme-context";
import { useBet } from "@/lib/use-bet";
import { randInt } from "@/lib/fair";
import { sfx } from "@/lib/sound";
import { g, GAME_NAMES } from "@/lib/game-i18n";
import GameHeader from "@/components/GameHeader";
import BetPanel from "@/components/casino/BetPanel";
import PlayButton from "@/components/casino/PlayButton";
import ResultBanner from "@/components/casino/ResultBanner";
import TableFrame from "@/components/casino/TableFrame";
import PlinkoBoard from "@/components/casino/PlinkoBoard";

type Risk = "low" | "mid" | "high";
const ROW_OPTIONS = [8, 12, 16] as const;

/** To'lov jadvallari: shar har qoziqda 50/50 chapga yoki o'ngga ketadi (binomial taqsimot) */
const TABLES: Record<number, Record<Risk, number[]>> = {
  8: {
    low: [3.3, 1.95, 1.44, 1.13, 0, 1.13, 1.44, 1.95, 3.3], // qaytim 95.7%
    mid: [7.1, 2.6, 1.41, 0.97, 0, 0.97, 1.41, 2.6, 7.1], // qaytim 95.1%
    high: [15, 3.9, 1.29, 0.71, 0, 0.71, 1.29, 3.9, 15], // qaytim 95.4%
  },
  12: {
    low: [5.3, 2.8, 1.91, 1.49, 1.17, 1.12, 0, 1.12, 1.17, 1.49, 1.91, 2.8, 5.3], // qaytim 95.7%
    mid: [15, 5.6, 2.8, 1.67, 1.11, 0.97, 0, 0.97, 1.11, 1.67, 2.8, 5.6, 15], // qaytim 95.3%
    high: [48, 11, 4, 1.61, 0.97, 0.85, 0, 0.85, 0.97, 1.61, 4, 11, 48], // qaytim 95.3%
  },
  16: {
    low: [8.4, 4.2, 2.5, 1.78, 1.46, 1.25, 1.15, 1.1, 0, 1.1, 1.15, 1.25, 1.46, 1.78, 2.5, 4.2, 8.4], // qaytim 95.5%
    mid: [39, 12, 5.8, 2.9, 1.74, 1.26, 1.06, 1.01, 0, 1.01, 1.06, 1.26, 1.74, 2.9, 5.8, 12, 39], // qaytim 95.4%
    high: [160, 36, 11, 4.4, 1.78, 1.16, 0.98, 0.93, 0, 0.93, 0.98, 1.16, 1.78, 4.4, 11, 36, 160], // qaytim 95.6%
  },
};

export default function Plinko() {
  const { lang } = useLang();
  const { theme, ts } = useTheme();
  const { bet, betInput, setBetInput, quick, settle, canPlay, busy, setBusy, saving } = useBet("plinko");
  const [risk, setRisk] = useState<Risk>("mid");
  const [rows, setRows] = useState<number>(12);
  const [drop, setDrop] = useState<{ id: number; target: number } | null>(null);
  const [won, setWon] = useState<boolean | null>(null);
  const [amount, setAmount] = useState(0);
  const [last, setLast] = useState<number[]>([]);
  const [width, setWidth] = useState(320);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const idRef = useRef(0);
  const pegTick = useRef(0);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setWidth(Math.max(240, el.clientWidth)));
    ro.observe(el);
    setWidth(Math.max(240, el.clientWidth));
    return () => ro.disconnect();
  }, []);

  const mults = TABLES[rows][risk];

  const play = () => {
    if (!canPlay) return;
    setBusy(true);
    setWon(null);
    // shar har qatorda teng ehtimol bilan chapga yoki o'ngga sakraydi
    let target = 0;
    for (let i = 0; i < rows; i++) target += randInt(2);
    sfx.spin();
    setDrop({ id: ++idRef.current, target });
  };

  const onLanded = async (idx: number) => {
    const mult = mults[idx];
    setLast((l) => [mult, ...l].slice(0, 8));
    const w = await settle(mult);
    setAmount(w);
    setWon(mult >= 1);
    setBusy(false);
  };

  const onPeg = () => {
    const now = performance.now();
    if (now - pegTick.current > 55) { pegTick.current = now; sfx.click(); }
  };

  return (
    <div className="min-h-screen flex flex-col relative isolate" style={{ background: pageBg(theme, GAME_BG.plinko) }}>
      <Ambient behind color="#ec4899" layer="bubbles" syms={["coin1", "star"]} live={busy} />
      <GameHeader icon="gem" title={` ${GAME_NAMES.plinko[lang]}`} subtitle={`x${Math.max(...mults)}`} />
      <div className="flex-1 px-4 pb-8 flex flex-col gap-3 items-center">

        {/* oxirgi natijalar */}
        <div className="w-full flex gap-1.5 overflow-x-auto">
          {last.map((m, i) => (
            <span key={i} className="shrink-0 text-[11px] font-black px-2.5 py-1 rounded-xl"
              style={{
                background: m > 0 ? "rgba(57,196,111,0.16)" : "rgba(239,68,68,0.14)",
                color: m > 0 ? "#39c46f" : "#f87171",
                border: `1px solid ${m > 0 ? "rgba(57,196,111,0.3)" : "rgba(239,68,68,0.28)"}`,
              }}>x{m}</span>
          ))}
        </div>

        <StageFx pattern="rain" syms={["coin1", "star"]} color="#ec4899" result={won} active={busy} big>
        <TableFrame skin="blue" title="PLINKO PRO" bulbs bulbsActive={busy}>
          <div ref={wrapRef} className="rounded-2xl overflow-hidden"
            style={{
              background: "radial-gradient(ellipse at 50% 0%, rgba(80,170,255,0.16) 0%, rgba(3,16,31,0.94) 70%)",
              border: "1px solid rgba(120,190,255,0.35)",
              boxShadow: "inset 0 8px 24px rgba(0,0,0,0.6)",
            }}>
            <PlinkoBoard rows={rows} mults={mults} width={width} drop={drop} onLanded={onLanded} onPeg={onPeg} />
          </div>
        </TableFrame>
        </StageFx>

        {/* qatorlar */}
        <div className="w-full grid grid-cols-3 gap-2">
          {ROW_OPTIONS.map((r) => (
            <button key={r} disabled={busy} onClick={() => { setRows(r); sfx.select(); }}
              className="py-2 rounded-xl text-[11px] font-black active:scale-95 disabled:opacity-40 transition-all"
              style={{
                background: rows === r ? GOLD.frame : "linear-gradient(180deg,rgba(20,50,90,0.85),rgba(6,20,40,0.9))",
                color: rows === r ? "#2a1c00" : "#9fc5ef",
                border: `1px solid ${rows === r ? "#ffd766" : "rgba(120,190,255,0.3)"}`,
              }}>{r} QATOR</button>
          ))}
        </div>

        {/* risk */}
        <div className="w-full grid grid-cols-3 gap-2">
          {(["low", "mid", "high"] as const).map((r) => (
            <button key={r} disabled={busy} onClick={() => { setRisk(r); sfx.select(); }}
              className="py-2.5 rounded-xl text-xs font-black active:scale-95 disabled:opacity-40 transition-all"
              style={{
                background: risk === r
                  ? "linear-gradient(180deg,#5fb0ec 0%,#b3121f 55%,#4f0810 100%)"
                  : "linear-gradient(180deg,rgba(20,50,90,0.85),rgba(6,20,40,0.9))",
                color: risk === r ? "#fff" : "#9fc5ef",
                border: `1px solid ${risk === r ? "#bfe3ff" : "rgba(120,190,255,0.3)"}`,
                boxShadow: risk === r ? "0 4px 0 #072a56, 0 0 16px rgba(61,143,214,0.5)" : "0 3px 0 rgba(0,0,0,0.4)",
              }}>
              {r === "low" ? g("low", lang) : r === "mid" ? g("mid", lang) : g("high", lang)}
            </button>
          ))}
        </div>

        <ResultBanner win={won} text={won ? g("win", lang) : g("lose", lang)} amount={amount} />
        <div className="bet-dock">
          <BetPanel value={betInput} onChange={setBetInput} onQuick={quick} disabled={busy} />
          <PlayButton label={` ${g("play", lang)} · ${bet.toLocaleString()}`} onClick={play} disabled={!canPlay} />
        </div>
        {saving && <p className="text-xs" style={{ color: ts.textSub }}>...</p>}
      </div>
    </div>
  );
}
