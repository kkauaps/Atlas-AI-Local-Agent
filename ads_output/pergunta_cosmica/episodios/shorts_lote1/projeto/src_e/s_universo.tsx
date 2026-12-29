import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, random } from "remotion";
import { Canvas3D, Stars, Glow, V3 } from "./three";
import { useW, useT, SceneDef, SfxDef, FPS } from "./core";
import { Head, Tag, Counter, Y, GREEN, RED, BLUE, ramp, lerp, useF } from "./kit";
type P = { start: number };
const sec = (fr: number) => fr / FPS;
const VIO = "#c4b5fd", PINK = "#f472b6";
let dot: THREE.Texture | null = null;
const getDot = () => { if (dot) return dot; const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d")!; const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.35, "rgba(255,255,255,0.7)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 64, 64); dot = new THREE.CanvasTexture(c); return dot; };

/** expanding cloud of matter: R = radius scale, heat 1 = white-hot, 0 = cool galaxies */
const Cloud: React.FC<{ R: number; heat: number; n?: number; spin: number; o?: number; seed?: string }> = ({ R, heat, n = 5000, spin, o = 1, seed = "c" }) => {
  const base = useMemo(() => { const a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const u = random(`${seed}u${i}`) * 2 - 1, th = random(`${seed}t${i}`) * Math.PI * 2, r = Math.cbrt(random(`${seed}r${i}`)); const s = Math.sqrt(1 - u * u);
    a[i * 3] = s * Math.cos(th) * r; a[i * 3 + 1] = u * r; a[i * 3 + 2] = s * Math.sin(th) * r; } return a; }, [n, seed]);
  const geo = useMemo(() => { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute("color", new THREE.BufferAttribute(new Float32Array(n * 3), 3)); return g; }, [n]);
  const p = geo.attributes.position.array as Float32Array, c = geo.attributes.color.array as Float32Array; const col = new THREE.Color();
  const hot = new THREE.Color("#fff7e0"), warm = new THREE.Color("#fb923c");
  for (let i = 0; i < n; i++) { p[i * 3] = base[i * 3] * R; p[i * 3 + 1] = base[i * 3 + 1] * R; p[i * 3 + 2] = base[i * 3 + 2] * R;
    const cool = new THREE.Color(["#60a5fa", "#a78bfa", "#f472b6", "#fde68a", "#ffffff"][i % 5]); col.copy(cool).lerp(heat > 0.5 ? hot : warm, Math.min(1, heat * 1.4)); c[i * 3] = col.r; c[i * 3 + 1] = col.g; c[i * 3 + 2] = col.b; }
  geo.attributes.position.needsUpdate = true; geo.attributes.color.needsUpdate = true;
  return <group rotation={[0.3, spin, 0]}><points geometry={geo}><pointsMaterial map={getDot()} size={0.07} vertexColors transparent opacity={o} blending={THREE.AdditiveBlending} depthWrite={false} sizeAttenuation /></points></group>;
};
const Galaxies: React.FC<{ n?: number; spread?: number; o?: number }> = ({ n = 40, spread = 14, o = 1 }) => <>{Array.from({ length: n }).map((_, i) => <Glow key={i} pos={[(random(`gx${i}`) - 0.5) * spread, (random(`gy${i}`) - 0.5) * spread * 1.6, -random(`gz${i}`) * 30]} size={0.4 + random(`gs${i}`) * 1.2} color={["#93c5fd", VIO, "#f9a8d4", "#fde68a"][i % 4]} opacity={0.7 * o} />)}</>;
const useCMB = () => useMemo(() => { const w = 512, h = 256, d = new Uint8Array(w * h * 4); const c = new THREE.Color(), lo = new THREE.Color("#1e40af"), mid = new THREE.Color("#fde047"), hi = new THREE.Color("#dc2626");
  const B = Array.from({ length: 420 }).map((_, i) => ({ x: random(`cx${i}`), y: random(`cy${i}`), r: 0.008 + random(`cr${i}`) * (i < 60 ? 0.06 : 0.025), s: random(`cs${i}`) > 0.5 ? 1 : -1 }));
  const F = new Float32Array(w * h);
  B.forEach((q) => { const R = q.r * w * 2.5; const cx = q.x * w, cy = q.y * h; for (let y = Math.max(0, Math.floor(cy - R)); y < Math.min(h, cy + R); y++) for (let dx = -R; dx < R; dx++) { const x = ((Math.floor(cx + dx) % w) + w) % w; const d2 = (dx * dx + (y - cy) * (y - cy)) / (q.r * w * q.r * w); F[y * w + x] += q.s * Math.exp(-d2); } });
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const t = Math.max(0, Math.min(1, F[y * w + x] * 0.35 + 0.5));
    t < 0.5 ? c.copy(lo).lerp(mid, t * 2) : c.copy(mid).lerp(hi, (t - 0.5) * 2); const i = (y * w + x) * 4; d[i] = c.r * 255; d[i + 1] = c.g * 255; d[i + 2] = c.b * 255; d[i + 3] = 255; }
  const tx = new THREE.DataTexture(d, w, h); tx.magFilter = THREE.LinearFilter; tx.minFilter = THREE.LinearFilter; tx.needsUpdate = true; tx.colorSpace = THREE.SRGBColorSpace; return tx; }, []);

