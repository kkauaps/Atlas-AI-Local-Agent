import React from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, Easing } from "remotion";
import { theme } from "./theme";
import { wordT, segT } from "./time";
import { cl } from "./cl";
import { H, Rise, Pill, Title, useAbsSpring } from "./ui";
import { Canvas3D, Stars, Glow, Earth, MoonBody, V3 } from "./three";
import { Shine } from "./fx";
import { Neptune2D, Dive2D, Crystal2D, DiamondRain, Lab2D, Bottle2D, Stars2D } from "./flat2d";

type P = { start: number };
export const useT = (start: number) => { const f = useCurrentFrame(); const { fps } = useVideoConfig(); return (f + start) / fps; };
const F = (s: number) => Math.round(s * 30);
const W = (seg: number, w: string, n = 0) => F(wordT(seg, w, n));
const eio = Easing.bezier(0.65, 0, 0.35, 1);
const Y = theme.colors.primary;
const big = (c = "#fff", s = 84): React.CSSProperties => ({ ...H, fontSize: s, color: c, textShadow: c === Y ? `0 0 40px ${theme.colors.glow}, 0 8px 30px rgba(0,0,0,.85)` : H.textShadow });

/* ---------- shared helpers ---------- */
const hmm = (n: number) => 0.1 * Math.pow(2, n);
export const fmtH = (n: number) => { const mm = hmm(n);
  if (mm < 10) return `${mm.toFixed(1).replace(".", ",")} mm`;
  if (mm < 1000) return `${(mm / 10).toFixed(mm < 100 ? 1 : 0).replace(".", ",")} cm`;
  if (mm < 1e6) return `${Math.round(mm / 1000).toLocaleString("pt-BR")} m`;
  return `${Math.round(mm / 1e6).toLocaleString("pt-BR")} km`; };
const Counter: React.FC<{ n: number; top?: number; sub?: string }> = ({ n, top = 1180, sub }) => (
  <AbsoluteFill style={{ top, alignItems: "center" }}>
    <div style={{ padding: "18px 40px", borderRadius: 28, background: "rgba(5,8,20,.72)", border: `3px solid ${Y}`, boxShadow: `0 0 50px ${theme.colors.glow}`, textAlign: "center" }}>
      <div style={{ fontFamily: theme.fonts.display, fontWeight: 800, fontSize: 34, color: "#cbd5e1", letterSpacing: "0.08em" }}>{Math.round(n)} DOBRAS</div>
      <div style={{ fontFamily: theme.fonts.display, fontWeight: 900, fontSize: 86, color: Y, lineHeight: 1.05 }}>{fmtH(Math.round(n))}</div>
      {sub && <div style={{ fontFamily: theme.fonts.display, fontWeight: 800, fontSize: 36, color: "#fff" }}>{sub}</div>}
    </div>
  </AbsoluteFill>
);
const paperMat = (c = "#f5f3ee") => <meshStandardMaterial color={c} roughness={0.85} />;
const Lights: React.FC = () => <><ambientLight intensity={0.35} /><directionalLight position={[3, 5, 4]} intensity={2.4} color="#fff4e0" /><directionalLight position={[-4, 2, -3]} intensity={1.6} color="#7aa7ff" /></>;

/* ================= STYLE CARD ================= */
export const Card: React.FC<P & { n: 1 | 2; label: string; color: string }> = ({ start, n, label, color }) => {
  const f = useCurrentFrame(); const p = useAbsSpring(start + 2, start, theme.spring.bouncy);
  const o = interpolate(f, [0, 5, 38, 45], [0, 1, 1, 0], cl);
  return <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 45%, ${color}55, #03040a 65%)`, alignItems: "center", justifyContent: "center", opacity: o }}>
    <div style={{ transform: `scale(${0.6 + 0.4 * p})`, textAlign: "center" }}>
      <div style={{ ...H, fontSize: 70, color: "#cbd5e1", letterSpacing: "0.12em" }}>ESTILO</div>
      <div style={{ ...H, fontSize: 380, color, lineHeight: 0.9, textShadow: `0 0 80px ${color}` }}>{n}</div>
      <div style={{ ...H, fontSize: 96 }}>{label}</div>
    </div>
  </AbsoluteFill>;
};

