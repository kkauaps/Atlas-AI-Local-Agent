import React from "react";
import * as THREE from "three";
import { AbsoluteFill } from "remotion";
import { Canvas3D, Stars, Glow, V3 } from "./three";
import { useW, useT, SceneDef, SfxDef, FPS } from "./core";
import { Head, Tag, Counter, Lights, Globe, Pin, Rock, Trail, Dome, City, Forest, Ground, Craft, Orbit, Y, GREEN, RED, ramp, lerp, useF } from "./kit";

const SP = { lat: -23.55, lon: -46.63 };
const P = { start: 0 } as { start: number };
const sec = (fr: number) => fr / FPS;

/* 0 — asteroid falling toward São Paulo */
const S0: React.FC<typeof P> = ({ start }) => {
  const t = useT(start), f = useF(), W = useW();
  const k = ramp(t, 0.2, sec(W("paulo")) + 0.4, (x) => x);
  const a = new THREE.Vector3(1.5, 2.6, -0.4), b = new THREE.Vector3(0.0, 0.03, 1.06);
  const pos = a.clone().lerp(b, k * 0.92).toArray() as V3;
  const dir = b.clone().sub(a).toArray() as V3;
  return <AbsoluteFill>
    <Canvas3D pos={[0.2, -0.3, lerp(4.4, 3.3, k)]} tgt={[0, 0.35, 0]} fov={42}><Stars /><Lights sun={[3, 3, 4]} />
      <Globe lat={SP.lat} lon={SP.lon} spin={t * 0.01} brazil={0.25}><Pin lat={SP.lat} lon={SP.lon} f={f} color={RED} /></Globe>
      <Trail pos={pos} dir={dir} len={1.1} size={0.22} f={f} o={k > 0.03 ? 1 : 0} />
      <Rock pos={pos} s={0.04} rot={t * 2} hot={0.7} />
    </Canvas3D>
    <Head start={start} a="E SE UM ASTEROIDE" b="EXPLODISSE SOBRE SP?" at={W("explodisse") - 4} />
    <Tag at={W("metros") - 3} start={start} top={620} left={600} bg={Y} size={44}>60 METROS</Tag>
    <Tag at={W("paulo") - 3} start={start} top={1180} bg="#fff" size={46}>📍 SÃO PAULO</Tag>
  </AbsoluteFill>;
};
/* 1 — Tunguska 1908 */
const S1: React.FC<typeof P> = ({ start }) => {
  const t = useT(start), f = useF(), W = useW();
  const b = ramp(t, sec(W("explodiu")) - 0.15, sec(W("explodiu")) + 0.5, (x) => x);
  const fade = 1 - ramp(t, sec(W("explodiu")) + 0.6, sec(W("explodiu")) + 2.4);
  return <AbsoluteFill>
    <Canvas3D pos={[0, -0.1, 2.6 - (t - start / FPS) * 0.05]} tgt={[0, 0.3, 0]} fov={42}><Stars /><Lights />
      <Globe lat={60.9} lon={101.9} spin={0}><Pin lat={60.9} lon={101.9} f={f} color={Y} o={1 - b} /></Globe>
      <Glow pos={[0, 0.02, 1.08]} size={0.1 + b * 1.6} color="#fff1c4" opacity={b * fade} />
      <Glow pos={[0, 0.02, 1.06]} size={0.2 + b * 3} color="#ff7a2f" opacity={b * fade * 0.6} />
    </Canvas3D>
    <Head start={start} a="EM 1908, ISSO" b="JÁ ACONTECEU" />
    <Tag at={W("siberia") - 4} start={start} top={1180} bg={Y} size={48}>TUNGUSKA · SIBÉRIA</Tag>
  </AbsoluteFill>;
};
/* 2 — the forest knocked flat */
const S2: React.FC<typeof P> = ({ start }) => {
  const t = useT(start), f = useF(), W = useW(); const t0 = sec(W("derrubou")) - 0.3;
  const front = ramp(t, t0, t0 + 2.2, (x) => 1 - Math.pow(1 - x, 2)), flash = ramp(t, t0 - 0.2, t0) * (1 - ramp(t, t0 + 0.2, t0 + 1.6));
  const sh = Math.max(0, 1 - Math.abs(t - t0 - 0.3) * 2) * 0.08;
  const ang = (t - start / FPS) * 0.12;
  return <AbsoluteFill>
    <Canvas3D pos={[Math.sin(ang) * 12 + Math.sin(f * 2.3) * sh, 14 + Math.cos(f * 1.9) * sh, Math.cos(ang) * 12]} tgt={[0, 0, 0]} fov={42} bg="#0b1226"><Lights sun={[5, 8, 3]} i={2.2} />
      <Ground />
      <Forest fall={1} front={front} radius={8} n={1500} />
      <Dome pos={[0, 0, 0]} r={front * 8.4} o={(1 - front) * 0.8} />
      <Glow pos={[0, 3.5, 0]} size={4 + flash * 10} color="#fff1c4" opacity={flash} />
    </Canvas3D>
    <Head start={start} a="80 MILHÕES" b="DE ÁRVORES NO CHÃO" />
    <Counter at={W("area") - 4} start={start} top={1160} label="ÁREA DERRUBADA" value="+2.000 km²" color={RED} />
  </AbsoluteFill>;
};
/* 3 — bigger than the city of São Paulo */
const S3: React.FC<typeof P> = ({ start }) => {
  const t = useT(start), W = useW(); const t0 = start / FPS;
  const g = ramp(t, t0 + 0.3, t0 + 2.2, (x) => 1 - Math.pow(1 - x, 3));
  return <AbsoluteFill>
    <Canvas3D pos={[Math.sin(t * 0.15) * 13, 10, Math.cos(t * 0.15) * 13]} tgt={[0, 0.2, 0]} fov={42} bg="#070b1a"><ambientLight intensity={0.5} /><directionalLight position={[4, 9, 2]} intensity={1.4} color="#cfe0ff" /><directionalLight position={[-5, 3, -4]} intensity={0.8} color="#7c9cff" />
      <Ground color="#141a24" size={30} />
      <City radius={5} n={1000} />
      <Dome pos={[0, 0, 0]} r={g * 6.6} o={0.45} color="#ff6a3d" />
    </Canvas3D>
    <Head start={start} a="MAIOR QUE A CIDADE" b="DE SÃO PAULO" />
    <Tag at={start + 18} start={start} top={1120} bg="#fff" size={44}>CIDADE DE SP · 1.522 km²</Tag>
    <Tag at={start + 30} start={start} top={1230} bg={RED} color="#fff" size={44}>EXPLOSÃO · 2.150 km²</Tag>
  </AbsoluteFill>;
};
/* 4 — NASA DART */
const S4: React.FC<typeof P> = ({ start }) => {
  const t = useT(start), f = useF(), W = useW(); const ti = sec(W("asteroide", 1)) + 0.25;
  const hit = ramp(t, ti - 1.6, ti, (x) => x), boom = ramp(t, ti, ti + 0.2) * (1 - ramp(t, ti + 0.3, ti + 1.8));
  const shrink = ramp(t, ti + 0.4, sec(W("minutos")) + 0.3);
  const r = lerp(1.6, 1.42, shrink); const a = t * (0.8 + shrink * 0.12);
  const moon: V3 = [Math.cos(a) * r, 0, Math.sin(a) * r];
  const craftFrom = new THREE.Vector3(4, 1.6, 3), craft = craftFrom.clone().lerp(new THREE.Vector3(...moon), hit).toArray() as V3;
  return <AbsoluteFill>
    <Canvas3D pos={[0.3, 2.6, 5.2]} tgt={[0, 0, 0]} fov={42}><Stars /><Lights />
      <Rock pos={[0, 0, 0]} s={0.7} rot={t * 0.2} seed={2} color="#7a716a" />
      <Orbit r={r} o={0.35} color={shrink > 0.02 ? GREEN : "#ffffff"} />
      <Rock pos={moon} s={0.17} rot={t} seed={5} color="#8b8178" />
      {hit < 1 && <><Craft pos={craft} s={0.12} /><Glow pos={craft} size={0.25} color="#fbbf24" opacity={0.6} /></>}
      <Glow pos={moon} size={0.3 + boom * 2.2} color="#fff1c4" opacity={boom} />
    </Canvas3D>
    <Head start={start} a="A BOA NOTÍCIA:" b="A NASA JÁ TESTOU" bc={GREEN} />
    <Tag at={W("nave") - 4} start={start} top={1050} bg="#fff" size={42}>MISSÃO DART · 2022</Tag>
    <Counter at={W("trinta") - 4} start={start} top={1140} label="ÓRBITA ENCURTOU" value="−32 MIN" color={GREEN} />
  </AbsoluteFill>;
};
/* 5 — deflection away from Earth */
const S5: React.FC<typeof P> = ({ start }) => {
  const t = useT(start), f = useF(); const t0 = start / FPS;
  const k = ramp(t, t0, t0 + 3.2, (x) => x), bend = ramp(t, t0 + 1.0, t0 + 2.6);
  const p0 = new THREE.Vector3(1.6, 2.2, 0), aim = new THREE.Vector3(0, -1.1, 0), away = new THREE.Vector3(-1.7, 0.6, 0);
  const curve = new THREE.QuadraticBezierCurve3(p0, new THREE.Vector3(0.6, 0.6, 0), aim.clone().lerp(away, bend));
  const pos = curve.getPoint(k).toArray() as V3, back = curve.getPoint(Math.max(0, k - 0.05)).toArray() as V3;
  const dashed = Array.from({ length: 24 }).map((_, i) => curve.getPoint(i / 23).toArray() as V3);
  return <AbsoluteFill>
    <Canvas3D pos={[0, 0, 7]} tgt={[0, 0.2, 0]} fov={42}><Stars /><Lights />
      <Globe lat={-15} lon={-50} pos={[0, -1.7, 0]} r={0.8} spin={t * 0.05} />
      {dashed.map((p, i) => <Glow key={i} pos={p} size={0.14} color={bend > 0.3 ? GREEN : RED} opacity={0.9} />)}
      <Rock pos={pos} s={0.14} rot={t * 2} seed={7} />
      <Trail pos={pos} dir={[pos[0] - back[0], pos[1] - back[1], 0]} len={0.6} size={0.2} f={f} o={0.6} />
    </Canvas3D>
    <Head start={start} a="A GENTE JÁ SABE" b="DESVIAR ASTEROIDES" bc={GREEN} />
  </AbsoluteFill>;
};

export const scenes: SceneDef[] = [
  { at: () => 0, C: S0 }, { at: (W, G) => G(1) - 4, C: S1 }, { at: (W, G) => G(2) - 4, C: S2 },
  { at: (W, G) => G(3) - 4, C: S3 }, { at: (W, G) => G(4) - 4, C: S4 }, { at: (W, G) => G(5) - 4, C: S5 },
];
export const sfx: SfxDef[] = [
  { at: () => 6, src: "fireball", vol: 0.3, dur: 100 },
  { at: (W) => W("explodiu") - 3, src: "airburst", vol: 0.4, dur: 150 },
  { at: (W) => W("derrubou") - 10, src: "crack", vol: 0.3, dur: 90 },
  { at: (W, G) => G(3), src: "quake", vol: 0.18, dur: 110 },
  { at: (W, G) => G(4) - 6, src: "space_amb", vol: 0.15, dur: 240 },
  { at: (W) => W("asteroide", 1) + 6, src: "boom", vol: 0.3, dur: 90 },
  { at: (W, G) => G(5) - 4, src: "shimmer", vol: 0.22, dur: 90 },
];
