import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, random, interpolate } from "remotion";
import { Canvas3D, Stars, Glow, V3 } from "./three";
import { useW, useT, SceneDef, SfxDef, FPS } from "./core";
import { Head, Tag, Counter, Lights, Globe, Pin, Y, GREEN, RED, BLUE, ramp, lerp, fmt, useF } from "./kit";
import { cl } from "./cl";
type P = { start: number };
const sec = (fr: number) => fr / FPS;
const NOR = { lat: -3.85, lon: -32.42 };

const coneGeo = () => { const pts: THREE.Vector2[] = []; for (let i = 0; i <= 40; i++) { const k = i / 40; const y = lerp(-4.2, 0.12, k); const r = lerp(6.5, 0.85, Math.pow(k, 0.6)); pts.push(new THREE.Vector2(r, y)); }
  const g = new THREE.LatheGeometry(pts, 90); const p = g.attributes.position as THREE.BufferAttribute; const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const a = Math.atan2(v.z, v.x); const n = 1 + 0.06 * Math.sin(a * 7 + v.y) + 0.04 * Math.sin(a * 17 - v.y * 3); p.setXYZ(i, v.x * n, v.y, v.z * n); }
  g.computeVertexNormals(); return g; };
/** volcano mountain: base at -4.2 (4000 m), island top just above the sea (y=0) */
const Volcano: React.FC<{ lava?: number; conduit?: number; f: number; pico?: number }> = ({ lava = 0, conduit = 0, f, pico = 0 }) => {
  const g = useMemo(coneGeo, []);
  return <group>
    <mesh geometry={g}><meshStandardMaterial color="#4b3f36" roughness={0.95} flatShading emissive="#ff4d1a" emissiveIntensity={lava * 0.25} /></mesh>
    <mesh position={[0, 0.13, 0]}><cylinderGeometry args={[0.8, 0.86, 0.06, 48]} /><meshStandardMaterial color="#3f8f4a" roughness={0.9} /></mesh>
    <mesh position={[0, 0.11, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.86, 0.04, 8, 64]} /><meshStandardMaterial color="#f4e3b2" roughness={1} /></mesh>
    <mesh position={[0.25, 0.32, 0.1]}><coneGeometry args={[0.09, 0.42, 10]} /><meshStandardMaterial color="#59625a" emissive="#fbbf24" emissiveIntensity={pico * 0.35} flatShading /></mesh>
    {conduit > 0.01 && Array.from({ length: 30 }).map((_, i) => { const k = i / 29; return <Glow key={i} pos={[lerp(0, 0.25, k), lerp(-3.8, 0.4, k * conduit), 0.1 * k]} size={0.35 - k * 0.15} color={k < 0.5 ? "#ff4d1a" : "#ffb347"} opacity={0.8 * conduit} />; })}
    {lava > 0.01 && Array.from({ length: 16 }).map((_, i) => { const u = (random(`lv${i}`) + f * 0.02) % 1; return <Glow key={i} pos={[0.25 + (random(`lx${i}`) - 0.5) * 0.6 * u, 0.5 + u * 1.6, 0.1 + (random(`lz${i}`) - 0.5) * 0.6 * u]} size={0.3 * (1 - u) + 0.1} color={u < 0.3 ? "#fff1c4" : "#ff7a2f"} opacity={lava * (1 - u)} />; })}
  </group>;
};
const Sea: React.FC<{ under?: boolean }> = ({ under }) => <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[60, 60]} /><meshStandardMaterial color="#0ea5e9" emissive="#0369a1" emissiveIntensity={0.35} transparent opacity={under ? 0.45 : 0.62} side={THREE.DoubleSide} roughness={0.25} metalness={0.2} depthWrite={false} /></mesh>;
const Bubbles: React.FC<{ t: number; o?: number }> = ({ t, o = 1 }) => <>{Array.from({ length: 40 }).map((_, i) => { const u = (random(`bu${i}`) + t * 0.12) % 1;
  return <Glow key={i} pos={[(random(`bx${i}`) - 0.5) * 8, lerp(-4, -0.1, u), (random(`bz${i}`) - 0.5) * 6 + 1]} size={0.08 + random(`bs${i}`) * 0.08} color="#bae6fd" opacity={0.5 * o} />; })}</>;