const S0: React.FC<P> = ({ start }) => { const t = useT(start), W = useW();
  return <AbsoluteFill>
    <Canvas3D pos={[0, 0, 8 - t * 1.6]} tgt={[0, 0, -20]} fov={50}><Stars /><Galaxies n={90} /></Canvas3D>
    <Head start={start} a="COMO O UNIVERSO" b="SURGIU?" bc={VIO} sb={120} at={W("surgiu") - 4} />
    <Counter at={W("cinco") - 4} start={start} top={1150} label="A CIÊNCIA TEM" value="5 TEORIAS" color={VIO} />
  </AbsoluteFill>; };
const S1: React.FC<P> = ({ start }) => { const t = useT(start), f = useF(), W = useW(); const t0 = start / FPS;
  const tb = sec(W("bang")); const R = t < tb ? 0.02 : 0.02 + Math.pow(ramp(t, tb, sec(W("expandir")) + 1.2, (x) => x), 0.6) * 3.2;
  const heat = 1 - ramp(t, tb + 0.4, sec(W("expandir")) + 1.0); const flash = ramp(t, tb - 0.1, tb + 0.05) * (1 - ramp(t, tb + 0.1, tb + 1.2));
  return <AbsoluteFill>
    <Canvas3D pos={[0, 0, lerp(6, 7.5, ramp(t, tb, t0 + 7))]} tgt={[0, 0, 0]} fov={46}><Stars n={800} />
      <Glow pos={[0, 0, 0]} size={0.4 + 0.1 * Math.sin(f * 0.8)} color="#fff7e0" opacity={t < tb ? 1 : 0} />
      <Cloud R={R} heat={heat} spin={t * 0.1} />
      <Glow pos={[0, 0, 0.5]} size={2 + flash * 14} color="#fff7e0" opacity={flash} />
    </Canvas3D>
    <Head start={start} a="TEORIA 1" b="BIG BANG 💥" bc={Y} sa={56} sb={110} />
    <Counter at={W("treze") - 4} start={start} top={1100} label="HÁ" value="13,8 BILHÕES DE ANOS" color={Y} size={64} />
    <Tag at={W("expandir") - 4} start={start} top={1290} bg={GREEN} size={42}>✅ A MAIS ACEITA HOJE</Tag>
  </AbsoluteFill>; };
const S2: React.FC<P> = ({ start }) => { const t = useT(start), f = useF();
  return <AbsoluteFill>
    <Canvas3D pos={[0, 0, 7]} tgt={[0, 0, 0]} fov={46}><Stars n={800} />
      <Cloud R={2.6 + Math.sin(t * 0.5) * 0.02} heat={0} spin={t * 0.08} seed="s" />
      {Array.from({ length: 14 }).map((_, i) => { const ph = (f / 20 + random(`np${i}`) * 5) % 5; return ph < 1 ? <Glow key={i} pos={[(random(`nx${i}${Math.floor(f / 100)}`) - 0.5) * 4, (random(`ny${i}${Math.floor(f / 100)}`) - 0.5) * 4, 0]} size={0.5 * Math.sin(ph * Math.PI)} color="#a7f3d0" opacity={Math.sin(ph * Math.PI)} /> : null; })}
    </Canvas3D>
    <Head start={start} a="TEORIA 2" b="UNIVERSO ESTACIONÁRIO" bc={BLUE} sa={56} sb={76} />
    <Tag at={start + 14} start={start} top={1150} bg="#fff" size={44}>♾️ ETERNO, SEM COMEÇO</Tag>
  </AbsoluteFill>; };
