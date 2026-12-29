import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, random } from "remotion";
import { Canvas3D, Stars, Glow, MoonBody, V3 } from "./three";
import { useW, useT, SceneDef, SfxDef, FPS } from "./core";
import { Head, Tag, Counter, Lights, Globe, Rock, Orbit, City, Ground, Y, GREEN, RED, BLUE, ramp, lerp, useF } from "./kit";
type P = { start: number };
const sec = (fr: number) => fr / FPS;

const S0: React.FC<P> = ({ start }) => { const t = useT(start), W = useW();
  const k = ramp(t, 0.2, sec(W("perto")) + 0.6);
  const mx = lerp(1.3, 0.75, k), mz = lerp(-4, 0, k);
  return <AbsoluteFill>
    <Canvas3D pos={[0, 0.2, 5.4]} tgt={[0.1, -0.1, 0]} fov={42}><Stars /><Lights sun={[4, 1, 4]} />
      <Globe lat={10} lon={-40} pos={[-0.2, -1.1, 0]} r={0.9} spin={t * 0.05} />
      <MoonBody pos={[mx, lerp(1.5, 0.75, k), mz]} r={0.25} spin={t * 0.1} scale={lerp(0.8, 1.3, k)} />
    </Canvas3D>
    <Head start={start} a="E SE A LUA ESTIVESSE" b="10× MAIS PERTO?" sa={70} sb={104} at={W("dez") - 4} />
  </AbsoluteFill>; };
