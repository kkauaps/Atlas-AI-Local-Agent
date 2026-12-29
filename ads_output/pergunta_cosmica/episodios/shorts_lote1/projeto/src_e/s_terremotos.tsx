import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill } from "remotion";
import { Canvas3D, Stars, Glow, V3 } from "./three";
import { ll } from "./globe";
import { useW, useT, SceneDef, SfxDef, FPS } from "./core";
import { Head, Tag, Counter, Lights, Globe, Pin, SurfaceRing, Forest, Ground, Y, GREEN, RED, ramp, lerp, useF } from "./kit";
type P = { start: number };
const sec = (fr: number) => fr / FPS;
const TRENCH = [[10, -78], [3, -79.5], [-5, -81.5], [-12, -78.5], [-18, -72.5], [-24, -71], [-32, -72.5], [-40, -74.5], [-47, -76], [-53, -75.5]];
const RIDGE = [[14, -46], [8, -38], [1, -28], [-4, -12], [-12, -14], [-22, -12.5], [-32, -14], [-42, -16.5], [-50, -13]];
const TOMB = { lat: -11.9, lon: -56.8 };
/** glowing plate boundary drawn along lat/lon points (inside Globe) */
const Boundary: React.FC<{ pts: number[][]; draw: number; f: number; color?: string }> = ({ pts, draw, f, color = RED }) => {
  const c = useMemo(() => new THREE.CatmullRomCurve3(pts.map(([a, b]) => new THREE.Vector3(...ll(a, b, 1.01)))), [pts]);
  const n = 70;
  return <>{Array.from({ length: Math.floor(n * draw) }).map((_, i) => <Glow key={i} pos={c.getPointAt(i / (n - 1)).toArray() as V3} size={0.05 + 0.012 * Math.sin(f * 0.3 + i * 0.7)} color={color} opacity={0.95} />)}</>;
};
const Quakes: React.FC<{ f: number; o: number }> = ({ f, o }) => <>{[[-33, -71.6], [-20, -70.3], [-8, -79], [-38, -73.5], [-27, -71]].map(([a, b], i) => <Pin key={i} lat={a} lon={b} f={f + i * 9} color="#fb923c" size={0.035} o={o} />)}</>;

const S0: React.FC<P> = ({ start }) => { const t = useT(start), f = useF(), W = useW();
  return <AbsoluteFill>
    <Canvas3D pos={[0, -0.1, lerp(3.6, 3.0, ramp(t, 0, 3.3))]} tgt={[0, 0.05, 0]} fov={42}><Stars /><Lights />
      <Globe lat={-15} lon={-58} spin={-0.15 + t * 0.04} brazil={0.6} />
    </Canvas3D>
    <Head start={start} a="POR QUE O BRASIL" b="QUASE NÃO TREME?" sb={92} at={W("terremotos") - 6} />
  </AbsoluteFill>; };
const S1: React.FC<P> = ({ start }) => { const t = useT(start), f = useF(), W = useW(); const t0 = start / FPS;
  const d = ramp(t, sec(W("placas")) - 0.2, sec(W("placas")) + 1.6, (x) => x);
  return <AbsoluteFill>
    <Canvas3D pos={[0, -0.1, 3.15]} tgt={[0, -0.05, 0]} fov={42}><Stars /><Lights />
      <Globe lat={-18} lon={-52} spin={(t - t0) * 0.03}><Boundary pts={TRENCH} draw={d} f={f} /><Boundary pts={RIDGE} draw={d} f={f} color="#fb923c" /><Quakes f={f} o={ramp(t, sec(W("bordas")) - 0.2, sec(W("bordas")))} /></Globe>
    </Canvas3D>
    <Head start={start} a="A TERRA É DIVIDIDA" b="EM PLACAS" bc={RED} />
    <Tag at={W("chocam") - 4} start={start} top={1180} bg={RED} color="#fff" size={44}>TREMORES NAS BORDAS</Tag>
  </AbsoluteFill>; };
const S2: React.FC<P> = ({ start }) => { const t = useT(start), f = useF(); const t0 = start / FPS; const z = ramp(t, t0, t0 + 1.8);
  const sh = Math.sin(f * 2.1) * 0.012 * z;
  return <AbsoluteFill>
    <Canvas3D pos={[sh, -0.1 + sh, lerp(3.15, 2.1, z)]} tgt={[0, -0.05, 0]} fov={42}><Stars /><Lights />
      <Globe lat={-28} lon={-71} spin={0}><Boundary pts={TRENCH} draw={1} f={f} /><Quakes f={f} o={1} /></Globe>
    </Canvas3D>
    <Head start={start} a="O CHILE FICA" b="BEM NA BORDA" bc={RED} />
    <Tag at={start + 10} start={start} top={1000} left={600} bg="#fff" size={44}>🇨🇱 CHILE</Tag>
  </AbsoluteFill>; };