/* ================= CASE 1 — 3D: paper folds to the Moon ================= */
const FoldSheet: React.FC<{ t: number }> = ({ t }) => {
  const k = Math.max(0, t) / 1.25; const i = Math.min(3, Math.floor(k)); const ph = eio(Math.min(1, (k - i) * 1.4));
  const w = 1.4 / Math.pow(2, i), d = 1.0, th = 0.012 * Math.pow(2, i);
  return <group rotation={[0, 0.5, 0]}>
    <mesh position={[-w / 4, th / 2, 0]}><boxGeometry args={[w / 2, th, d]} />{paperMat()}</mesh>
    <group rotation={[0, 0, i < 3 ? ph * Math.PI * 0.999 : 0]}><mesh position={[w / 4, th / 2, 0]}><boxGeometry args={[w / 2, th, d]} />{paperMat("#ffffff")}</mesh></group>
  </group>;
};
export const C1Fold: React.FC<P> = ({ start }) => {
  const t = useT(start), t0 = start / 30;
  return <AbsoluteFill>
    <Canvas3D pos={[Math.sin((t - t0) * 0.25) * 0.8 + 0.6, 3.4, 4.6]} tgt={[0, -0.3, 0]} fov={40}>
      <Stars /><Lights />
      <FoldSheet t={t - t0 - 0.6} />
      <MoonBody pos={[1.6, 3.4, -6]} r={0.9} spin={t * 0.05} /><Glow pos={[1.6, 3.4, -6.2]} size={4} color="#dbe7ff" opacity={0.35} />
      <mesh position={[0, -0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[2.2, 64]} /><meshStandardMaterial color="#1a1d2a" roughness={0.9} /></mesh>
    </Canvas3D>
    <Title top={190}>
      <Rise at={start + 4} start={start}><div style={big()}>DOBRE UM PAPEL</div></Rise>
      <Rise at={W(1, "quarenta") - 3} start={start} cfg={theme.spring.bouncy}><Shine at={W(1, "quarenta")} start={start}><div style={big(Y, 96)}>42 VEZES…</div></Shine></Rise>
      <Rise at={W(1, "lua") - 3} start={start}><div style={big("#fff", 72)}>E ELE CHEGA À LUA 🌕</div></Rise>
    </Title>
  </AbsoluteFill>;
};
export const C1Macro: React.FC<P> = ({ start }) => {
  const t = useT(start);
  const drop = interpolate(t, [wordT(1, "dobra") - 0.3, wordT(1, "dobra") + 0.4], [1, 0], { ...cl, easing: Easing.out(Easing.bounce) });
  const pill = useAbsSpring(W(1, "dobra") + 4, start, theme.spring.bouncy);
  const lbl = useAbsSpring(W(1, "milimetro") - 6, start);
  return <AbsoluteFill>
    <Canvas3D pos={[2.6 + Math.sin(t * 0.3) * 0.2, 0.45, 2.4]} tgt={[0, 0.05, 0]} fov={30}>
      <Stars /><Lights />
      <mesh position={[0, 0.05, 0]}><boxGeometry args={[3, 0.1, 2]} />{paperMat()}</mesh>
      <mesh position={[0, 0.15 + drop * 1.2, 0]} rotation={[0, 0, drop * 0.3]}><boxGeometry args={[3, 0.1, 2]} />{paperMat("#ffffff")}</mesh>
    </Canvas3D>
    <Title top={200}><Rise at={start + 4} start={start}><div style={big()}>UMA FOLHA COMUM</div></Rise></Title>
    <AbsoluteFill style={{ top: 560, alignItems: "center", opacity: lbl }}><Pill bg="#fff" size={64}>≈ 0,1 mm</Pill></AbsoluteFill>
    <AbsoluteFill style={{ top: 1180, alignItems: "center", transform: `scale(${pill})`, opacity: pill }}><Pill bg={Y} size={110} glow>× 2</Pill>
      <div style={{ ...big("#fff", 46), marginTop: 16 }}>A CADA DOBRA</div></AbsoluteFill>
  </AbsoluteFill>;
};
export const C1Stack: React.FC<P> = ({ start }) => {
  const t = useT(start);
  const n = interpolate(t, [start / 30, wordT(1, "sete"), wordT(1, "dez"), wordT(1, "mao")], [2, 7, 7, 10], { ...cl, easing: eio });
  const H0 = 1.4; const hv = H0 * Math.pow(2, n - 10); // 10 folds = full height
  const nb = useAbsSpring(W(1, "caderno") - 4, start), hd = useAbsSpring(W(1, "mao") - 4, start);
  return <AbsoluteFill>
    <Canvas3D pos={[2.6, 1.6, 3.6]} tgt={[0, 0.35, 0]} fov={36}>
      <Stars /><Lights />
      <mesh position={[0, hv / 2, 0]}><boxGeometry args={[0.8, Math.max(0.002, hv), 1.1]} />{paperMat()}</mesh>
      {Array.from({ length: 12 }).map((_, i) => <mesh key={i} position={[0.401, (i + 0.5) * hv / 12, 0]}><boxGeometry args={[0.002, Math.max(0.0005, hv / 40), 1.1]} /><meshBasicMaterial color="#c9c4b8" /></mesh>)}
      <group position={[-1.0, 0, 0.2]} scale={[1, nb, 1]}><mesh position={[0, H0 * Math.pow(2, 7 - 10) / 2, 0]}><boxGeometry args={[0.7, H0 * Math.pow(2, 7 - 10), 0.95]} /><meshStandardMaterial color="#2563eb" roughness={0.5} /></mesh></group>
      <group position={[1.05, 0, 0.1]} scale={[hd, hd, hd]}><mesh position={[0, 0.7, 0]}><boxGeometry args={[0.32, 1.4, 0.12]} /><meshStandardMaterial color="#d69a7a" roughness={0.6} /></mesh></group>
      <mesh position={[0, -0.005, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[2.4, 64]} /><meshStandardMaterial color="#1a1d2a" /></mesh>
    </Canvas3D>
    <Title top={190}><Rise at={start + 4} start={start}><div style={big()}>A ESPESSURA</div><div style={big(Y)}>DOBRA</div></Rise></Title>
    <AbsoluteFill style={{ top: 800, left: 120, opacity: nb, alignItems: "flex-start" }}><Pill bg="#2563eb" color="#fff" size={40}>CADERNO</Pill></AbsoluteFill>
    <AbsoluteFill style={{ top: 760, left: 760, opacity: hd, alignItems: "flex-start" }}><Pill bg="#d69a7a" size={40}>MÃO</Pill></AbsoluteFill>
    <Counter n={n} />
  </AbsoluteFill>;
};
export const C1Sky: React.FC<P> = ({ start }) => {
  const t = useT(start);
  const n = interpolate(t, [start / 30, wordT(1, "quilometro"), wordT(1, "trinta") , wordT(1, "espaco")], [11, 23, 23, 30], { ...cl, easing: eio });
  const rise = interpolate(t, [start / 30, wordT(1, "espaco") + 0.4], [0, 1], { ...cl, easing: eio });
  const camY = 1 + rise * 26;
  const sky = new THREE.Color("#4a86c5").lerp(new THREE.Color("#02030a"), Math.min(1, rise * 1.25));
  const sp = useAbsSpring(W(1, "fronteira") - 4, start, theme.spring.bouncy);
  const clouds = React.useMemo(() => Array.from({ length: 22 }).map((_, i) => [Math.sin(i * 7.1) * 6, 6 + (i % 7) * 1.1, -3 - (i * 1.7) % 6, 1.2 + (i % 4) * 0.5] as number[]), []);
  return <AbsoluteFill>
    <Canvas3D pos={[3.4, camY, 6]} tgt={[0, camY + 1.2, 0]} fov={50} bg={`#${sky.getHexString()}`}>
      {rise > 0.55 && <Stars />}<Lights />
      <mesh position={[0, 15, 0]}><boxGeometry args={[0.8, 30, 1.1]} />{paperMat()}</mesh>
      {clouds.map(([x, y, z, s], i) => <Glow key={i} pos={[x, y, z]} size={s * 2.2} color="#ffffff" opacity={0.75 * (1 - Math.max(0, rise - 0.6) * 2)} />)}
      <group position={[-8 + (t - start / 30) * 3, 9.5, -2]} rotation={[0, 0, 0.05]}>
        <mesh rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.16, 0.12, 2.2, 16]} /><meshStandardMaterial color="#e5e7eb" /></mesh>
        <mesh position={[0.1, 0, 0]}><boxGeometry args={[0.5, 0.04, 2.2]} /><meshStandardMaterial color="#cbd5e1" /></mesh>
        <mesh position={[-1, 0.3, 0]}><boxGeometry args={[0.3, 0.5, 0.04]} /><meshStandardMaterial color="#cbd5e1" /></mesh>
      </group>
      <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[40, 64]} /><meshStandardMaterial color="#2f5d3a" /></mesh>
    </Canvas3D>
    <Title top={190}><Rise at={start + 4} start={start}><div style={big()}>ELA NÃO</div><div style={big(Y)}>PARA DE CRESCER</div></Rise></Title>
    <AbsoluteFill style={{ top: 980, alignItems: "center", opacity: sp, transform: `scale(${0.8 + 0.2 * sp})` }}><Pill bg="#a78bfa" color="#fff" size={44}>FRONTEIRA DO ESPAÇO · 100 km</Pill></AbsoluteFill>
    <Counter n={n} />
  </AbsoluteFill>;
};
export const C1Moon: React.FC<P> = ({ start }) => {
  const t = useT(start);
  const n = interpolate(t, [start / 30 + 0.1, wordT(1, "quilometros", 1) + 0.2], [30, 42], { ...cl, easing: eio });
  const L = 0.05 + 4.15 * Math.pow(2, n - 42) * 1.14; // reaches the moon (4.15 units) a bit past
  const exp = interpolate(t, [wordT(1, "esse") - 0.3, wordT(1, "exponencial") + 0.3], [0, 1], { ...cl, easing: eio });
  const moonL = useAbsSpring(W(1, "lua", 1) - 4, start, theme.spring.bouncy);
  const top: V3 = [0, -1.6 + L, 0];
  return <AbsoluteFill>
    <Canvas3D pos={[1.2 - exp * 0.4, 0.6, 6.8 + exp * 1.5]} tgt={[0, 0.5, 0]} fov={46}>
      <Stars /><Lights />
      <Earth pos={[0, -2.8, 0]} r={1.25} spin={t * 0.15} />
      <MoonBody pos={[0.25, 2.55, 0]} r={0.36} spin={t * 0.05} />
      <mesh position={[0, -1.6 + L / 2, 0]}><boxGeometry args={[0.07, L, 0.07]} /><meshBasicMaterial color="#ffffff" /></mesh>
      <Glow pos={top} size={0.9} color="#FBBF24" opacity={1} />
      {n > 41.6 && <Glow pos={[0.25, 2.55, 0.3]} size={2.2} color="#fde68a" opacity={0.7} />}
    </Canvas3D>
    <Title top={170}><Rise at={start + 4} start={start}><div style={big(Y, 104)}>42 DOBRAS</div></Rise></Title>
    <AbsoluteFill style={{ top: 420, left: 600, opacity: moonL, alignItems: "flex-start" }}><Pill bg="#fff" size={34}>LUA · 384.400 km</Pill></AbsoluteFill>
    {exp > 0.01 && <AbsoluteFill style={{ top: 1080, alignItems: "center", opacity: exp }}>
      <svg width="760" height="360" viewBox="0 0 760 360"><rect width="760" height="360" rx="28" fill="rgba(5,8,20,.75)" stroke="#334155" strokeWidth="3" />
        <path d={Array.from({ length: 61 }).map((_, i) => { const x = 40 + i * 11.3; const y = 320 - 280 * Math.pow(i / 60, 6); return `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`; }).join(" ")} fill="none" stroke={Y} strokeWidth="9" strokeLinecap="round" strokeDasharray="1400" strokeDashoffset={1400 * (1 - exp)} />
        <text x="380" y="70" textAnchor="middle" fontFamily="Montserrat" fontWeight="900" fontSize="44" fill="#fff">CRESCIMENTO EXPONENCIAL</text></svg></AbsoluteFill>}
    {exp <= 0.01 && <Counter n={n} top={1180} sub={n > 41.8 ? "PASSOU DA LUA!" : undefined} />}
  </AbsoluteFill>;
};
export const C1Record: React.FC<P> = ({ start }) => {
  const t = useT(start);
  const unroll = interpolate(t, [start / 30, start / 30 + 3], [0, 1], { ...cl, easing: eio });
  const pill = useAbsSpring(W(1, "doze") - 3, start, theme.spring.bouncy);
  return <AbsoluteFill>
    <Canvas3D pos={[3.2, 2.2, 4.6]} tgt={[-0.6, 0.3, -1]} fov={44}>
      <Stars /><Lights />
      <group position={[1.2, 0.55, 0]} rotation={[0, 0, Math.PI / 2]}><mesh rotation={[0, unroll * 9, 0]}><cylinderGeometry args={[0.55 - unroll * 0.25, 0.55 - unroll * 0.25, 1, 48]} />{paperMat()}</mesh></group>
      <mesh position={[1.2 - unroll * 4, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[unroll * 8 + 0.01, 1]} />{paperMat("#f8f6f0")}</mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[30, 30]} /><meshStandardMaterial color="#1a1d2a" /></mesh>
    </Canvas3D>
    <Title top={190}><Rise at={start + 4} start={start}><div style={big()}>MAS NEM TENTA…</div></Rise></Title>
    <AbsoluteFill style={{ top: 1150, alignItems: "center", transform: `scale(${0.6 + 0.4 * pill})`, opacity: pill }}>
      <div style={big("#cbd5e1", 46)}>RECORDE MUNDIAL</div><Pill bg={Y} size={120} glow>12 DOBRAS</Pill></AbsoluteFill>
  </AbsoluteFill>;
};

