import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, random } from "remotion";
import { Canvas3D, Stars, Glow, V3 } from "./three";
import { useW, useT, SceneDef, SfxDef, FPS } from "./core";
import { Head, Tag, Counter, Lights, Globe, Y, GREEN, BLUE, ramp, lerp, useF } from "./kit";
type P = { start: number };
const sec = (fr: number) => fr / FPS;
const ICE = "#bae6fd";

const Diamond: React.FC<{ pos?: V3; s: number; rot: number; o?: number }> = ({ pos = [0, 0, 0], s, rot, o = 1 }) => <group position={pos} rotation={[0.3, rot, 0.15]} scale={[s, s * 1.25, s]}>
  <mesh><octahedronGeometry args={[1, 0]} /><meshStandardMaterial color="#e0f2fe" metalness={0.3} roughness={0.05} flatShading emissive="#7dd3fc" emissiveIntensity={0.35} transparent opacity={0.92 * o} /></mesh>
  <mesh scale={1.002}><octahedronGeometry args={[1, 0]} /><meshBasicMaterial color="#ffffff" wireframe transparent opacity={0.5 * o} /></mesh></group>;
const Sparkles: React.FC<{ f: number; r: number; n?: number; o?: number }> = ({ f, r, n = 14, o = 1 }) => <>{Array.from({ length: n }).map((_, i) => { const tw = Math.max(0, Math.sin(f * 0.15 + i * 2.1));
  const a = random(`sk${i}`) * Math.PI * 2, b = (random(`sb${i}`) - 0.5) * Math.PI; return <Glow key={i} pos={[Math.cos(a) * Math.cos(b) * r, Math.sin(b) * r, Math.sin(a) * Math.cos(b) * r + 0.2]} size={0.25 * tw} color="#ffffff" opacity={tw * o} />; })}</>;
const Dwarf: React.FC<{ pos?: V3; r: number; o?: number }> = ({ pos = [0, 0, 0], r, o = 1 }) => o < 0.02 ? null : <group position={pos}>
  <mesh><sphereGeometry args={[r, 48, 48]} /><meshBasicMaterial color="#f0f9ff" transparent opacity={o} depthWrite={o > 0.95} /></mesh>
  <Glow pos={[0, 0, 0]} size={r * 4} color={ICE} opacity={0.8 * o} /><Glow pos={[0, 0, 0]} size={r * 9} color="#60a5fa" opacity={0.3 * o} /></group>;

const S0: React.FC<P> = ({ start }) => { const t = useT(start), f = useF(), W = useW();
  const k = ramp(t, sec(W("diamante")) - 0.4, sec(W("diamante")) + 0.5);
  return <AbsoluteFill>
    <Canvas3D pos={[0, 0, lerp(6, 4.6, ramp(t, 0, 3))]} tgt={[0, 0.1, 0]} fov={42}><Stars /><Lights sun={[3, 3, 4]} />
      <Dwarf r={0.7} o={1 - k} />
      <Diamond s={0.6 * k} rot={t * 0.6} o={k} />
      <Sparkles f={f} r={1.1} o={k} />
    </Canvas3D>
    <Head start={start} a="EXISTE UMA ESTRELA" b="FEITA DE DIAMANTE?" bc={ICE} sa={70} sb={86} at={W("diamante") - 6} />
  </AbsoluteFill>; };