const S3: React.FC<P> = ({ start }) => { const t = useT(start), f = useF(), W = useW(); const t0 = start / FPS; const z = ramp(t, t0, t0 + 1.6);
  return <AbsoluteFill>
    <Canvas3D pos={[0, -0.1, lerp(2.1, 2.9, z)]} tgt={[0, -0.05, 0]} fov={42}><Stars /><Lights />
      <Globe lat={-14} lon={-54} spin={0} brazil={0.7}><Boundary pts={TRENCH} draw={1} f={f} /><Boundary pts={RIDGE} draw={1} f={f} color="#fb923c" />
        <SurfaceRing lat={-12} lon={-50} ang={0.36 * ramp(t, t0 + 0.6, t0 + 1.6)} color={GREEN} w={0.014} o={0.85} /></Globe>
    </Canvas3D>
    <Head start={start} a="O BRASIL FICA" b="NO MEIO DA PLACA" bc={GREEN} />
    <Tag at={W("sul-americana") - 4} start={start} top={1180} bg={GREEN} size={42}>LONGE DAS BORDAS</Tag>
  </AbsoluteFill>; };
const S4: React.FC<P> = ({ start }) => { const t = useT(start), f = useF(), W = useW(); const t0 = start / FPS;
  const tq = sec(W("terremoto")); const zin = ramp(t, t0, tq);
  const waves = [0, 0.6, 1.2].map((d) => ramp(t, tq + d, tq + d + 1.8, (x) => x));
  const sh = Math.max(0, 1 - Math.abs(t - tq - 0.4) * 0.8) * 0.02;
  return <AbsoluteFill>
    <Canvas3D pos={[Math.sin(f * 2.3) * sh, -0.05 + Math.cos(f * 1.7) * sh, lerp(2.9, 2.0, zin)]} tgt={[0, 0, 0]} fov={42}><Stars /><Lights />
      <Globe lat={TOMB.lat} lon={TOMB.lon} spin={0} brazil={0.15}>
        <Pin lat={TOMB.lat} lon={TOMB.lon} f={f} color={RED} size={0.05} o={ramp(t, tq - 0.3, tq)} />
        {waves.map((w, i) => <SurfaceRing key={i} lat={TOMB.lat} lon={TOMB.lon} ang={w * 0.3} w={0.008} color="#fb923c" o={(1 - w) * 0.9} />)}
      </Globe>
    </Canvas3D>
    <Head start={start} a="MAS QUASE NÃO" b="É NUNCA" bc={RED} sb={110} />
    <Tag at={W("mil") - 4} start={start} top={1000} bg="#fff" size={44}>1955 · MATO GROSSO</Tag>
    <Counter at={W("magnitude") - 4} start={start} top={1100} label="MAGNITUDE" value="6,2" color={RED} size={110} />
  </AbsoluteFill>; };
const S5: React.FC<P> = ({ start }) => { const t = useT(start), f = useF(); const t0 = start / FPS;
  const sh = Math.max(0, 1 - (t - t0) * 0.6) * 0.06;
  return <AbsoluteFill>
    <Canvas3D pos={[Math.sin(t * 0.12) * 11 + Math.sin(f * 2.3) * sh, 4 + Math.cos(f * 2) * sh, Math.cos(t * 0.12) * 11]} tgt={[0, 0.6, 0]} fov={46} bg="#7aa7d6"><fog attach="fog" args={["#9cc0e4", 8, 34]} />
      <ambientLight intensity={0.7} /><directionalLight position={[5, 9, 3]} intensity={1.8} color="#fff4e0" />
      <Ground color="#8a7a45" size={60} /><Forest fall={0} front={0} radius={14} n={260} />
    </Canvas3D>
    <Head start={start} a="SEM ESTRAGOS:" b="REGIÃO QUASE VAZIA" bc={Y} />
  </AbsoluteFill>; };

export const scenes: SceneDef[] = [{ at: () => 0, C: S0 }, { at: (W, G) => G(1) - 4, C: S1 }, { at: (W, G) => G(2) - 4, C: S2 }, { at: (W, G) => G(3) - 4, C: S3 }, { at: (W, G) => G(4) - 4, C: S4 }, { at: (W, G) => G(5) - 4, C: S5 }];
export const sfx: SfxDef[] = [
  { at: () => 4, src: "space_amb", vol: 0.14, dur: 330 },
  { at: (W) => W("placas") - 4, src: "riser", vol: 0.2, dur: 90 },
  { at: (W) => W("chocam") - 6, src: "quake", vol: 0.3, dur: 110 },
  { at: (W, G) => G(2) - 2, src: "quake", vol: 0.25, dur: 100 },
  { at: (W, G) => G(3) - 2, src: "shimmer", vol: 0.2, dur: 90 },
  { at: (W) => W("terremoto") - 4, src: "quake", vol: 0.42, dur: 120 },
  { at: (W) => W("terremoto") + 4, src: "crack", vol: 0.25, dur: 90 },
  { at: (W, G) => G(5) - 4, src: "windflow", vol: 0.16, dur: 110 },
];