/* ================= CASE 2 — 2D: diamond rain on Neptune ================= */
export const C2Planet: React.FC<P> = ({ start }) => { const t = useT(start);
  return <AbsoluteFill><Neptune2D t={t} zoom={interpolate(t, [start / 30, start / 30 + 4], [0.85, 1.05], { ...cl, easing: eio })} />
    <Title top={190}><Rise at={start + 4} start={start}><div style={big()}>EM NETUNO</div></Rise><Rise at={W(2, "diamante") - 4} start={start} cfg={theme.spring.bouncy}><Shine at={W(2, "diamante")} start={start}><div style={big("#7dd3fc", 100)}>CHOVE DIAMANTE</div></Shine></Rise></Title></AbsoluteFill>; };
export const C2Dive: React.FC<P> = ({ start }) => { const t = useT(start);
  const pr = interpolate(t, [start / 30, wordT(2, "terra") + 0.3], [0, 1], { ...cl, easing: eio });
  const pill = useAbsSpring(W(2, "milhao") - 4, start, theme.spring.bouncy);
  return <AbsoluteFill><Dive2D t={t} p={pr} />
    <Title top={190}><Rise at={start + 4} start={start}><div style={big()}>LÁ DENTRO…</div></Rise></Title>
    <AbsoluteFill style={{ top: 1180, alignItems: "center", opacity: pill, transform: `scale(${0.7 + 0.3 * pill})` }}><div style={big("#cbd5e1", 42)}>PRESSÃO</div><Pill bg="#7dd3fc" size={70} glow>+1 MILHÃO × A DO AR</Pill></AbsoluteFill></AbsoluteFill>; };