const CEN: [number, number][] = [[-1.2, 1.4], [-0.6, 0.9], [0, 0.6], [0.7, 0.9], [1.3, 1.5], [0.1, -0.2], [-0.5, -0.9], [0.6, -1.0], [1.3, -0.4]];
const LINKS = [[0, 1], [1, 2], [2, 3], [3, 4], [2, 5], [5, 6], [5, 7], [7, 8]];
const S1: React.FC<P> = ({ start }) => { const t = useT(start), f = useF(), W = useW(); const t0 = start / FPS;
  const fly = ramp(t, t0, sec(W("constelacao")) - 0.2, (x) => x * x * (3 - 2 * x)); const con = ramp(t, sec(W("constelacao")) - 0.3, sec(W("centauro")) + 0.3);
  const lucy: V3 = [0.35, 0.15, 0];
  return <AbsoluteFill>
    <Canvas3D pos={[0, 0, lerp(3.2, 6.5, fly)]} tgt={[0, 0, 0]} fov={42}><Stars /><Lights />
      {con < 0.5 && <Globe lat={-30} lon={-50} r={lerp(1, 0.02, fly)} pos={[0, lerp(0, -3, fly), 0]} spin={t * 0.1} />}
      {CEN.map((p, i) => <Glow key={i} pos={[p[0] * 1.5, p[1] * 1.5, -1]} size={0.3} color="#ffffff" opacity={con} />)}
      {LINKS.map(([a, b], i) => { const A = new THREE.Vector3(CEN[a][0] * 1.5, CEN[a][1] * 1.5, -1), B = new THREE.Vector3(CEN[b][0] * 1.5, CEN[b][1] * 1.5, -1); const m = A.clone().lerp(B, 0.5), d = B.clone().sub(A);
        return <mesh key={i} position={m} rotation={[0, 0, Math.atan2(d.y, d.x)]}><planeGeometry args={[d.length() * con, 0.02]} /><meshBasicMaterial color="#93c5fd" transparent opacity={0.6 * con} /></mesh>; })}
      <Glow pos={lucy} size={0.5 + 0.1 * Math.sin(f * 0.3)} color={ICE} opacity={fly} /><Glow pos={lucy} size={1.6} color="#60a5fa" opacity={fly * 0.4} />
    </Canvas3D>
    <Head start={start} a="SIM! E FICA A" b="~50 ANOS-LUZ" bc={ICE} sb={104} />
    <Tag at={W("centauro") - 4} start={start} top={1130} bg="#fff" size={44}>✨ CONSTELAÇÃO DO CENTAURO</Tag>
    <Tag at={W("sul") - 4} start={start} top={1230} bg={Y} size={40}>VISÍVEL NO HEMISFÉRIO SUL</Tag>
  </AbsoluteFill>; };
const S2: React.FC<P> = ({ start }) => { const t = useT(start), f = useF(), W = useW(); const t0 = start / FPS;
  const k = ramp(t, t0 + 0.6, sec(W("combustivel")) + 0.4);
  return <AbsoluteFill>
    <Canvas3D pos={[0, 0, 6]} tgt={[0, 0.1, 0]} fov={42}><Stars />
      {k < 0.98 && <group><mesh scale={lerp(1.7, 0.1, k)}><sphereGeometry args={[1, 48, 48]} /><meshBasicMaterial color={new THREE.Color("#f97316").lerp(new THREE.Color("#fde68a"), k)} transparent opacity={1 - k * 0.6} /></mesh>
        <Glow pos={[0, 0, 0]} size={lerp(5, 0.5, k)} color="#fb923c" opacity={0.6 * (1 - k)} /></group>}
      {k > 0.05 && Array.from({ length: 30 }).map((_, i) => { const a = (i / 30) * Math.PI * 2; const r = 1.7 + k * 2.2; return <Glow key={i} pos={[Math.cos(a) * r, Math.sin(a) * r, -0.5]} size={0.7} color="#f472b6" opacity={k * (1 - k) * 1.6} />; })}
      <Dwarf r={0.22} o={k} />
    </Canvas3D>
    <Head start={start} a="É UMA ANÃ BRANCA" b="O QUE SOBROU DA ESTRELA" bc={ICE} sb={70} />
  </AbsoluteFill>; };
const Lattice: React.FC<{ k: number; rot: number }> = ({ k, rot }) => { const pts = useMemo(() => { const p: V3[] = []; for (let x = -2; x <= 2; x++) for (let y = -2; y <= 2; y++) for (let z = -2; z <= 2; z++) { if (x * x + y * y + z * z > 6) continue; p.push([x * 0.22, y * 0.22, z * 0.22]); if (x < 2 && y < 2 && z < 2 && (x + y + z) % 2 === 0) p.push([x * 0.22 + 0.11, y * 0.22 + 0.11, z * 0.22 + 0.11]); } return p; }, []);
  return <group rotation={[0.4, rot, 0.2]}>{pts.map((p, i) => { const on = ramp(k, i / pts.length * 0.8, i / pts.length * 0.8 + 0.2); return on > 0.01 ? <mesh key={i} position={p} scale={on}><sphereGeometry args={[0.045, 12, 12]} /><meshStandardMaterial color="#e0f2fe" emissive="#38bdf8" emissiveIntensity={0.6} /></mesh> : null; })}</group>; };
