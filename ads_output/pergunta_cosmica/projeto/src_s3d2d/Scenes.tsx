import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, Easing } from "remotion";
import { theme } from "./theme";
import { wordT } from "./time";
import { cl } from "./cl";
import { H, Rise, Pill, Title, useAbsSpring } from "./ui";
import { Canvas3D, Stars, Earth, MoonBody, V3 } from "./three";
import { Shine } from "./fx";
import { Neptune2D, Cutaway2D, DiamondRain, Lab2D, Bottle2D } from "./flat2d";

type P = { start: number };
export const useT = (start: number) => { const f = useCurrentFrame(); const { fps } = useVideoConfig(); return (f + start) / fps; };
const F = (s: number) => Math.round(s * 30);
const W = (seg: number, w: string, n = 0) => F(wordT(seg, w, n));
const eio = Easing.bezier(0.65, 0, 0.35, 1);
const Y = theme.colors.primary, BLUE = "#7dd3fc";
const big = (c = "#fff", s = 84): React.CSSProperties => ({ ...H, fontSize: s, color: c, textShadow: c === Y ? `0 0 40px ${theme.colors.glow}, 0 8px 30px rgba(0,0,0,.85)` : H.textShadow });

export const fmtH = (n: number) => { const mm = 0.1 * Math.pow(2, n);
  if (mm < 10) return `${mm.toFixed(1).replace(".", ",")} mm`;
  if (mm < 1000) return `${(mm / 10).toFixed(mm < 100 ? 1 : 0).replace(".", ",")} cm`;
  if (mm < 1e6) return `${Math.round(mm / 1000).toLocaleString("pt-BR")} m`;
  return `${Math.round(mm / 1e6).toLocaleString("pt-BR")} km`; };
