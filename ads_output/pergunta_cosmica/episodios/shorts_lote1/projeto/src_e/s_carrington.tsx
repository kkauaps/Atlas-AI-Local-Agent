import React from "react";
import * as THREE from "three";
import { AbsoluteFill, random } from "remotion";
import { Canvas3D, Stars, Glow, V3 } from "./three";
import { useW, useT, SceneDef, SfxDef, FPS } from "./core";
import { Head, Tag, Lights, Globe, Pin, Craft, Orbit, Sun, Aurora, Field, Stream, Y, GREEN, RED, BLUE, ramp, lerp, useF } from "./kit";
type P = { start: number };
const sec = (fr: number) => fr / FPS;

const S0: React.FC<P> = ({ start }) => { const t = useT(start), f = useF(), W = useW();
  const fl = ramp(t, sec(W("tempestade")) - 0.2, sec(W("historia")) + 0.4);
  return <AbsoluteFill>
    <Canvas3D pos={[0, -0.6, lerp(7.4, 6.4, ramp(t, 0, 3.5))]} tgt={[0, 0.1, 0]} fov={42}><Stars />
      <Sun r={1.0} spin={t * 0.05} flare={fl} f={f} />
    </Canvas3D>
    <Head start={start} a="E SE A MAIOR TEMPESTADE" b="SOLAR VOLTASSE HOJE?" sa={66} sb={86} at={W("solar") - 4} />
  </AbsoluteFill>; };
const S1: React.FC<P> = ({ start }) => { const t = useT(start), f = useF(), W = useW(); const t0 = start / FPS;
  const sh = ramp(t, t0 + 0.3, sec(W("terra")) + 0.4, (x) => x);
  const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 1.3, 0), new THREE.Vector3(0.5, 0.0, 0.3), new THREE.Vector3(0, -1.25, 0));
  return <AbsoluteFill>
    <Canvas3D pos={[0, 0, 6.6]} tgt={[0, 0.1, 0]} fov={44}><Stars /><Lights sun={[-4, 3, 2]} />
      <Sun pos={[0, 2.25, -0.4]} r={0.75} spin={t * 0.05} flare={1} f={f} />
      <Stream curve={curve} t={t} speed={0.5} head={sh} color="#ffcf7a" size={0.07} spread={0.45} n={520} />
      <Globe lat={20} lon={-60} pos={[0, -1.85, 0]} r={0.45} spin={t * 0.1} />
      <Field pos={[0, -1.85, 0]} r={0.45} o={ramp(t, sec(W("terra")) - 0.6, sec(W("terra")))} squash={ramp(t, sec(W("terra")), sec(W("terra")) + 0.8)} />
    </Canvas3D>
    <Head start={start} a="EM 1859," b="O SOL ATACOU" bc="#ffb347" />
    <Tag at={W("particulas") - 4} start={start} top={1180} bg={Y} size={44}>EVENTO CARRINGTON</Tag>
  </AbsoluteFill>; };
const S2: React.FC<P> = ({ start }) => { const t = useT(start), f = useF(), W = useW(); const t0 = start / FPS;
  const reach = ramp(t, t0 + 0.2, sec(W("havai")) + 0.3);
  return <AbsoluteFill>
    <Canvas3D pos={[0, 0.25, 3.5]} tgt={[0, 0.25, 0]} fov={44}><Stars /><Lights sun={[-1, 2, 4]} i={1.4} />
      <Globe lat={22} lon={-118} spin={(t - t0) * 0.02}>
        <Aurora lat={lerp(62, 22, reach)} o={0.9} f={f} />
        <Pin lat={21.5} lon={-79} f={f} color={Y} o={ramp(t, sec(W("cuba")) - 0.2, sec(W("cuba")))} />
        <Pin lat={20.8} lon={-156} f={f} color={Y} o={ramp(t, sec(W("havai")) - 0.2, sec(W("havai")))} />
      </Globe>
    </Canvas3D>
    <Head start={start} a="AURORAS ATÉ" b="PERTO DO EQUADOR" bc={GREEN} />
    <Tag at={W("cuba") - 3} start={start} top={980} left={640} bg={Y} size={40}>CUBA</Tag>
    <Tag at={W("havai") - 3} start={start} top={980} left={70} bg={Y} size={40}>HAVAÍ</Tag>
  </AbsoluteFill>; };
const Pole: React.FC<{ z: number }> = ({ z }) => <group position={[0, 0, z]}>
  <mesh position={[0, 1.6, 0]}><cylinderGeometry args={[0.05, 0.07, 3.2, 10]} /><meshStandardMaterial color="#5a4030" roughness={0.9} /></mesh>
  <mesh position={[0, 3.0, 0]}><boxGeometry args={[0.9, 0.07, 0.07]} /><meshStandardMaterial color="#5a4030" /></mesh></group>;