const S0: React.FC<P> = ({ start }) => { const t = useT(start), f = useF(), W = useW();
  const z = ramp(t, 0, sec(W("acordasse")) + 0.6);
  return <AbsoluteFill>
    <Canvas3D pos={[0, -0.05, lerp(3.4, 2.25, z)]} tgt={[0, 0, 0]} fov={42}><Stars /><Lights />
      <Globe lat={NOR.lat} lon={NOR.lon} spin={0} brazil={0.2}><Pin lat={NOR.lat} lon={NOR.lon} f={f} color="#ff7a2f" size={0.04} /></Globe>
    </Canvas3D>
    <Head start={start} a="E SE NORONHA" b="ACORDASSE?" bc="#ff7a2f" sb={112} at={W("acordasse") - 6} />
    <Tag at={W("noronha") - 4} start={start} top={1180} bg="#fff" size={44}>📍 FERNANDO DE NORONHA</Tag>
  </AbsoluteFill>; };
const S1: React.FC<P> = ({ start }) => { const t = useT(start), f = useF(), W = useW(); const t0 = start / FPS;
  const a = 0.6 + (t - t0) * 0.12;
  return <AbsoluteFill>
    <Canvas3D pos={[Math.sin(a) * 5.5, 3.2, Math.cos(a) * 5.5]} tgt={[0, -0.4, 0]} fov={42} bg="#0b2a4a"><fog attach="fog" args={["#0b2a4a", 4, 18]} />
      <ambientLight intensity={0.6} /><directionalLight position={[4, 7, 3]} intensity={2} color="#fff4e0" />
      <Volcano f={f} /><Sea />
    </Canvas3D>
    <Head start={start} a="ESSAS PRAIAS SÃO" b="O TOPO DE UM VULCÃO" bc="#ff7a2f" sb={84} />
  </AbsoluteFill>; };