const S3: React.FC<P> = ({ start }) => { const t = useT(start), f = useF(), W = useW(); const t0 = start / FPS;
  const k = ramp(t, sec(W("carbono")) - 0.2, sec(W("cristalizou")) + 0.8);
  return <AbsoluteFill>
    <Canvas3D pos={[0, 0.3, 4.6]} tgt={[0, 0, 0]} fov={42}><Stars /><Lights sun={[3, 3, 4]} />
      <mesh><sphereGeometry args={[1.0, 64, 32, 0, Math.PI * 1.5]} /><meshStandardMaterial color="#cbd5e1" emissive="#93c5fd" emissiveIntensity={0.5} side={THREE.DoubleSide} transparent opacity={0.35} depthWrite={false} /></mesh>
      <Lattice k={k} rot={t * 0.3} />
      <Glow pos={[0, 0, 0]} size={3.5} color="#60a5fa" opacity={0.25} />
    </Canvas3D>
    <Head start={start} a="ESFRIANDO, O NÚCLEO" b="VIROU CRISTAL" bc={ICE} />
    <Tag at={W("carbono") - 4} start={start} top={1180} bg="#fff" size={44}>⚛️ CARBONO CRISTALIZADO</Tag>
  </AbsoluteFill>; };
const S4: React.FC<P> = ({ start }) => { const t = useT(start), f = useF(), W = useW(); const t0 = start / FPS; const k = ramp(t, t0 + 0.3, t0 + 1.6);
  return <AbsoluteFill>
    <Canvas3D pos={[0, 0, 5.2]} tgt={[0, 0.2, 0]} fov={42}><Stars /><Lights sun={[3, 2, 4]} />
      <Globe lat={-38} lon={-52} pos={[0, -1.0, 0]} r={1.0} brazil={0.8} spin={0} />
      <Diamond pos={[0, 0.72, 0.3]} s={0.3 * k} rot={t * 0.7} o={k} /><Sparkles f={f} r={0.45} n={8} o={k} />
    </Canvas3D>
    <Head start={start} a="O NÚCLEO TEM" b="~4.000 km" bc={ICE} sb={110} />
    <Tag at={W("largura") - 2} start={start} top={1240} bg={Y} size={42}>QUASE A LARGURA DO BRASIL</Tag>
  </AbsoluteFill>; };
const S5: React.FC<P> = ({ start }) => { const t = useT(start), f = useF(), W = useW(); const t0 = start / FPS;
  return <AbsoluteFill>
    <Canvas3D pos={[Math.sin(t * 0.2) * 0.6, 0, 4.4]} tgt={[0, 0.2, 0]} fov={42}><Stars n={4000} /><Lights sun={[3, 3, 4]} />
      <Diamond pos={[0, -0.05, 0]} s={0.45} rot={t * 0.5} /><Sparkles f={f} r={1.0} n={18} />
      <Glow pos={[0, 0.25, -0.4]} size={4} color="#60a5fa" opacity={0.3} />
    </Canvas3D>
    <Head start={start} a="APELIDO DA ESTRELA:" b="LUCY" bc={ICE} sb={140} />
    <Tag at={W("beatles") - 4} start={start} top={1180} bg="#fff" size={38}>🎵 LUCY IN THE SKY WITH DIAMONDS</Tag>
  </AbsoluteFill>; };

export const scenes: SceneDef[] = [{ at: () => 0, C: S0 }, { at: (W, G) => G(1) - 4, C: S1 }, { at: (W, G) => G(2) - 4, C: S2 }, { at: (W, G) => G(3) - 4, C: S3 }, { at: (W, G) => G(4) - 4, C: S4 }, { at: (W, G) => G(5) - 4, C: S5 }];
export const sfx: SfxDef[] = [
  { at: () => 4, src: "space_amb", vol: 0.15, dur: 330 },
  { at: (W) => W("diamante") - 4, src: "crystal", vol: 0.32, dur: 90 },
  { at: (W, G) => G(1), src: "whoosh", vol: 0.2, dur: 60 },
  { at: (W) => W("constelacao") - 4, src: "shimmer", vol: 0.22, dur: 90 },
  { at: (W, G) => G(2) + 10, src: "riser", vol: 0.2, dur: 90 },
  { at: (W) => W("cristalizou") - 6, src: "crystal", vol: 0.32, dur: 90 },
  { at: (W, G) => G(4) - 2, src: "pop", vol: 0.25, dur: 40 },
  { at: (W, G) => G(5) - 2, src: "shimmer", vol: 0.25, dur: 90 },
];