export const C2Crystal: React.FC<P> = ({ start }) => { const t = useT(start);
  const sq = interpolate(t, [start / 30 + 0.2, wordT(2, "cristal") + 0.2], [0, 1], { ...cl, easing: eio });
  const rain = interpolate(t, [wordT(2, "afundam") - 0.4, wordT(2, "afundam") + 0.8], [0, 1], cl);
  return <AbsoluteFill>{rain < 1 && <Crystal2D t={t} p={sq} o={1 - rain} />}{rain > 0 && <DiamondRain t={t} o={rain} />}
    <Title top={190}><Rise at={start + 4} start={start}><div style={big()}>CARBONO</div><div style={big("#7dd3fc")}>VIRA DIAMANTE</div></Rise></Title></AbsoluteFill>; };
export const C2Lab: React.FC<P> = ({ start }) => { const t = useT(start);
  const fire = interpolate(t, [wordT(2, "dispararam") - 0.1, wordT(2, "dispararam") + 0.3], [0, 1], cl);
  const form = interpolate(t, [wordT(2, "minusculos") - 0.3, wordT(2, "segundo", 1) + 0.2], [0, 1], cl);
  const pill = useAbsSpring(W(2, "dezessete") - 6, start, theme.spring.bouncy);
  return <AbsoluteFill><Lab2D t={t} fire={fire} form={form} />
    <Title top={190}><Rise at={start + 4} start={start}><div style={big()}>NÃO É SÓ</div><div style={big(Y)}>TEORIA</div></Rise></Title>
    <AbsoluteFill style={{ top: 1180, alignItems: "center", opacity: pill }}><Pill bg="#fff" size={56}>LABORATÓRIO SLAC · 2017</Pill></AbsoluteFill></AbsoluteFill>; };
