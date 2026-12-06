import React, { useMemo } from "react";
import * as THREE from "three";
import { random } from "remotion";
import { Canvas3D, Stars, Glow, V3 } from "./three";
import { Stars2D, Diamond, NeptuneBody } from "./flat2d";
import { MoonBody } from "./three";

export const ModeCtx = React.createContext<"2d" | "3d">("3d");
const Wd = 1080, Hd = 1920;
const R = (s: string) => random(s);
const Svg: React.FC<{ children: React.ReactNode; bg?: string }> = ({ children, bg = "#03040a" }) => (
  <svg width={Wd} height={Hd} viewBox={`0 0 ${Wd} ${Hd}`} style={{ position: "absolute", left: 0, top: 0 }}>
    <defs>
      <radialGradient id="sp2" cx="50%" cy="40%" r="75%"><stop offset="0" stopColor="#141a46" /><stop offset="0.55" stopColor="#070a22" /><stop offset="1" stopColor="#02030a" /></radialGradient>
      <linearGradient id="pap" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffffff" /><stop offset="1" stopColor="#d9d4c7" /></linearGradient>
      <linearGradient id="papSide" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#efeae0" /><stop offset="1" stopColor="#b9b3a5" /></linearGradient>
      <radialGradient id="earth2" cx="38%" cy="32%" r="80%"><stop offset="0" stopColor="#5fb0ff" /><stop offset="0.6" stopColor="#1d5fc4" /><stop offset="1" stopColor="#0a2a6b" /></radialGradient>
      <radialGradient id="moon2" cx="38%" cy="32%" r="80%"><stop offset="0" stopColor="#f1f1ee" /><stop offset="0.7" stopColor="#a9a9a4" /><stop offset="1" stopColor="#5d5d59" /></radialGradient>
      <filter id="b8"><feGaussianBlur stdDeviation="8" /></filter><filter id="b30"><feGaussianBlur stdDeviation="30" /></filter>
    </defs>
    <rect width={Wd} height={Hd} fill={bg === "#03040a" ? "url(#sp2)" : bg} />{children}
  </svg>
);
const Earth2D: React.FC<{ cx: number; cy: number; r: number; t: number }> = ({ cx, cy, r, t }) => (
  <g><circle cx={cx} cy={cy} r={r * 1.08} fill="#60a5fa" opacity="0.35" filter="url(#b30)" />
    <defs><clipPath id={`ec${r}`}><circle cx={cx} cy={cy} r={r} /></clipPath></defs>
    <circle cx={cx} cy={cy} r={r} fill="url(#earth2)" />
    <g clipPath={`url(#ec${r})`}>{Array.from({ length: 7 }).map((_, i) => { const x = cx - r + ((R(`ex${i}`) * 2 * r + t * 18) % (2.6 * r)) - 0.3 * r, y = cy + (R(`ey${i}`) - 0.5) * 1.5 * r;
      return <ellipse key={i} cx={x} cy={y} rx={r * (0.12 + R(`ew${i}`) * 0.22)} ry={r * (0.08 + R(`eh${i}`) * 0.16)} fill="#3fa34d" opacity="0.9" />; })}
      {Array.from({ length: 6 }).map((_, i) => <ellipse key={`c${i}`} cx={cx - r + ((R(`cx${i}`) * 2 * r + t * 30) % (2.6 * r)) - 0.3 * r} cy={cy + (R(`cy${i}`) - 0.5) * 1.6 * r} rx={r * 0.25} ry={r * 0.04} fill="#fff" opacity="0.7" filter="url(#b8)" />)}
      <circle cx={cx + r * 0.35} cy={cy + r * 0.35} r={r * 1.1} fill="#000" opacity="0.35" filter="url(#b30)" /></g>
    <circle cx={cx} cy={cy} r={r + 3} fill="none" stroke="#9fd2ff" strokeWidth="6" opacity="0.6" /></g>
);
const Moon2D: React.FC<{ cx: number; cy: number; r: number }> = ({ cx, cy, r }) => (
  <g><circle cx={cx} cy={cy} r={r * 1.25} fill="#e5e7eb" opacity="0.2" filter="url(#b30)" /><circle cx={cx} cy={cy} r={r} fill="url(#moon2)" />
    {[[-0.3, -0.2, 0.18], [0.25, 0.1, 0.14], [-0.05, 0.4, 0.1], [0.35, -0.35, 0.08]].map(([x, y, s], i) => <circle key={i} cx={cx + x * r} cy={cy + y * r} r={s * r} fill="#8f8f8a" opacity="0.7" />)}</g>
);