const S3: React.FC<P> = ({ start }) => { const t = useT(start), f = useF(), W = useW(); const t0 = start / FPS;
  const zs = [2, -2, -6, -10, -14, -18];
  return <AbsoluteFill>
    <Canvas3D pos={[2.2, 2.0, 6 - (t - t0) * 0.4]} tgt={[0, 2.6, -6]} fov={46} bg="#03140b">
      <ambientLight intensity={0.55} /><directionalLight position={[2, 6, 4]} intensity={1} color="#a7f3d0" />
      {[[-6, 9, -30, "#22c55e", 26], [6, 11, -34, "#4ade80", 22], [0, 14, -40, "#f43f5e", 30], [-10, 13, -36, "#be185d", 20]].map(([x, y, z, c, sz], i) => <Glow key={i} pos={[x as number, y as number, z as number]} size={(sz as number) * (0.9 + 0.1 * Math.sin(f * 0.05 + i))} color={c as string} opacity={0.45} />)}
      {zs.map((z) => <Pole key={z} z={z} />)}
      {[-0.35, 0.35].map((dx) => <mesh key={dx} position={[dx, 2.98, -8]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.012, 0.012, 20, 6]} /><meshBasicMaterial color="#111827" /></mesh>)}
      {zs.map((z, i) => Array.from({ length: 5 }).map((_, j) => { const on = random(`sp${i}${j}${Math.floor(f / 3)}`) > 0.5;
        return on ? <Glow key={`${i}${j}`} pos={[(random(`sx${i}${j}${f}`) - 0.5) * 1.0, 3.0 + (random(`sy${i}${j}${f}`) - 0.3) * 0.4, z + (random(`sz${i}${j}${f}`) - 0.5) * 2]} size={0.3 + random(`ss${i}${j}${f}`) * 0.6} color={j % 2 ? "#fde68a" : "#7dd3fc"} opacity={0.95} /> : null; }))}
      <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[80, 80]} /><meshStandardMaterial color="#08120c" /></mesh>
    </Canvas3D>
    <Head start={start} a="TELÉGRAFOS" b="SOLTANDO FAÍSCAS" bc="#fde68a" />
    <Tag at={W("fogo") - 4} start={start} top={1180} bg={RED} color="#fff" size={46}>🔥 PAPÉIS PEGARAM FOGO</Tag>
  </AbsoluteFill>; };
const S4: React.FC<P> = ({ start }) => { const t = useT(start), f = useF(), W = useW();
  const offAt = [sec(W("satelites")), sec(W("gps")), sec(W("apagoes"))];
  const sats = Array.from({ length: 6 }).map((_, i) => { const a = t * 0.35 + (i / 6) * Math.PI * 2, inc = (i % 3 - 1) * 0.5, r = 0.92;
    return { p: [Math.cos(a) * r, Math.sin(a) * Math.sin(inc) * r * 0.6, Math.sin(a) * r * Math.cos(inc)] as V3, dead: t > offAt[i % 3] + 0.2 * (i / 3) }; });
  return <AbsoluteFill>
    <Canvas3D pos={[0, 0.9, 4.2]} tgt={[0, 0.05, 0]} fov={44}><Stars /><Lights />
      <Globe lat={-15} lon={-50} spin={t * 0.06} r={0.62} />
      <Orbit r={0.92} o={0.22} />
      {sats.map((s, i) => <group key={i}><Craft pos={s.p} s={0.07} rotY={t + i} /><Glow pos={s.p} size={0.38} color={s.dead ? RED : GREEN} opacity={s.dead ? 0.5 + 0.5 * Math.sin(f * 0.6) : 0.7} /></group>)}
    </Canvas3D>
    <Head start={start} a="SE FOSSE HOJE:" b="CAOS TECNOLÓGICO" bc={RED} />
    <Tag at={W("satelites") - 3} start={start} top={1020} bg="#fff" size={44}>🛰️ SATÉLITES</Tag>
    <Tag at={W("gps") - 3} start={start} top={1120} bg="#fff" size={44}>📍 GPS</Tag>
    <Tag at={W("apagoes") - 3} start={start} top={1220} bg={RED} color="#fff" size={44}>⚡ APAGÕES POR SEMANAS</Tag>
  </AbsoluteFill>; };
const S5: React.FC<P> = ({ start }) => { const t = useT(start), f = useF();
  return <AbsoluteFill>
    <Canvas3D pos={[0, 0, 6]} tgt={[0, 0.1, 0]} fov={44}><Stars /><Lights sun={[0, 3, 3]} />
      <Sun pos={[0, 1.3, -1]} r={0.9} spin={t * 0.05} flare={0.4} f={f} />
      <Craft pos={[0.2, -0.85, 1.0]} s={0.22} rotY={-0.4 + t * 0.15} />
      {Array.from({ length: 10 }).map((_, i) => { const k = ((t * 0.6 + i / 10) % 1); return <Glow key={i} pos={[lerp(0.2, 0, k), lerp(-0.7, 0.7, k), lerp(1.0, -0.6, k)]} size={0.16} color={BLUE} opacity={0.8 * (1 - k)} />; })}
    </Canvas3D>
    <Head start={start} a="POR ISSO, O SOL" b="É VIGIADO TODO DIA" bc={BLUE} />
  </AbsoluteFill>; };

export const scenes: SceneDef[] = [{ at: () => 0, C: S0 }, { at: (W, G) => G(1) - 4, C: S1 }, { at: (W, G) => G(2) - 4, C: S2 }, { at: (W, G) => G(3) - 4, C: S3 }, { at: (W, G) => G(4) - 4, C: S4 }, { at: (W, G) => G(5) - 4, C: S5 }];
export const sfx: SfxDef[] = [
  { at: () => 4, src: "space_amb", vol: 0.15, dur: 320 },
  { at: (W) => W("historia") - 6, src: "riser", vol: 0.22, dur: 90 },
  { at: (W, G) => G(1), src: "solarwind", vol: 0.32, dur: 130 },
  { at: (W) => W("auroras") - 4, src: "crystal", vol: 0.2, dur: 90 },
  { at: (W, G) => G(3) - 2, src: "sparks", vol: 0.32, dur: 100 },
  { at: (W) => W("fogo") - 4, src: "sparks", vol: 0.22, dur: 90 },
  { at: (W) => W("satelites") - 2, src: "powerdown", vol: 0.28, dur: 90 },
  { at: (W) => W("apagoes") - 2, src: "powerdown", vol: 0.28, dur: 90 },
  { at: (W, G) => G(5) - 4, src: "shimmer", vol: 0.2, dur: 90 },
];