export const C2Bottle: React.FC<P> = ({ start }) => { const t = useT(start);
  const form = interpolate(t, [start / 30 + 0.3, start / 30 + 4.5], [0, 1], cl);
  const pill = useAbsSpring(start + 6, start, theme.spring.bouncy);
  return <AbsoluteFill><Bottle2D t={t} form={form} />
    <Title top={190}><Rise at={start + 4} start={start}><div style={big()}>EM 2022:</div><div style={big("#7dd3fc")}>GARRAFA PET</div></Rise></Title>
    <AbsoluteFill style={{ top: 1250, alignItems: "center", opacity: pill }}><Pill bg="#4ade80" size={54}>FUNCIONOU AINDA MELHOR</Pill></AbsoluteFill></AbsoluteFill>; };
export const C2Final: React.FC<P> = ({ start }) => { const t = useT(start);
  return <AbsoluteFill><DiamondRain t={t} o={1} dense />
    <Title top={300}><Rise at={start + 2} start={start} cfg={theme.spring.bouncy}><div style={big("#7dd3fc", 110)}>DIAMANTE</div><div style={big("#fff", 90)}>CAINDO DO CÉU</div></Rise></Title></AbsoluteFill>; };

/* ================= SPLIT (intro + outro) ================= */
const Split: React.FC<{ t: number }> = ({ t }) => (<>
  <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 960, overflow: "hidden" }}>
    <Canvas3D pos={[0.8, 0.4, 6.2]} tgt={[0, -1.6, 0]} fov={44}><Stars /><Lights />
      <Earth pos={[0, -2.6, 0]} r={1.2} spin={t * 0.2} /><MoonBody pos={[0.3, 1.7, 0]} r={0.33} spin={t * 0.05} />
      <mesh position={[0, -0.45, 0]}><boxGeometry args={[0.06, 2.0, 0.06]} /><meshBasicMaterial color="#fff" /></mesh><Glow pos={[0, 0.55, 0]} size={0.8} color="#FBBF24" />
    </Canvas3D></div>
  <div style={{ position: "absolute", left: 0, top: 960, width: 1080, height: 960, overflow: "hidden" }}>
    <div style={{ position: "absolute", left: 0, top: -480, width: 1080, height: 1920 }}><DiamondRain t={t} o={1} /><Neptune2D t={t} zoom={0.6} noStars /></div></div>
  <div style={{ position: "absolute", left: 0, top: 954, width: 1080, height: 12, background: "#03040a" }} />