/* ============ CASE 1 in 2D ============ */
export const Fold2D: React.FC<{ t: number; t0: number }> = ({ t, t0 }) => {
  const k = Math.max(0, t - t0 - 0.8) / 1.6, i = Math.min(2, Math.floor(k)), ph = Math.min(1, (k - i) * 1.3);
  const e = ph < 0.5 ? 2 * ph * ph : 1 - Math.pow(-2 * ph + 2, 2) / 2;
  const w = 560 / Math.pow(2, i), h = 420, cx = 540, cy = 980, th = 6 * Math.pow(2, i);
  const sx = i < 2 ? Math.cos(e * Math.PI) : 1;
  return <Svg><Stars2D t={t} n={120} />
    <ellipse cx={cx} cy={cy + h / 2 + 40} rx={w * 0.7 + 60} ry={36} fill="#000" opacity="0.5" filter="url(#b8)" />
    <g transform={`translate(${cx},${cy})`}>
      <rect x={-w / 2} y={-h / 2} width={w / 2} height={h} fill="url(#pap)" /><rect x={-w / 2} y={h / 2} width={w / 2} height={th} fill="url(#papSide)" />
      <g transform={`scale(${sx},1)`}><rect x={0} y={-h / 2} width={w / 2} height={h} fill={sx < 0 ? "#e8e3d7" : "url(#pap)"} /><rect x={0} y={-h / 2} width={w / 2} height={h} fill="#000" opacity={0.25 * Math.abs(Math.sin(e * Math.PI))} /></g>
      <line x1="0" y1={-h / 2} x2="0" y2={h / 2} stroke="#bdb6a6" strokeWidth="2" />
    </g></Svg>;
};
export const Macro2D: React.FC<{ t: number; drop: number }> = ({ t, drop }) => (
  <Svg><Stars2D t={t} n={100} />
    <g transform="translate(540,980)">
      <rect x={-460} y={0} width={920} height={70} rx={6} fill="url(#papSide)" />
      <rect x={-460} y={-70 - drop * 520} width={920} height={70} rx={6} fill="url(#pap)" />
      <path d="M 480 0 h 40 M 480 70 h 40 M 500 0 v 70" stroke="#fbbf24" strokeWidth="6" />
    </g></Svg>
);
export const Stack2D: React.FC<{ t: number; n: number; nb: number }> = ({ t, n, nb }) => {
  const base = 1380, H10 = 700; const hv = H10 * Math.pow(2, n - 10), nbH = H10 * Math.pow(2, -3);
  return <Svg><Stars2D t={t} n={100} />
    <rect x="80" y={base} width="920" height="12" rx="6" fill="#334155" />
    <g opacity={nb}><rect x="170" y={base - nbH} width="260" height={nbH} rx="10" fill="#2563eb" /><rect x="170" y={base - nbH} width="26" height={nbH} fill="#1e3a8a" /></g>
    <rect x="520" y={base - hv} width="330" height={Math.max(2, hv)} fill="url(#pap)" />
    {Array.from({ length: 14 }).map((_, i) => <line key={i} x1="520" x2="850" y1={base - (i + 1) * hv / 15} y2={base - (i + 1) * hv / 15} stroke="#c9c2b2" strokeWidth="1.5" opacity={hv > 60 ? 0.8 : 0} />)}
    <g transform={`translate(900,${base})`}>{Array.from({ length: 11 }).map((_, i) => <line key={i} x1="0" x2={i % 5 ? 18 : 34} y1={-i * H10 / 10} y2={-i * H10 / 10} stroke="#94a3b8" strokeWidth="4" />)}<line x1="0" x2="0" y1="0" y2={-H10} stroke="#94a3b8" strokeWidth="4" /></g>
  </Svg>;
};
export const Space2D: React.FC<{ t: number; n: number }> = ({ t, n }) => {
  const hv = 20 + 520 * Math.pow(2, n - 30);
  return <Svg><Stars2D t={t} n={150} />
    <Earth2D cx={540} cy={2850} r={1700} t={t} />
    <line x1="0" x2={Wd} y1="610" y2="610" stroke="#a78bfa" strokeWidth="5" strokeDasharray="22 14" />
    <rect x="532" y={1150 - hv} width="16" height={hv} fill="#fff" /><circle cx="540" cy={1150 - hv} r="16" fill="#fbbf24" filter="url(#b8)" />
  </Svg>;
};
export const MoonScene2D: React.FC<{ t: number; L: number }> = ({ t, L }) => {
  const y0 = 1500, y1 = 380; const top = y0 - (y0 - y1) * L;
  return <Svg><Stars2D t={t} n={160} />
    <Earth2D cx={540} cy={1720} r={260} t={t} /><Moon2D cx={700} cy={y1} r={90} />
    <rect x="534" y={top} width="12" height={y0 - top} fill="#fff" />
  </Svg>;
};
export const Record2D: React.FC<{ t: number }> = ({ t }) => (
  <Svg><Stars2D t={t} n={100} />
    <g transform="translate(540,960)"><ellipse cx="0" cy="150" rx="240" ry="30" fill="#000" opacity="0.5" filter="url(#b8)" />
      <polygon points="-200,0 0,-90 200,0 0,90" fill="url(#pap)" /><polygon points="-200,0 0,90 0,150 -200,60" fill="#d9d4c7" /><polygon points="200,0 0,90 0,150 200,60" fill="#bdb6a6" />
      {Array.from({ length: 11 }).map((_, i) => <polyline key={i} points={`-200,${5 + i * 5} 0,${95 + i * 5} 200,${5 + i * 5}`} fill="none" stroke="#a8a193" strokeWidth="1.2" />)}</g></Svg>
);

