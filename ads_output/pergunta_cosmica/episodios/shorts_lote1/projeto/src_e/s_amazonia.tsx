import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, random } from "remotion";
import { Canvas3D, Stars, Glow, V3 } from "./three";
import { ll } from "./globe";
import { useW, useT, SceneDef, SfxDef, FPS } from "./core";
import { Head, Tag, Counter, Lights, Globe, Pin, SurfaceRing, Forest, Ground, City, Stream, Y, GREEN, BLUE, RED, ramp, lerp, useF } from "./kit";
type P = { start: number };
const sec = (fr: number) => fr / FPS;
const AM = { lat: -4, lon: -62 }, SP = { lat: -23.55, lon: -46.63 }, BSB = { lat: -15.8, lon: -47.9 }, POA = { lat: -30, lon: -51.2 };
const AMZ = "#22c55e", DRY = "#92400e";
/** curved river of vapor above the globe (globe-local coords) */
const riverCurve = () => { const pts = [[-3, -62], [-8, -66], [-14, -61], [-17, -54], [-20, -49], [-23.5, -46.6], [-29, -51]].map(([la, lo]) => new THREE.Vector3(...ll(la, lo, 1.07)));
  return new THREE.CatmullRomCurve3(pts); };
const AmazonPatch: React.FC<{ dry: number }> = ({ dry }) => { const c = new THREE.Color(AMZ).lerp(new THREE.Color(DRY), dry);
  return <SurfaceRing lat={AM.lat} lon={AM.lon} ang={0.17} fill color={`#${c.getHexString()}`} o={0.22 + dry * 0.1} />; };

const S0: React.FC<P> = ({ start }) => { const t = useT(start), f = useF(), W = useW();
  return <AbsoluteFill>
    <Canvas3D pos={[0, -0.1, lerp(3.4, 2.9, ramp(t, 0, 4))]} tgt={[0, 0.15, 0]} fov={42}><Stars /><Lights />
      <Globe lat={-12} lon={-55} spin={t * 0.01}><AmazonPatch dry={ramp(t, sec(W("sumisse")) - 0.1, sec(W("sumisse")) + 0.8) * 0.6} /><Pin lat={SP.lat} lon={SP.lon} f={f} color={Y} o={ramp(t, sec(W("paulo")) - 0.3, sec(W("paulo")))} /></Globe>
    </Canvas3D>
    <Head start={start} a="E SE A AMAZÔNIA" b="SUMISSE?" bc={GREEN} sb={110} />
    <Tag at={W("paulo") - 3} start={start} top={1180} bg={Y} size={46}>📍 SÃO PAULO IA SENTIR</Tag>
  </AbsoluteFill>; };
const S1: React.FC<P> = ({ start }) => { const t = useT(start), f = useF(), W = useW(); const t0 = start / FPS;
  const curves = useMemo(() => Array.from({ length: 10 }).map((_, i) => { const x = (random(`vx${i}`) - 0.5) * 9, z = (random(`vz${i}`) - 0.5) * 9;
    return new THREE.CatmullRomCurve3([new THREE.Vector3(x, 0.4, z), new THREE.Vector3(x + 0.5, 2.5, z), new THREE.Vector3(x + 1.5, 5, z - 0.5)]); }), []);
  return <AbsoluteFill>
    <Canvas3D pos={[Math.sin(t * 0.1) * 9, 3.2, Math.cos(t * 0.1) * 9]} tgt={[0, 2.2, 0]} fov={46} bg="#0b2035"><fog attach="fog" args={["#0b2035", 6, 22]} /><Lights sun={[4, 8, 3]} i={2} />
      <Ground color="#173d22" size={40} /><Forest fall={0} front={0} radius={9} n={1600} />
      {curves.map((c, i) => <Stream key={i} curve={c} t={t + i} speed={0.35} color="#e0f2fe" size={0.12} spread={0.7} n={90} o={0.55} />)}
    </Canvas3D>
    <Head start={start} a="A FLORESTA" b="SOLTA VAPOR" bc={BLUE} />
    <Counter at={W("toneladas") - 4} start={start} top={1160} label="VAPOR POR DIA" value="BILHÕES DE TONELADAS" color={BLUE} size={56} />
  </AbsoluteFill>; };
const S2: React.FC<P> = ({ start }) => { const t = useT(start), f = useF(), W = useW(); const t0 = start / FPS;
  const curve = useMemo(riverCurve, []);
  const head = ramp(t, t0 + 0.2, sec(W("sul")) + 0.2, (x) => x);
  return <AbsoluteFill>
    <Canvas3D pos={[0, -0.05, 3.0]} tgt={[0, -0.05, 0]} fov={44}><Stars /><Lights />
      <Globe lat={-16} lon={-55} spin={0}><AmazonPatch dry={0} /><Stream curve={curve} t={t} speed={0.3} head={head} color="#38bdf8" size={0.011} spread={0.03} n={900} />
        <Pin lat={BSB.lat} lon={BSB.lon} f={f} color={Y} o={ramp(t, sec(W("centro-oeste")) - 0.2, sec(W("centro-oeste")))} />
        <Pin lat={SP.lat} lon={SP.lon} f={f} color={Y} o={ramp(t, sec(W("sudeste")) - 0.2, sec(W("sudeste")))} />
        <Pin lat={POA.lat} lon={POA.lon} f={f} color={Y} o={ramp(t, sec(W("sul")) - 0.2, sec(W("sul")))} /></Globe>
    </Canvas3D>
    <Head start={start} a="UM RIO" b="INVISÍVEL NO CÉU" bc={BLUE} />
    <Tag at={W("centro-oeste") - 3} start={start} top={1080} bg="#fff" size={40}>CENTRO-OESTE</Tag>
    <Tag at={W("sudeste") - 3} start={start} top={1170} bg="#fff" size={40}>SUDESTE</Tag>
    <Tag at={W("sul") - 3} start={start} top={1260} bg="#fff" size={40}>SUL</Tag>
  </AbsoluteFill>; };