</>);
const Badge: React.FC<{ n: number; label: string; color: string; top: number; p: number; win?: number }> = ({ n, label, color, top, p, win = 0 }) => (
  <div style={{ position: "absolute", left: 50, top, display: "flex", alignItems: "center", gap: 18, opacity: p, transform: `translateX(${(1 - p) * -60}px) scale(${1 + win * 0.06})` }}>
    <div style={{ width: 120, height: 120, borderRadius: 60, background: color, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "Montserrat", fontWeight: 900, fontSize: 76, color: "#0b0b12", boxShadow: `0 0 40px ${color}` }}>{n}</div>
    <div style={{ fontFamily: "Montserrat", fontWeight: 900, fontSize: 54, color: "#fff", textShadow: "0 4px 18px rgba(0,0,0,.9)" }}>{label}</div>
  </div>
);
export const Intro: React.FC<P> = ({ start }) => { const t = useT(start);
  const b1 = useAbsSpring(W(0, "estilos") - 6, start), b2 = useAbsSpring(W(0, "estilos") + 2, start);
  return <AbsoluteFill><Split t={t} />
    <Badge n={1} label="3D" color={Y} top={760} p={b1} /><Badge n={2} label="ANIMAÇÃO 2D" color="#7dd3fc" top={1000} p={b2} />
    <Title top={150}><Rise at={4} start={start}><div style={big("#fff", 78)}>2 FATOS QUE</div><div style={big(Y, 78)}>PARECEM MENTIRA</div></Rise></Title>
  </AbsoluteFill>; };
export const Outro: React.FC<P> = ({ start }) => { const t = useT(start);
  const b1 = useAbsSpring(W(3, "primeiro") - 4, start), b2 = useAbsSpring(W(3, "segundo") - 4, start);
  const cta = useAbsSpring(W(3, "comenta") - 4, start, theme.spring.bouncy);
  return <AbsoluteFill><Split t={t} />
    <Badge n={1} label="3D" color={Y} top={760} p={b1} /><Badge n={2} label="ANIMAÇÃO 2D" color="#7dd3fc" top={1000} p={b2} />
    <Title top={150}><Rise at={start + 3} start={start}><div style={big("#fff", 80)}>QUAL FICOU</div><div style={big(Y, 80)}>MELHOR?</div></Rise></Title>
    <AbsoluteFill style={{ top: 1250, alignItems: "center", opacity: cta, transform: `scale(${0.6 + 0.4 * cta})` }}><Pill bg="#fff" size={72} glow>COMENTA 1 OU 2 👇</Pill></AbsoluteFill>
  </AbsoluteFill>; };