const Counter: React.FC<{ n: number; top?: number }> = ({ n, top = 1160 }) => (
  <AbsoluteFill style={{ top, alignItems: "center" }}>
    <div style={{ padding: "16px 44px", borderRadius: 28, background: "rgba(5,8,20,.75)", border: `3px solid ${Y}`, boxShadow: `0 0 40px ${theme.colors.glow}`, textAlign: "center" }}>
      <div style={{ fontFamily: theme.fonts.display, fontWeight: 800, fontSize: 34, color: "#cbd5e1", letterSpacing: "0.08em" }}>{Math.round(n)} DOBRAS</div>
      <div style={{ fontFamily: theme.fonts.display, fontWeight: 900, fontSize: 88, color: Y, lineHeight: 1.05 }}>{fmtH(Math.round(n))}</div>
    </div>
  </AbsoluteFill>
);
const Tag: React.FC<{ at: number; start: number; top: number; children: React.ReactNode; bg?: string; size?: number }> = ({ at, start, top, children, bg = "#fff", size = 48 }) => {
  const p = useAbsSpring(at, start, theme.spring.bouncy);
  return <AbsoluteFill style={{ top, alignItems: "center", opacity: p, transform: `scale(${0.75 + 0.25 * p})` }}><Pill bg={bg} size={size}>{children}</Pill></AbsoluteFill>;
};
const paper = (c = "#f5f3ee") => <meshStandardMaterial color={c} roughness={0.85} />;
const Lights: React.FC = () => <><ambientLight intensity={0.35} /><directionalLight position={[3, 5, 4]} intensity={2.4} color="#fff4e0" /><directionalLight position={[-4, 2, -3]} intensity={1.4} color="#7aa7ff" /></>;
const Floor: React.FC = () => <mesh position={[0, -0.005, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[2.6, 64]} /><meshStandardMaterial color="#161a28" roughness={0.9} /></mesh>;

/* ================= CASE 1 — 3D ================= */
/* 1. a sheet folding in half (once, clearly) */
export const C1Fold: React.FC<P> = ({ start }) => {
  const t = useT(start), t0 = start / 30;
  const k = Math.max(0, t - t0 - 0.8) / 1.6, i = Math.min(2, Math.floor(k)), ph = eio(Math.min(1, (k - i) * 1.3));
  const w = 1.4 / Math.pow(2, i), d = 1.0, th = 0.014 * Math.pow(2, i);
  return <AbsoluteFill>
    <Canvas3D pos={[0.9, 3.0, 3.6]} tgt={[0, -0.2, 0]} fov={40}><Stars /><Lights /><Floor />
      <group rotation={[0, 0.4, 0]}>
        <mesh position={[-w / 4, th / 2, 0]}><boxGeometry args={[w / 2, th, d]} />{paper()}</mesh>
        <group rotation={[0, 0, i < 2 ? ph * Math.PI * 0.999 : 0]}><mesh position={[w / 4, th / 2, 0]}><boxGeometry args={[w / 2, th, d]} />{paper("#ffffff")}</mesh></group>
      </group>
    </Canvas3D>
    <Title top={200}>
      <Rise at={start + 4} start={start}><div style={big()}>DOBRE UM PAPEL</div></Rise>
      <Rise at={W(0, "quarenta") - 3} start={start} cfg={theme.spring.bouncy}><Shine at={W(0, "quarenta")} start={start}><div style={big(Y, 110)}>42 VEZES</div></Shine></Rise>
    </Title>
    <Tag at={W(0, "lua") - 3} start={start} top={1180} bg={Y} size={64}>E ELE CHEGA À LUA</Tag>
  </AbsoluteFill>;
};
/* 2. edge of one sheet, then a second sheet lands on top: x2 */
export const C1Macro: React.FC<P> = ({ start }) => {
  const t = useT(start);
  const drop = interpolate(t, [wordT(0, "dobra") - 0.3, wordT(0, "dobra") + 0.4], [1, 0], { ...cl, easing: Easing.out(Easing.bounce) });
  return <AbsoluteFill>
    <Canvas3D pos={[2.4, 0.5, 2.6]} tgt={[0, 0.1, 0]} fov={30}><Stars /><Lights />
      <mesh position={[0, 0.05, 0]}><boxGeometry args={[3, 0.1, 2]} />{paper()}</mesh>
      <mesh position={[0, 0.15 + drop * 1.4, 0]}><boxGeometry args={[3, 0.1, 2]} />{paper("#ffffff")}</mesh>
    </Canvas3D>
    <Title top={200}><Rise at={start + 4} start={start}><div style={big()}>UMA FOLHA:</div><div style={big(Y, 100)}>0,1 mm</div></Rise></Title>
    <Tag at={W(0, "dobra") + 4} start={start} top={1180} bg={Y} size={64}>A CADA DOBRA: × 2</Tag>
  </AbsoluteFill>;
};
/* 3. the stack grows next to a notebook */
export const C1Stack: React.FC<P> = ({ start }) => {
  const t = useT(start);
  const n = interpolate(t, [start / 30, wordT(0, "sete"), wordT(0, "dez"), wordT(0, "centimetros")], [2, 7, 7, 10], { ...cl, easing: eio });
  const hv = 1.3 * Math.pow(2, n - 10), nbH = 1.3 * Math.pow(2, 7 - 10);
  const nb = useAbsSpring(W(0, "caderno") - 4, start);
  return <AbsoluteFill>
    <Canvas3D pos={[3.4, 2.4, 5.0]} tgt={[-0.1, 0.6, 0]} fov={36}><Stars /><Lights /><Floor />
      <mesh position={[0.35, hv / 2, 0]}><boxGeometry args={[0.8, Math.max(0.002, hv), 1.1]} />{paper()}</mesh>
      {nb > 0.01 && <mesh position={[-0.75, nbH / 2, 0.1]} scale={[1, nb, 1]}><boxGeometry args={[0.7, nbH, 0.95]} /><meshStandardMaterial color="#2563eb" roughness={0.5} /></mesh>}
    </Canvas3D>
    <Title top={200}><Rise at={start + 4} start={start}><div style={big()}>A ESPESSURA</div><div style={big(Y)}>DOBRA</div></Rise></Title>
    <AbsoluteFill style={{ top: 880, left: 150, alignItems: "flex-start", opacity: nb }}><Pill bg="#2563eb" color="#fff" size={40}>CADERNO</Pill></AbsoluteFill>
    <Counter n={n} />
  </AbsoluteFill>;
};
/* 4. a thin column rising from the Earth's surface past the edge of space */
export const C1Space: React.FC<P> = ({ start }) => {
  const t = useT(start);
  const n = interpolate(t, [start / 30, wordT(0, "quilometro"), wordT(0, "trinta"), wordT(0, "espaco")], [11, 23, 23, 30], { ...cl, easing: eio });
  const hv = 0.02 + 0.55 * Math.max(0, Math.pow(2, n - 30)); // 100 km line at 0.5
  return <AbsoluteFill>
    <Canvas3D pos={[0, 1.15, 3.2]} tgt={[0, 1.1, 0]} fov={34}><Stars /><Lights />
      <Earth pos={[0, -5, 0]} r={6} spin={0.4} />
      <mesh position={[0, 1 + hv / 2, 0.2]}><boxGeometry args={[0.05, hv, 0.05]} /><meshBasicMaterial color="#ffffff" /></mesh>
      <mesh position={[0, 1.5, 0.21]}><boxGeometry args={[3.2, 0.006, 0.006]} /><meshBasicMaterial color="#a78bfa" /></mesh>
    </Canvas3D>
    <Title top={200}><Rise at={start + 4} start={start}><div style={big()}>ELA NÃO PARA</div><div style={big(Y)}>DE CRESCER</div></Rise></Title>
    <Tag at={W(0, "fronteira") - 4} start={start} top={720} bg="#a78bfa" size={40}>FRONTEIRA DO ESPAÇO · 100 km</Tag>
    <Counter n={n} />
  </AbsoluteFill>;
};
/* 5. Earth → Moon: the column reaches and passes the Moon */
export const C1Moon: React.FC<P> = ({ start }) => {
  const t = useT(start);
  const n = interpolate(t, [start / 30 + 0.1, wordT(0, "quilometros") + 0.2], [30, 42], { ...cl, easing: eio });
  const moonY = 2.4, base = -2.0; const L = (moonY - base) * 1.14 * Math.pow(2, n - 42);
  return <AbsoluteFill>
    <Canvas3D pos={[0, 0.3, 7.6]} tgt={[0, 0.2, 0]} fov={46}><Stars /><Lights />
      <Earth pos={[0, base - 1.1, 0]} r={1.1} spin={t * 0.15} />
      <MoonBody pos={[0.7, moonY, 0]} r={0.36} spin={t * 0.05} />
      <mesh position={[0, base + L / 2, 0]}><boxGeometry args={[0.05, Math.max(0.001, L), 0.05]} /><meshBasicMaterial color="#ffffff" /></mesh>
    </Canvas3D>
    <Title top={170}><Rise at={start + 4} start={start}><div style={big(Y, 104)}>42 DOBRAS</div></Rise></Title>
    <Tag at={start + 10} start={start} top={460} bg="#fff" size={34}>LUA · 384.400 km</Tag>
    <Counter n={n} />
    <Tag at={W(0, "passou", 1) - 2} start={start} top={980} bg="#4ade80" size={56}>PASSOU DA LUA!</Tag>
  </AbsoluteFill>;
};
/* 6. record: 12 folds */
export const C1Record: React.FC<P> = ({ start }) => {
  const t = useT(start);
  return <AbsoluteFill>
    <Canvas3D pos={[2.0, 1.4, 2.8]} tgt={[0, 0.25, 0]} fov={36}><Stars /><Lights /><Floor />
      <mesh position={[0, 0.2, 0]} rotation={[0, t * 0.3, 0]}><boxGeometry args={[0.6, 0.4, 0.8]} />{paper()}</mesh>
    </Canvas3D>
    <Title top={200}><Rise at={start + 4} start={start}><div style={big()}>MAS NEM TENTA…</div></Rise></Title>
    <AbsoluteFill style={{ top: 1150, alignItems: "center" }}><Rise at={W(0, "recorde") - 3} start={start}><div style={big("#cbd5e1", 46)}>RECORDE MUNDIAL</div></Rise></AbsoluteFill>
    <Tag at={W(0, "doze") - 3} start={start} top={1230} bg={Y} size={110}>12 DOBRAS</Tag>
  </AbsoluteFill>;
};

/* ================= CASE 2 — 2D ================= */
export const C2Planet: React.FC<P> = ({ start }) => { const t = useT(start);
  return <AbsoluteFill><Neptune2D t={t} zoom={interpolate(t, [start / 30, start / 30 + 5], [0.85, 1.0], { ...cl, easing: eio })} />
    <Title top={200}><Rise at={start + 4} start={start}><div style={big()}>EM NETUNO</div></Rise>
      <Rise at={W(1, "diamante") - 4} start={start} cfg={theme.spring.bouncy}><Shine at={W(1, "diamante")} start={start}><div style={big(BLUE, 100)}>CHOVE DIAMANTE</div></Shine></Rise></Title></AbsoluteFill>; };
export const C2Inside: React.FC<P> = ({ start }) => { const t = useT(start);
  const open = interpolate(t, [start / 30, start / 30 + 1.4], [0, 1], { ...cl, easing: eio });
  const form = interpolate(t, [wordT(1, "carbono") - 0.2, wordT(1, "cristal") + 0.3], [0, 1], cl);
  const fall = interpolate(t, [wordT(1, "afundam") - 0.3, wordT(1, "chuva") + 0.6], [0, 1], cl);
  return <AbsoluteFill><Cutaway2D t={t} open={open} form={form} fall={fall} />
    <Title top={200}><Rise at={start + 4} start={start}><div style={big()}>POR DENTRO</div><div style={big(BLUE)}>DE NETUNO</div></Rise></Title>
    <Tag at={W(1, "milhao") - 4} start={start} top={420} bg={BLUE} size={46}>PRESSÃO: +1 MILHÃO × A DO AR</Tag></AbsoluteFill>; };
export const C2Lab: React.FC<P> = ({ start }) => { const t = useT(start);
  const fire = interpolate(t, [wordT(1, "dispararam") - 0.1, wordT(1, "dispararam") + 0.3], [0, 1], cl);
  const form = interpolate(t, [wordT(1, "minusculos") - 0.3, wordT(1, "segundo") + 0.2], [0, 1], cl);
  return <AbsoluteFill><Lab2D t={t} fire={fire} form={form} />
    <Title top={200}><Rise at={start + 4} start={start}><div style={big()}>NO LABORATÓRIO</div><div style={big(Y)}>2017</div></Rise></Title></AbsoluteFill>; };
export const C2Bottle: React.FC<P> = ({ start }) => { const t = useT(start);
  const form = interpolate(t, [start / 30 + 0.3, start / 30 + 4], [0, 1], cl);
  return <AbsoluteFill><Bottle2D t={t} form={form} />
    <Title top={200}><Rise at={start + 4} start={start}><div style={big()}>2022:</div><div style={big(BLUE)}>GARRAFA PET</div></Rise></Title>
    <Tag at={W(1, "melhor") - 4} start={start} top={1560} bg="#4ade80" size={50}>FUNCIONOU AINDA MELHOR</Tag></AbsoluteFill>; };

/* ================= OUTRO: vote ================= */
const Badge: React.FC<{ n: number; label: string; color: string; top: number; p: number }> = ({ n, label, color, top, p }) => (
  <div style={{ position: "absolute", left: 50, top, display: "flex", alignItems: "center", gap: 18, opacity: p, transform: `translateX(${(1 - p) * -60}px)` }}>
    <div style={{ width: 120, height: 120, borderRadius: 60, background: color, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "Montserrat", fontWeight: 900, fontSize: 76, color: "#0b0b12", boxShadow: `0 0 40px ${color}` }}>{n}</div>
    <div style={{ fontFamily: "Montserrat", fontWeight: 900, fontSize: 54, color: "#fff", textShadow: "0 4px 18px rgba(0,0,0,.9)" }}>{label}</div>
  </div>
);
export const Outro: React.FC<P> = ({ start }) => { const t = useT(start);
  const b1 = useAbsSpring(W(2, "primeiro") - 4, start), b2 = useAbsSpring(W(2, "segundo") - 4, start);
  return <AbsoluteFill>
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 960, overflow: "hidden" }}>
      <Canvas3D pos={[0, -3.0, 9]} tgt={[0, -4.3, 0]} fov={44}><Stars /><Lights />
        <Earth pos={[0, -3.6, 0]} r={0.55} spin={t * 0.2} /><MoonBody pos={[0.75, -2.05, 0]} r={0.2} spin={t * 0.05} />
        <mesh position={[0, -2.5, 0]}><boxGeometry args={[0.025, 1.1, 0.025]} /><meshBasicMaterial color="#fff" /></mesh>
      </Canvas3D></div>
    <div style={{ position: "absolute", left: 0, top: 960, width: 1080, height: 960, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, top: -480, width: 1080, height: 1920 }}><DiamondRain t={t} o={1} /></div></div>
    <div style={{ position: "absolute", left: 0, top: 954, width: 1080, height: 12, background: "#03040a" }} />
    <Badge n={1} label="3D" color={Y} top={790} p={b1} /><Badge n={2} label="ANIMAÇÃO 2D" color={BLUE} top={1010} p={b2} />
    <Title top={150}><Rise at={start + 3} start={start}><div style={big("#fff", 80)}>QUAL FICOU</div><div style={big(Y, 80)}>MELHOR?</div></Rise></Title>
    <Tag at={W(2, "comenta") - 4} start={start} top={1250} bg="#fff" size={72}>COMENTA 1 OU 2 👇</Tag>
  </AbsoluteFill>; };