const S2: React.FC<P> = ({ start }) => { const t = useT(start), f = useF(), W = useW(); const t0 = start / FPS;
  const d = ramp(t, t0 + 0.2, sec(W("atlantico")) + 0.3);
  const depth = interpolate(t, [sec(W("quatro")) - 0.3, sec(W("profundidade")) + 0.2], [0, 4000], cl);
  return <AbsoluteFill>
    <Canvas3D pos={[lerp(3, 9.5, d), lerp(1.6, -2.6, d), lerp(3, 7, d)]} tgt={[0, lerp(0, -1.9, d), 0]} fov={44} bg="#04243b"><fog attach="fog" args={["#04243b", 6, 26]} />
      <ambientLight intensity={0.7} /><directionalLight position={[3, 8, 4]} intensity={1.8} color="#cfefff" />
      <Volcano f={f} /><Sea under={d > 0.4} /><Bubbles t={t} o={d} />
      <mesh position={[0, -4.25, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[30, 48]} /><meshStandardMaterial color="#1d2b3a" /></mesh>
    </Canvas3D>
    <Head start={start} a="A MONTANHA COMEÇA" b="NO FUNDO DO MAR" bc={BLUE} />
    <Counter at={W("quatro") - 4} start={start} top={1130} label="PROFUNDIDADE" value={`${fmt(depth)} m`} color={BLUE} />
    <Tag at={W("pontinha") - 4} start={start} top={1000} bg={Y} size={42}>A ILHA É SÓ A PONTINHA</Tag>
  </AbsoluteFill>; };
const S3: React.FC<P> = ({ start }) => { const t = useT(start), f = useF(), W = useW(); const t0 = start / FPS;
  const c = ramp(t, sec(W("chamine")) - 0.4, sec(W("chamine")) + 1.2);
  return <AbsoluteFill>
    <Canvas3D pos={[lerp(2.4, 7.5, c), lerp(1.0, -1.2, c), lerp(2.0, 6.5, c)]} tgt={[0.2, lerp(0.3, -1.5, c), 0]} fov={42} bg="#04243b"><fog attach="fog" args={["#04243b", 5, 24]} />
      <ambientLight intensity={0.7} /><directionalLight position={[3, 8, 4]} intensity={1.8} color="#fff4e0" />
      <Volcano f={f} pico={1 - c} conduit={c} /><Sea under />
    </Canvas3D>
    <Head start={start} a="MORRO DO PICO:" b="A CHAMINÉ DO VULCÃO" bc="#ff7a2f" sb={82} />
    <Tag at={W("trezentos") - 4} start={start} top={1180} bg="#fff" size={44}>⛰️ 321 METROS</Tag>
  </AbsoluteFill>; };
const S4: React.FC<P> = ({ start }) => { const t = useT(start), f = useF(), W = useW(); const t0 = start / FPS;
  const cool = ramp(t, sec(W("ultima")) - 0.2, sec(W("ultima")) + 1.4); const lava = (1 - cool) * ramp(t, t0, t0 + 0.4);
  return <AbsoluteFill>
    <Canvas3D pos={[Math.sin(t * 0.2) * 5, 1.6, Math.cos(t * 0.2) * 5]} tgt={[0, 0.4, 0]} fov={42} bg={lava > 0.3 ? "#1a0b08" : "#0b2a4a"}><fog attach="fog" args={[lava > 0.3 ? "#1a0b08" : "#0b2a4a", 4, 18]} />
      <ambientLight intensity={0.5} /><directionalLight position={[4, 7, 3]} intensity={1.6} color="#fff4e0" /><pointLight position={[0.25, 1, 0.1]} intensity={lava * 8} color="#ff7a2f" distance={6} />
      <Volcano f={f} lava={lava} /><Sea />
    </Canvas3D>
    <Head start={start} a="AS ERUPÇÕES" b="COMEÇARAM HÁ" bc="#ff7a2f" />
    <Counter at={W("doze") - 4} start={start} top={1000} label="INÍCIO" value="12 MILHÕES DE ANOS" color="#ff7a2f" size={60} />
    <Counter at={W("ultima") - 4} start={start} top={1190} label="ÚLTIMA FASE" value="+1 MILHÃO DE ANOS" color={Y} size={60} />
  </AbsoluteFill>; };
const S5: React.FC<P> = ({ start }) => { const t = useT(start), f = useF(); const t0 = start / FPS;
  return <AbsoluteFill>
    <Canvas3D pos={[4.5, lerp(-0.5, -1.0, ramp(t, t0, t0 + 3)), 5]} tgt={[0, -0.6, 0]} fov={46} bg="#075985"><fog attach="fog" args={["#0369a1", 4, 20]} />
      <ambientLight intensity={1.3} /><directionalLight position={[2, 9, 3]} intensity={2.2} color="#e0f7ff" />
      <Volcano f={f} /><Sea under /><Bubbles t={t} />
    </Canvas3D>
    <Head start={start} a="HOJE ESTÁ EXTINTO." b="PODE MERGULHAR 🤿" bc={GREEN} sa={70} />
  </AbsoluteFill>; };

export const scenes: SceneDef[] = [{ at: () => 0, C: S0 }, { at: (W, G) => G(1) - 4, C: S1 }, { at: (W, G) => G(2) - 4, C: S2 }, { at: (W, G) => G(3) - 4, C: S3 }, { at: (W, G) => G(4) - 4, C: S4 }, { at: (W, G) => G(5) - 4, C: S5 }];
export const sfx: SfxDef[] = [
  { at: () => 4, src: "space_amb", vol: 0.14, dur: 90 },
  { at: (W) => W("acordasse") - 4, src: "quake", vol: 0.25, dur: 90 },
  { at: (W, G) => G(1) - 4, src: "waves", vol: 0.25, dur: 140 },
  { at: (W, G) => G(2) + 10, src: "underwater", vol: 0.3, dur: 220 },
  { at: (W) => W("chamine") - 6, src: "riser", vol: 0.2, dur: 90 },
  { at: (W, G) => G(4) - 4, src: "airburst", vol: 0.3, dur: 140 },
  { at: (W, G) => G(5) - 4, src: "bubbles", vol: 0.3, dur: 110 },
];