const S1: React.FC<P> = ({ start }) => { const t = useT(start), W = useW(); const t0 = start / FPS;
  const g = ramp(t, t0 + 0.1, sec(W("maior")) + 0.4);
  return <AbsoluteFill>
    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg,#020617 0%,#0b1a3a 60%,#1e3a5f 100%)" }} />
    <Canvas3D pos={[0, 1.2, 10]} tgt={[0, 3.3, 0]} fov={50} bg="#030a1c"><ambientLight intensity={0.15} /><directionalLight position={[2, 3, 8]} intensity={2.2} />
      <Stars />
      <MoonBody pos={[0, 3.6, -8]} r={lerp(0.3, 3.0, g)} spin={0.4} />
      <Glow pos={[0, 3.6, -8.5]} size={lerp(1.2, 9, g)} color="#94a3b8" opacity={0.07} />
      <mesh position={[0, -0.2, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[200, 200]} /><meshStandardMaterial color="#050a14" /></mesh>
      <group position={[0, -0.2, -3]} scale={[1, 0.45, 1]}><City radius={9} n={600} seed={4} lit={0.4} /></group>
    </Canvas3D>
    <Head start={start} a="ELA PARECERIA" b="10× MAIOR NO CÉU" bc={BLUE} />
  </AbsoluteFill>; };
const S2: React.FC<P> = ({ start }) => { const t = useT(start), W = useW(); const t0 = start / FPS;
  const b = ramp(t, t0 + 0.3, sec(W("fortes")) + 0.3);
  return <AbsoluteFill>
    <Canvas3D pos={[0, 0.2, 6.2]} tgt={[0, 0.35, 0]} fov={42}><Stars /><Lights sun={[3, 2, 4]} />
      <Globe lat={10} lon={-30} spin={t * 0.1} pos={[0, -0.7, 0]} />
      <mesh position={[0, -0.7, 0]} scale={[1.02, 1.04 + 0.34 * b, 1.02]}><sphereGeometry args={[1, 64, 32]} /><meshStandardMaterial color="#38bdf8" transparent opacity={0.38} emissive="#0284c7" emissiveIntensity={0.4} depthWrite={false} /></mesh>
      <MoonBody pos={[0, 1.75, 0]} r={0.27} spin={0.3} />
    </Canvas3D>
    <Head start={start} a="A BELEZA DURA POUCO:" b="MARÉS GIGANTES" bc={BLUE} sa={68} />
    <Counter at={W("mil") - 4} start={start} top={1130} label="FORÇA DAS MARÉS" value="~1000× MAIOR" color={BLUE} />
  </AbsoluteFill>; };
const S2b: React.FC<P> = ({ start }) => { const t = useT(start), f = useF(); const t0 = start / FPS;
  const k = ramp(t, t0, t0 + 2.6, (x) => x); const wz = lerp(-14, 3.4, k);
  return <AbsoluteFill>
    <Canvas3D pos={[9, 4.2, 9]} tgt={[0, 0.8, 1]} fov={46} bg="#0a1a33"><fog attach="fog" args={["#0a1a33", 10, 40]} />
      <ambientLight intensity={0.6} /><directionalLight position={[4, 8, 2]} intensity={1.6} color="#dbeafe" />
      <mesh position={[0, 0, -10]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[80, 24]} /><meshStandardMaterial color="#0369a1" roughness={0.3} /></mesh>
      <mesh position={[0, 0.01, 12]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[80, 24]} /><meshStandardMaterial color="#3b3a2e" /></mesh>
      <group position={[0, 0, 7]}><City radius={5} n={500} seed={6} /></group>
      <group position={[0, 0, wz]}>
        <mesh rotation={[0, 0, Math.PI / 2]} scale={[1, 1, 1]}><cylinderGeometry args={[2.6, 2.6, 40, 32, 1, false, 0, Math.PI]} /><meshStandardMaterial color="#0ea5e9" roughness={0.2} metalness={0.1} emissive="#075985" emissiveIntensity={0.4} side={THREE.DoubleSide} /></mesh>
        {Array.from({ length: 24 }).map((_, i) => <Glow key={i} pos={[-18 + i * 1.6, 2.6 + Math.sin(f * 0.4 + i) * 0.15, 0.4]} size={1.6} color="#e0f2fe" opacity={0.7} />)}
      </group>
    </Canvas3D>
    <Head start={start} a="ONDAS GIGANTES" b="VARRENDO O LITORAL" bc={BLUE} sb={84} />
  </AbsoluteFill>; };
const S3: React.FC<P> = ({ start }) => { const t = useT(start), f = useF(), W = useW(); const t0 = start / FPS;
  const tr = sec(W("rasgaria")); const app = ramp(t, t0, tr, (x) => x); const br = ramp(t, tr, tr + 2.8, (x) => 1 - Math.pow(1 - x, 2));
  const a = -0.6 + (t - t0) * 0.35; const r = lerp(2.6, 1.75, app);
  const frags = useMemo(() => Array.from({ length: 70 }).map((_, i) => ({ da: (random(`fa${i}`) - 0.5) * 2, dr: (random(`fr${i}`) - 0.5) * 0.25, dy: (random(`fy${i}`) - 0.5) * 0.12, s: 0.02 + random(`fs${i}`) * 0.05, seed: i })), []);
  return <AbsoluteFill>
    <Canvas3D pos={[0, 3.6, 4.2]} tgt={[0, -0.2, 0]} fov={42}><Stars /><Lights sun={[3, 3, 4]} />
      <Globe lat={12} lon={-40} spin={t * 0.08} r={0.8} />
      <Orbit r={1.75} color={RED} o={0.6} w={0.015} />
      {br < 0.02 ? <MoonBody pos={[Math.cos(a) * r, 0, Math.sin(a) * r]} r={0.22} spin={t * 0.2} />
        : frags.map((p, i) => { const aa = a + p.da * br * 1.4, rr = r + p.dr * br; return <Rock key={i} pos={[Math.cos(aa) * rr, p.dy * br, Math.sin(aa) * rr]} s={p.s} rot={t + i} seed={p.seed} color="#9ca3af" />; })}
      {br > 0 && br < 0.6 && <Glow pos={[Math.cos(a) * r, 0, Math.sin(a) * r]} size={1.2 * (1 - br)} color="#fff1c4" opacity={1 - br / 0.6} />}
    </Canvas3D>
    <Head start={start} a="MAIS PERTO AINDA," b="A LUA SE RASGA" bc={RED} />
    <Counter at={W("dezoito") - 4} start={start} top={1140} label="LIMITE DE ROCHE" value="~18.000 km" color={RED} />
  </AbsoluteFill>; };
const RingP: React.FC<{ spin: number; o: number }> = ({ spin, o }) => {
  const geo = useMemo(() => { const n = 5000, arr = new Float32Array(n * 3), col = new Float32Array(n * 3); const c = new THREE.Color();
    for (let i = 0; i < n; i++) { const a = random(`ra${i}`) * Math.PI * 2, r = 1.45 + Math.pow(random(`rr${i}`), 0.8) * 1.1; arr[i * 3] = Math.cos(a) * r; arr[i * 3 + 1] = (random(`ry${i}`) - 0.5) * 0.02; arr[i * 3 + 2] = Math.sin(a) * r;
      c.set(random(`rc${i}`) > 0.5 ? "#d6d3d1" : "#a8a29e"); col.set([c.r, c.g, c.b], i * 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(arr, 3)); g.setAttribute("color", new THREE.BufferAttribute(col, 3)); return g; }, []);
  return <group rotation={[0.35, spin, 0.1]}><points geometry={geo}><pointsMaterial size={0.018} vertexColors transparent opacity={o} sizeAttenuation /></points></group>;
};
const S4: React.FC<P> = ({ start }) => { const t = useT(start); const t0 = start / FPS; const g = ramp(t, t0, t0 + 1.4);
  return <AbsoluteFill>
    <Canvas3D pos={[Math.sin(t * 0.15) * 5.4, 1.4, Math.cos(t * 0.15) * 5.4]} tgt={[0, 0, 0]} fov={42}><Stars /><Lights sun={[4, 2, 3]} />
      <Globe lat={10} lon={-50} spin={t * 0.05} />
      <RingP spin={t * 0.1} o={g} />
    </Canvas3D>
    <Head start={start} a="A TERRA GANHARIA" b="UM ANEL DE PEDRAS" bc={Y} />
    <Tag at={start + 30} start={start} top={1200} bg="#fff" size={44}>🪐 COMO SATURNO</Tag>
  </AbsoluteFill>; };

export const scenes: SceneDef[] = [{ at: () => 0, C: S0 }, { at: (W, G) => G(1) - 4, C: S1 }, { at: (W, G) => G(2) - 4, C: S2 }, { at: (W) => W("ondas") - 4, C: S2b }, { at: (W, G) => G(3) - 4, C: S3 }, { at: (W, G) => G(4) - 4, C: S4 }];
export const sfx: SfxDef[] = [
  { at: () => 4, src: "space_amb", vol: 0.14, dur: 200 },
  { at: (W, G) => G(1) - 4, src: "riser", vol: 0.22, dur: 90 },
  { at: (W) => W("mares") - 4, src: "waves", vol: 0.22, dur: 120 },
  { at: (W) => W("ondas") - 4, src: "waves", vol: 0.38, dur: 150 },
  { at: (W) => W("rasgaria") - 3, src: "crack", vol: 0.35, dur: 90 },
  { at: (W) => W("rasgaria") + 2, src: "boom", vol: 0.25, dur: 90 },
  { at: (W, G) => G(4) - 4, src: "shimmer", vol: 0.22, dur: 90 },
];