/* ============ CASE 2 in 3D ============ */
const bandTex = (() => { if (typeof document === "undefined") return null; const c = document.createElement("canvas"); c.width = 1024; c.height = 512; const g = c.getContext("2d")!;
  const gr = g.createLinearGradient(0, 0, 0, 512); [["#1b3f9e", 0], ["#3f7ee8", 0.18], ["#2a5fd0", 0.3], ["#5aa2ff", 0.45], ["#2f6fe0", 0.58], ["#4e93f5", 0.72], ["#1f47a6", 0.86], ["#16367f", 1]].forEach(([col, o]) => gr.addColorStop(o as number, col as string));
  g.fillStyle = gr; g.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(230,245,255,${0.15 + Math.random() * 0.35})`; const y = 60 + Math.random() * 390; g.beginPath(); g.ellipse(Math.random() * 1024, y, 40 + Math.random() * 120, 3 + Math.random() * 5, 0, 0, Math.PI * 2); g.fill(); }
  g.fillStyle = "#0b1d5c"; g.beginPath(); g.ellipse(380, 300, 60, 26, 0, 0, Math.PI * 2); g.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
const Lights3: React.FC = () => <><ambientLight intensity={0.25} /><directionalLight position={[3, 3, 4]} intensity={2.6} color="#fff4e0" /><directionalLight position={[-4, 1, -3]} intensity={1.4} color="#7aa7ff" /></>;
const NeptuneMesh: React.FC<{ r?: number; spin: number; open?: number }> = ({ r = 1, spin, open = 0 }) => {
  const gap = open * 1.9; // radians removed
  return <group rotation={[0, spin, 0]}>
    <mesh><sphereGeometry args={[r, 96, 64, gap > 0 ? -gap / 2 + Math.PI * 0.25 : 0, Math.PI * 2 - gap]} /><meshStandardMaterial map={bandTex} roughness={0.8} side={THREE.DoubleSide} /></mesh>
    {gap > 0 && <>
      <mesh><sphereGeometry args={[r * 0.86, 64, 48, -gap / 2 + Math.PI * 0.25, Math.PI * 2 - gap]} /><meshStandardMaterial color="#1fb6c9" roughness={0.6} side={THREE.DoubleSide} /></mesh>
      <mesh><sphereGeometry args={[r * 0.4, 48, 32]} /><meshStandardMaterial color="#9a6438" roughness={0.9} /></mesh>
    </>}
  </group>;
};
const dGeo = new THREE.OctahedronGeometry(1, 0);
const D3: React.FC<{ pos: V3; s: number; rot: number }> = ({ pos, s, rot }) => (
  <mesh geometry={dGeo} position={pos} scale={[s, s * 1.35, s]} rotation={[rot, rot * 1.3, 0]}><meshStandardMaterial color="#d8f3ff" emissive="#3aa0ff" emissiveIntensity={0.55} metalness={0.2} roughness={0.08} flatShading /></mesh>
);
export const Neptune3D: React.FC<{ t: number; zoom: number }> = ({ t, zoom }) => (
  <Canvas3D pos={[0, 0, 7.4 / zoom]} tgt={[0, -0.1, 0]} fov={40}><Stars /><Lights3 />
    <Glow pos={[0, 0, -0.5]} size={3.4} color="#3b82f6" opacity={0.35} /><NeptuneMesh spin={t * 0.15} /></Canvas3D>
);
export const Inside3D: React.FC<{ t: number; open: number; form: number; fall: number }> = ({ t, open, form, fall }) => {
  const ds = useMemo(() => Array.from({ length: 18 }).map((_, i) => ({ a: (R(`da${i}`) - 0.5) * 1.3, e: (R(`de${i}`) - 0.5) * 1.1, ph: R(`dp${i}`), k: i / 18 })), []);
  return <Canvas3D pos={[2.6, 1.0, 6.4]} tgt={[0, -0.05, 0]} fov={40}><Stars /><Lights3 />
    {(() => { const gap = open * 1.9, pc = Math.PI * 0.25 - gap; const spin = 0.38 - Math.atan2(-Math.cos(pc), Math.sin(pc)) - 0.15; return <NeptuneMesh spin={spin} open={open} />; })()}
    {ds.map((d, i) => { if (form < d.k) return null; const ph = (fall * 1.6 + d.ph) % 1; const rr = fall > 0 ? 0.8 - ph * 0.38 : 0.74;
      const a = d.a * 1.15 + 0.38, x = Math.sin(a) * Math.cos(d.e) * rr, y = Math.sin(d.e) * rr, z = Math.cos(a) * Math.cos(d.e) * rr;
      return <D3 key={i} pos={[x, y, z]} s={0.035} rot={t * 2 + i} />; })}
  </Canvas3D>;
};
export const Lab3D: React.FC<{ t: number; fire: number; form: number }> = ({ t, fire, form }) => {
  const pulse = fire > 0 ? 0.65 + 0.35 * Math.abs(Math.sin(t * 22)) : 0;
  return <Canvas3D pos={[0.9 + Math.sin(t * 0.3) * 0.15, 1.1, 4.3]} tgt={[0, 1.05, 0]} fov={40} bg="#060914">
    <ambientLight intensity={0.3} /><directionalLight position={[2, 4, 3]} intensity={2.2} color="#e8f0ff" /><directionalLight position={[-3, 2, -2]} intensity={1.8} color="#a78bfa" />
    <pointLight position={[0.4, 0.5, 0.6]} intensity={fire * 5} distance={3} color="#ff6b81" />
    <mesh position={[0, 0, 0]}><cylinderGeometry args={[0.9, 0.9, 0.04, 64]} /><meshStandardMaterial color="#1e2638" metalness={0.4} roughness={0.4} /></mesh>
    <mesh position={[0, 0.022, 0]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[0.85, 0.88, 64]} /><meshBasicMaterial color="#22d3ee" /></mesh>
    <group position={[0, 1.55, 0]}>
      <mesh><boxGeometry args={[0.8, 0.42, 0.6]} /><meshStandardMaterial color="#2b3a5e" metalness={0.5} roughness={0.35} /></mesh>
      <mesh position={[0, 0.23, 0]}><boxGeometry args={[0.82, 0.04, 0.62]} /><meshStandardMaterial color="#22d3ee" emissive="#22d3ee" emissiveIntensity={0.6} /></mesh>
      <mesh position={[0, -0.29, 0]}><cylinderGeometry args={[0.12, 0.09, 0.16, 32]} /><meshStandardMaterial color="#cbd5e1" metalness={0.8} roughness={0.2} /></mesh>
      <mesh position={[0, -0.375, 0]} rotation={[Math.PI / 2, 0, 0]}><circleGeometry args={[0.07, 32]} /><meshBasicMaterial color={fire > 0 ? "#ff4d6d" : "#3b0d18"} toneMapped={false} side={2} /></mesh>
      {[-0.25, -0.1, 0.05].map((x, i) => <mesh key={i} position={[x, 0.02, 0.305]}><sphereGeometry args={[0.025, 12, 8]} /><meshBasicMaterial color={Math.sin(t * 6 + i) > 0 ? "#4ade80" : "#14532d"} /></mesh>)}
      <mesh position={[0.22, 0.02, 0.305]}><boxGeometry args={[0.22, 0.07, 0.01]} /><meshBasicMaterial color="#0f172a" /></mesh>
      <mesh position={[0.22 - 0.1 + 0.1 * (0.3 + 0.7 * fire), 0.02, 0.312]}><boxGeometry args={[0.2 * (0.3 + 0.7 * fire), 0.04, 0.01]} /><meshBasicMaterial color="#f43f5e" /></mesh>
      <mesh position={[0, 0.55, 0]}><cylinderGeometry args={[0.03, 0.03, 0.7, 12]} /><meshStandardMaterial color="#475569" /></mesh>
    </group>
    {fire > 0 && <><mesh position={[0, 0.92, 0]}><cylinderGeometry args={[0.018, 0.018, 0.5, 12]} /><meshBasicMaterial color="#ff3d5a" transparent opacity={pulse} toneMapped={false} /></mesh>
      <mesh position={[0, 0.92, 0]}><cylinderGeometry args={[0.05, 0.05, 0.5, 12]} /><meshBasicMaterial color="#ff7a8f" transparent opacity={pulse * 0.25} toneMapped={false} /></mesh>
      <Glow pos={[0, 0.66, 0.1]} size={0.7 * pulse + 0.3} color="#ff9fb0" opacity={0.9} /></>}
    <group position={[0, 0.5, 0]} rotation={[0.25, t * 0.4, 0]}>
      <mesh><boxGeometry args={[0.3, 0.3, 0.3]} /><meshStandardMaterial color="#e0f2fe" transparent opacity={0.35} roughness={0.05} depthWrite={false} /></mesh>
      {Array.from({ length: 10 }).map((_, i) => form > i / 10 && <D3 key={i} pos={[(R(`lx${i}`) - 0.5) * 0.2, (R(`ly${i}`) - 0.5) * 0.2, (R(`lz${i}`) - 0.5) * 0.2]} s={0.028} rot={t * 3 + i} />)}
    </group>
    <mesh position={[0, 0.17, 0]}><cylinderGeometry args={[0.04, 0.07, 0.32, 16]} /><meshStandardMaterial color="#64748b" metalness={0.6} roughness={0.3} /></mesh>
    {form > 0.2 && <Glow pos={[0, 0.5, 0.1]} size={0.6} color="#7dd3fc" opacity={0.6 * form} />}
  </Canvas3D>;
};
export const IntroPair3D: React.FC<{ t: number }> = ({ t }) => (
  <Canvas3D pos={[0, 0, 6.2]} tgt={[0, 0, 0]} fov={44}><Stars /><Lights3 />
    <MoonBody pos={[-0.5, 0.55, 0]} r={0.34} spin={t * 0.1} />
    <mesh position={[-0.5, -0.55, 0]}><boxGeometry args={[0.022, 1.85, 0.022]} /><meshBasicMaterial color="#fff" /></mesh>
    <group position={[0.5, -0.35, 0]}><NeptuneMesh r={0.4} spin={t * 0.25} /></group>
    {Array.from({ length: 8 }).map((_, i) => <D3 key={i} pos={[0.5 + Math.cos(i * 0.785 + t * 0.7) * 0.6, -0.35 + Math.sin(i * 0.785 + t * 0.7) * 0.6, 0.3]} s={0.033} rot={t + i} />)}
  </Canvas3D>
);
export const Trans3D: React.FC<{ t: number; t0: number }> = ({ t, t0 }) => {
  const p = Math.min(1, Math.max(0, (t - t0) / 4.5)); const e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
  return <Canvas3D pos={[-2.2 + 4.4 * e, 0.2, 4.4]} tgt={[-2.2 + 4.4 * e, 0, 0]} fov={42}><Stars /><Lights3 />
    <MoonBody pos={[-2.2, 0, 0]} r={0.45} spin={t * 0.1} />
    <group position={[2.2, -0.05, 0]}><NeptuneMesh r={0.75} spin={t * 0.2} /></group>
    {Array.from({ length: 30 }).map((_, i) => <mesh key={i} position={[(R(`tx${i}`) - 0.5) * 8, (R(`ty${i}`) - 0.5) * 4, -1 - R(`tz${i}`) * 3]} scale={[0.4 + e * 1.6 * Math.sin(p * Math.PI), 0.01, 0.01]}><boxGeometry args={[0.3, 1, 1]} /><meshBasicMaterial color="#cbd5e1" transparent opacity={0.5 * Math.sin(p * Math.PI)} /></mesh>)}
  </Canvas3D>;
};
const bottleGeo = (() => { const pts = [[0, -1.1], [0.42, -1.1], [0.48, -1.0], [0.48, 0.35], [0.36, 0.6], [0.16, 0.85], [0.14, 1.05], [0, 1.05]].map(([x, y]) => new THREE.Vector2(x, y)); return new THREE.LatheGeometry(pts, 64); })();
export const Bottle3D: React.FC<{ t: number; form: number }> = ({ t, form }) => {
  const ds = useMemo(() => Array.from({ length: 30 }).map((_, i) => [(R(`bx${i}`) - 0.5) * 0.6, -1 + R(`by${i}`) * 1.3, (R(`bz${i}`) - 0.5) * 0.6] as V3), []);
  return <Canvas3D pos={[0, 0.0, 6.6]} tgt={[0, 0.05, 0]} fov={40}><Stars /><Lights3 />
    <group rotation={[0, t * 0.4, Math.sin(t * 0.8) * 0.05]}>
      <mesh geometry={bottleGeo}><meshStandardMaterial color="#bfe6ff" transparent opacity={0.28} roughness={0.05} side={THREE.DoubleSide} depthWrite={false} /></mesh>
      <mesh position={[0, 1.12, 0]}><cylinderGeometry args={[0.16, 0.16, 0.14, 32]} /><meshStandardMaterial color="#2563eb" /></mesh>
      {ds.map((p, i) => form > i / 30 && <D3 key={i} pos={p} s={0.035} rot={t * 2 + i} />)}
    </group><Glow pos={[0, -0.3, -0.4]} size={2.6} color="#38bdf8" opacity={0.25 + 0.3 * form} /></Canvas3D>;
};
export const Outro3D: React.FC<{ t: number }> = ({ t }) => (
  <Canvas3D pos={[0, 0, 6.2]} tgt={[0, 0, 0]} fov={44}><Stars /><Lights3 />
    <MoonBody pos={[-0.5, 0.75, 0]} r={0.36} spin={t * 0.1} />
    <mesh position={[-0.5, -0.45, 0]}><boxGeometry args={[0.025, 2.0, 0.025]} /><meshBasicMaterial color="#fff" /></mesh>
    <group position={[0.5, -0.4, 0]}><NeptuneMesh r={0.42} spin={t * 0.2} /></group>
    {Array.from({ length: 10 }).map((_, i) => <D3 key={i} pos={[0.5 + Math.cos(i * 0.63 + t * 0.6) * 0.62, -0.4 + Math.sin(i * 0.63 + t * 0.6) * 0.62, 0.3]} s={0.035} rot={t + i} />)}
  </Canvas3D>
);
export const Outro2D: React.FC<{ t: number }> = ({ t }) => (
  <Svg><Stars2D t={t} n={140} />
    <rect x="294" y="900" width="12" height="700" fill="#fff" /><Moon2D cx={300} cy={880} r={150} />
    <g transform="translate(240,0)"><NeptuneBody t={t} zoom={0.42} cy={880} /></g>
    {Array.from({ length: 10 }).map((_, i) => <Diamond key={i} x={780 + Math.cos(i * 0.63 + t * 0.6) * 230} y={880 + Math.sin(i * 0.63 + t * 0.6) * 230} s={0.38} rot={t * 20 + i * 30} spark={Math.max(0, Math.sin(t * 4 + i))} />)}
  </Svg>
);
