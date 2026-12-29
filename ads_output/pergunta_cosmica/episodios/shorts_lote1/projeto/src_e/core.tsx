import React, { useEffect, useState, useContext, useMemo } from "react";
import { AbsoluteFill, Sequence, Audio, staticFile, useCurrentFrame, useVideoConfig, interpolate, spring, continueRender, delayRender } from "remotion";
import { theme } from "./theme";
import { DATA } from "./data";
import { SceneFx } from "./components/Motion";
import { Grain, Vignette } from "./components/Layers";
import { Dust, LightLeaks } from "./fx";
import { cl } from "./cl";

export const FPS = 30;
export const VO = 0.35; // voice offset (s)
export const TAIL = 1.4;
/** background beds (nature, water, wind, drones): kept well under the voice */
const AMB = new Set(["forest", "rain", "waves", "underwater", "windflow", "space_amb", "quake", "solarwind"]);
const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]/g, "");
export const durationOf = (k: string) => Math.round((DATA[k].end + VO + TAIL) * FPS);

export const Ctx = React.createContext<string>("asteroide");
/** absolute frame where `word` (nth match in the whole short) starts */
export const useW = () => {
  const k = useContext(Ctx);
  return (word: string, n = 0) => {
    const l = DATA[k].words.filter((x) => norm(x.w) === norm(word));
    const h = l[n] ?? l[0]; if (!h) throw new Error(`word ${k}:${word}`);
    return Math.round((h.s + VO) * FPS);
  };
};
/** absolute frame where sentence g starts */
export const useG = () => { const k = useContext(Ctx); return (g: number) => Math.round((DATA[k].words.find((w) => w.g === g)!.s + VO) * FPS); };
/** absolute time (s) of a scene-relative frame */
export const useT = (start: number) => { const f = useCurrentFrame(); return (f + start) / FPS; };

const useFonts = () => {
  const [h] = useState(() => delayRender("fonts"));
  useEffect(() => { Promise.all([600, 800, 900].map((w) => new FontFace(theme.fonts.display, `url(${staticFile(`fonts/montserrat-latin-${w}-normal.woff2`)})`, { weight: String(w) }).load().then((ff) => document.fonts.add(ff)))).then(() => continueRender(h)); }, [h]);
};

/* 3-word captions, active word in a white box */
const Captions: React.FC = () => {
  const k = useContext(Ctx); const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const W = DATA[k].words;
  const pages = useMemo(() => { const p: (typeof W)[] = []; let cur: typeof W = [];
    W.forEach((w, i) => { cur.push(w); const nx = W[i + 1]; if (cur.length === 3 || !nx || nx.g !== w.g || /[.?!:,]$/.test(w.w)) { p.push(cur); cur = []; } }); return p; }, [k]);
  const t = f / fps - VO;
  const pi = pages.findIndex((p, i) => t >= p[0].s - 0.05 && (i === pages.length - 1 ? t <= p[p.length - 1].e + 0.6 : t < pages[i + 1][0].s - 0.05));
  if (pi < 0) return null;
  const page = pages[pi];
  const p = spring({ frame: f - Math.round((page[0].s + VO) * fps) + 2, fps, config: theme.spring.snappy });
  return <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", top: 1480 }}>
    <div style={{ display: "flex", gap: 18, flexWrap: "wrap", justifyContent: "center", maxWidth: 960, transform: `translateY(${interpolate(p, [0, 1], [24, 0])}px) scale(${interpolate(p, [0, 1], [0.9, 1])})`, opacity: p }}>
      {page.map((w, i) => { const a = t >= w.s - 0.03 && t <= w.e + 0.08;
        return <span key={i} style={{ fontFamily: theme.fonts.display, fontWeight: 900, fontSize: 70, letterSpacing: "-0.02em", textTransform: "uppercase", color: a ? theme.colors.ink : theme.colors.text, background: a ? "#FFFFFF" : "transparent", padding: "2px 14px", borderRadius: 14, transform: `scale(${a ? 1.08 : 1})`, WebkitTextStroke: a ? undefined : "2px rgba(0,0,0,0.85)", textShadow: a ? undefined : "0 6px 18px rgba(0,0,0,0.8)", paintOrder: "stroke fill" } as React.CSSProperties}>{w.w.replace(/[.,:!?]$/, "")}</span>; })}
    </div></AbsoluteFill>;
};
const Grade: React.FC = () => <AbsoluteFill style={{ pointerEvents: "none" }}>
  <AbsoluteFill style={{ backgroundColor: "#312e81", mixBlendMode: "soft-light", opacity: 0.18 }} />
  <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.35), transparent 18%, transparent 72%, rgba(0,0,0,0.5))" }} /></AbsoluteFill>;