const S3: React.FC<P> = ({ start }) => { const t = useT(start), f = useF(); const t0 = start / FPS;
  const curve = useMemo(riverCurve, []);
  return <AbsoluteFill>
    <Canvas3D pos={[0.6, -0.9 + (t - t0) * 0.05, 1.75]} tgt={[0, 0.2, 0.6]} fov={46}><Stars /><Lights />
      <Globe lat={-14} lon={-58} spin={-(t - t0) * 0.03}><Stream curve={curve} t={t} speed={0.3} color="#38bdf8" size={0.009} spread={0.04} n={1100} /></Globe>
    </Canvas3D>
    <Head start={start} a="O NOME DISSO:" b="RIOS VOADORES" bc={BLUE} />
  </AbsoluteFill>; };
const Rain: React.FC<{ t: number; n?: number; area?: number; o?: number }> = ({ t, n = 500, area = 7, o = 1 }) => <>{Array.from({ length: n }).map((_, i) => { const y = 6 - ((random(`ry${i}`) * 6 + t * 7) % 6);
  return <mesh key={i} position={[(random(`rx${i}`) - 0.5) * area * 2, y, (random(`rz${i}`) - 0.5) * area * 2]}><boxGeometry args={[0.012, 0.28, 0.012]} /><meshBasicMaterial color="#bfe3ff" transparent opacity={0.6 * o} /></mesh>; })}</>;
const S4: React.FC<P> = ({ start }) => { const t = useT(start), f = useF(); const t0 = start / FPS;
  return <AbsoluteFill>
    <Canvas3D pos={[Math.sin(t * 0.12) * 10, 6, Math.cos(t * 0.12) * 10]} tgt={[0, 1.2, 0]} fov={46} bg="#0d1424"><ambientLight intensity={0.55} /><directionalLight position={[3, 8, 2]} intensity={1.2} color="#cfe0ff" />
      <Ground color="#121826" size={30} /><City radius={5} n={900} seed={9} />
      {Array.from({ length: 9 }).map((_, i) => <Glow key={i} pos={[(i % 3 - 1) * 3.5, 6.2 + (i % 2) * 0.4, (Math.floor(i / 3) - 1) * 3.5]} size={6} color="#94a3b8" opacity={0.55} />)}
      <Rain t={t} />
    </Canvas3D>
    <Head start={start} a="PARTE DA CHUVA" b="VEM DA AMAZÔNIA" bc={GREEN} />
  </AbsoluteFill>; };
const S5: React.FC<P> = ({ start }) => { const t = useT(start), f = useF(), W = useW(); const t0 = start / FPS;
  const curve = useMemo(riverCurve, []); const dry = ramp(t, t0 + 0.3, sec(W("secar")) + 0.3);
  return <AbsoluteFill>
    <Canvas3D pos={[0, 0, lerp(2.75, 3.2, dry)]} tgt={[0, 0, 0]} fov={44}><Stars /><Lights />
      <Globe lat={-16} lon={-55}><AmazonPatch dry={dry} /><Stream curve={curve} t={t} speed={0.3} color="#38bdf8" size={0.011} spread={0.03} n={900} o={1 - dry} /></Globe>
    </Canvas3D>
    <Head start={start} a="SEM A FLORESTA," b="O RIO NO CÉU SECA" bc="#f59e0b" />
  </AbsoluteFill>; };

export const scenes: SceneDef[] = [{ at: () => 0, C: S0 }, { at: (W, G) => G(1) - 4, C: S1 }, { at: (W, G) => G(2) - 4, C: S2 }, { at: (W, G) => G(3) - 4, C: S3 }, { at: (W, G) => G(4) - 4, C: S4 }, { at: (W, G) => G(5) - 4, C: S5 }];
export const sfx: SfxDef[] = [
  { at: () => 4, src: "space_amb", vol: 0.14, dur: 130 },
  { at: (W, G) => G(1) - 4, src: "forest", vol: 0.28, dur: 175 },
  { at: (W, G) => G(2) - 4, src: "windflow", vol: 0.25, dur: 150 },
  { at: (W, G) => G(3) - 4, src: "windflow", vol: 0.22, dur: 110 },
  { at: (W, G) => G(4) - 4, src: "rain", vol: 0.3, dur: 150 },
  { at: (W, G) => G(5) - 4, src: "powerdown", vol: 0.18, dur: 90 },
];