const S2b: React.FC<P> = ({ start }) => { const t = useT(start), W = useW(); const tex = useCMB(); const t0 = start / FPS;
  return <AbsoluteFill>
    <Canvas3D pos={[0, 0, lerp(5.6, 4.8, ramp(t, t0, t0 + 3))]} tgt={[0, 0, 0]} fov={44}><Stars n={800} /><ambientLight intensity={1} />
      <mesh rotation={[0.3, t * 0.15, 0]}><sphereGeometry args={[0.95, 64, 32]} /><meshBasicMaterial map={tex} /></mesh>
      <Glow pos={[0, 0, -0.5]} size={4} color="#fca5a5" opacity={0.25} />
    </Canvas3D>
    <Head start={start} a="A LUZ QUE SOBROU" b="DO BIG BANG" bc="#fca5a5" />
    <Tag at={start + 6} start={start} top={1060} bg="#fff" size={38}>RADIAÇÃO CÓSMICA DE FUNDO · 1965</Tag>
    <Tag at={W("derrubou") - 3} start={start} top={1180} bg={RED} color="#fff" size={50}>❌ DERRUBADA</Tag>
  </AbsoluteFill>; };
const S3: React.FC<P> = ({ start }) => { const t = useT(start), f = useF(), W = useW(); const t0 = start / FPS;
  const tq = sec(W("quicado")); const shrink = ramp(t, t0 + 0.3, tq), grow = ramp(t, tq, tq + 2.2, (x) => 1 - Math.pow(1 - x, 2));
  const R = t < tq ? lerp(2.6, 0.08, shrink) : lerp(0.08, 2.8, grow); const hot = t < tq ? shrink : 1 - grow;
  const fl = ramp(t, tq - 0.1, tq) * (1 - ramp(t, tq + 0.1, tq + 0.9));
  return <AbsoluteFill>
    <Canvas3D pos={[0, 0, 7]} tgt={[0, 0, 0]} fov={46}><Stars n={800} />
      <Cloud R={R} heat={hot} spin={t * 0.2} seed="b" />
      <Glow pos={[0, 0, 0.4]} size={1 + fl * 8} color="#fff7e0" opacity={fl} />
    </Canvas3D>
    <Head start={start} a="TEORIA 3" b="O GRANDE RICOCHETE" bc="#fb923c" sa={56} sb={84} />
    <Tag at={W("encolhido") - 3} start={start} top={1150} bg="#fff" size={44}>{t < tq ? "⬇️ ENCOLHE…" : "⬆️ …E QUICA!"}</Tag>
  </AbsoluteFill>; };
const Bubble: React.FC<{ pos: V3; r: number; c: string; o: number; hi?: number }> = ({ pos, r, c, o, hi = 0 }) => o < 0.01 ? null : <group position={pos}>
  <mesh><sphereGeometry args={[r, 40, 24]} /><meshStandardMaterial color={c} transparent opacity={0.18 * o} emissive={c} emissiveIntensity={0.5} depthWrite={false} side={THREE.DoubleSide} /></mesh>
  <Glow pos={[0, 0, 0]} size={r * 2.6} color={c} opacity={0.35 * o + hi * 0.5} /></group>;
const S4: React.FC<P> = ({ start }) => { const t = useT(start), W = useW(); const t0 = start / FPS;
  const bs = useMemo(() => Array.from({ length: 22 }).map((_, i) => ({ p: [(random(`bx${i}`) - 0.5) * 7, (random(`by${i}`) - 0.5) * 11, -random(`bz${i}`) * 6] as V3, r: 0.4 + random(`br${i}`) * 0.7, c: [VIO, BLUE, PINK, "#5eead4"][i % 4], d: random(`bd${i}`) * 1.8 })), []);
  const us = ramp(t, sec(W("bolha")) - 0.3, sec(W("bolha")) + 0.3);
  return <AbsoluteFill>
    <Canvas3D pos={[Math.sin(t * 0.2) * 0.8, 0, 8]} tgt={[0, 0, -2]} fov={50}><Stars n={800} /><ambientLight intensity={0.8} />
      {bs.map((b, i) => <Bubble key={i} pos={b.p} r={b.r * ramp(t, t0 + b.d, t0 + b.d + 0.8)} c={b.c} o={1 - us * 0.6} />)}
      <Bubble pos={[0, -0.3, 1]} r={0.75 * ramp(t, t0 + 0.2, t0 + 1)} c={Y} o={1} hi={us} />
    </Canvas3D>
    <Head start={start} a="TEORIA 4" b="MULTIVERSO 🫧" bc={PINK} sa={56} sb={104} />
    <Tag at={W("bolha") - 3} start={start} top={1140} bg={Y} size={46}>📍 NOSSO UNIVERSO</Tag>
  </AbsoluteFill>; };