const Progress: React.FC<{ total: number }> = ({ total }) => { const f = useCurrentFrame(); return <div style={{ position: "absolute", top: 0, left: 0, height: 8, width: `${(f / total) * 100}%`, background: theme.colors.primary }} />; };
const Handle: React.FC = () => <div style={{ position: "absolute", top: 46, width: "100%", textAlign: "center", fontFamily: theme.fonts.display, fontWeight: 800, fontSize: 30, color: "rgba(255,255,255,.75)", letterSpacing: "0.04em" }}>❔ @perguntacosmica</div>;

export type SceneDef = { at: (W: ReturnType<typeof useW>, G: ReturnType<typeof useG>) => number; C: React.FC<{ start: number }> };
export type SfxDef = { at: (W: ReturnType<typeof useW>, G: ReturnType<typeof useG>) => number; src: string; vol?: number; dur?: number };

const Inner: React.FC<{ k: string; scenes: SceneDef[]; sfx: SfxDef[]; stem?: string }> = ({ k, scenes, sfx, stem }) => {
  const vV = stem === "bg" ? 0 : 1, vB = stem === "voice" ? 0 : 1;
  useFonts();
  const W = useW(), G = useG(); const total = durationOf(k);
  const cuts = [0, ...scenes.slice(1).map((s) => s.at(W, G)), total];
  const voEnd = Math.round((DATA[k].end + VO) * FPS);
  return <AbsoluteFill style={{ background: theme.colors.bg }}>
    {scenes.map((S, i) => <Sequence key={i} from={cuts[i]} durationInFrames={cuts[i + 1] - cuts[i]}><SceneFx first={i === 0} last={i === scenes.length - 1}><S.C start={cuts[i]} /></SceneFx></Sequence>)}
    <Dust n={28} /><LightLeaks cuts={cuts.slice(1, -1)} /><Captions /><Grade /><Progress total={total} /><Handle /><Grain /><Vignette />
    <Sequence from={Math.round(VO * FPS)}><Audio src={staticFile(`e/vo/${k}.mp3`)} volume={vV} /></Sequence>
    <Audio src={staticFile(`e/music/${k}.mp3`)} volume={(fr) => interpolate(fr, [0, 10, voEnd, voEnd + 10, total - 20, total], [0, 0.15, 0.15, 0.32, 0.32, 0], cl) * vB} />
    {cuts.slice(1, -1).map((c, i) => <Sequence key={`w${i}`} from={Math.max(0, c - 6)} durationInFrames={40}><Audio src={staticFile("e/sfx/whoosh.mp3")} volume={0.12 * vB} /></Sequence>)}
    {sfx.map((s, i) => <Sequence key={`s${i}`} from={Math.max(0, s.at(W, G))} durationInFrames={s.dur ?? 150}><Audio src={staticFile(`e/sfx/${s.src}.mp3`)} volume={(fr) => (s.vol ?? 0.25) * (AMB.has(s.src) ? 0.4 : 0.8) * interpolate(fr, [0, 8, (s.dur ?? 150) - 14, s.dur ?? 150], [0, 1, 1, 0], cl) * vB} /></Sequence>)}
  </AbsoluteFill>;
};
export const Short: React.FC<{ k: string; scenes: SceneDef[]; sfx: SfxDef[]; stem?: string }> = (p) => <Ctx.Provider value={p.k}><Inner {...p} /></Ctx.Provider>;