const S5: React.FC<P> = ({ start }) => { const t = useT(start), f = useF(), W = useW();
  const tf = sec(W("quantica")); const g = ramp(t, tf, tf + 1.6, (x) => 1 - Math.pow(1 - x, 2));
  return <AbsoluteFill>
    <Canvas3D pos={[0, 2.2, 6]} tgt={[0, 0, 0]} fov={46}><Stars n={500} />
      {Array.from({ length: 13 * 13 }).map((_, i) => { const x = (i % 13 - 6) * 0.55, z = (Math.floor(i / 13) - 6) * 0.55; const fl = Math.max(0, Math.sin(f * 0.21 + random(`v${i}`) * 40)) ** 6;
        return <Glow key={i} pos={[x, 0, z]} size={0.14 + fl * 0.5} color={VIO} opacity={(0.5 + fl * 0.5) * (1 - g * 0.7)} />; })}
      <Cloud R={0.02 + g * 2.4} heat={1 - g} spin={t * 0.2} seed="q" n={3500} o={g > 0 ? 1 : 0} />
      <Glow pos={[0, 0, 0]} size={0.3 + g * 3} color="#fff7e0" opacity={ramp(t, tf - 0.3, tf) * (1 - g * 0.7)} />
    </Canvas3D>
    <Head start={start} a="TEORIA 5" b="FLUTUAÇÃO QUÂNTICA" bc={VIO} sa={56} sb={80} />
    <Tag at={W("vazio") - 3} start={start} top={1180} bg="#fff" size={44}>⚛️ DO "VAZIO" AO TUDO</Tag>
  </AbsoluteFill>; };
const S6: React.FC<P> = ({ start }) => { const t = useT(start), W = useW();
  return <AbsoluteFill>
    <Canvas3D pos={[0, 0, 7 - t * 0.05]} tgt={[0, 0, 0]} fov={46}><Stars /><Galaxies n={30} spread={10} /><Cloud R={3.0} heat={0} spin={t * 0.05} seed="e" o={0.6} /></Canvas3D>
    <Head start={start} a="SÓ O BIG BANG" b="TEM PROVAS FORTES" bc={GREEN} sb={84} />
    <Tag at={W("doida") - 6} start={start} top={1180} bg={Y} size={46}>💬 QUAL A MAIS DOIDA?</Tag>
  </AbsoluteFill>; };

export const scenes: SceneDef[] = [{ at: () => 0, C: S0 }, { at: (W, G) => G(1) - 4, C: S1 }, { at: (W, G) => G(2) - 4, C: S2 }, { at: (W) => W("luz") - 4, C: S2b }, { at: (W, G) => G(3) - 4, C: S3 }, { at: (W, G) => G(4) - 4, C: S4 }, { at: (W, G) => G(5) - 4, C: S5 }, { at: (W, G) => G(6) - 4, C: S6 }];
export const sfx: SfxDef[] = [
  { at: () => 2, src: "space_amb", vol: 0.14, dur: 400 },
  { at: (W) => W("bang") - 18, src: "riser", vol: 0.25, dur: 30 },
  { at: (W) => W("bang") - 2, src: "airburst", vol: 0.4, dur: 150 },
  { at: (W) => W("derrubou") - 3, src: "crack", vol: 0.25, dur: 80 },
  { at: (W) => W("encolhido") - 4, src: "riser", vol: 0.22, dur: 80 },
  { at: (W) => W("quicado") - 2, src: "boom", vol: 0.32, dur: 90 },
  { at: (W, G) => G(4) - 2, src: "bubbles", vol: 0.28, dur: 100 },
  { at: (W) => W("quantica") - 4, src: "shimmer", vol: 0.25, dur: 90 },
  { at: (W, G) => G(6) - 4, src: "crystal", vol: 0.18, dur: 90 },
];
