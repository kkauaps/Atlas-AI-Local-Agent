import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame, interpolate, Easing, random } from "remotion";
import { theme } from "./theme";
import { cl } from "./cl";
import { H, Rise, Pill, useAbsSpring } from "./ui";
import { Shine } from "./fx";
import { Glow, V3 } from "./three";
import { RealEarth, ll, faceRot } from "./globe";

export const Y = theme.colors.primary, BLUE = "#7dd3fc", RED = "#f87171", GREEN = "#4ade80";
export const eio = Easing.bezier(0.65, 0, 0.35, 1);
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
export const ramp = (t: number, a: number, b: number, e = eio) => interpolate(t, [a, b], [0, 1], { ...cl, easing: e });

/* ---------------- overlays ---------------- */
const big = (c = "#fff", s = 84): React.CSSProperties => ({ ...H, fontSize: s, color: c, textShadow: c === Y ? `0 0 40px ${theme.colors.glow}, 0 8px 30px rgba(0,0,0,.85)` : H.textShadow });
/** two-line title: white line + colored line */
export const Head: React.FC<{ start: number; a?: string; b?: string; bc?: string; at?: number; top?: number; sa?: number; sb?: number }> = ({ start, a, b, bc = Y, at, top = 190, sa = 78, sb = 96 }) => (
  <AbsoluteFill style={{ alignItems: "center", paddingTop: top, display: "flex", flexDirection: "column", gap: 6, padding: `${top}px 40px 0` }}>
    {a && <Rise at={start + 3} start={start}><div style={big("#fff", sa)}>{a}</div></Rise>}
    {b && <Rise at={at ?? start + 8} start={start} cfg={theme.spring.bouncy}><Shine at={at ?? start + 8} start={start}><div style={big(bc, sb)}>{b}</div></Shine></Rise>}
  </AbsoluteFill>
);
export const Tag: React.FC<{ at: number; start: number; top: number; children: React.ReactNode; bg?: string; color?: string; size?: number; left?: number }> = ({ at, start, top, children, bg = "#fff", color, size = 50, left }) => {
  const p = useAbsSpring(at, start, theme.spring.bouncy);
  return <AbsoluteFill style={{ top, left: left ?? 0, alignItems: left === undefined ? "center" : "flex-start", opacity: Math.min(1, p * 1.5), transform: `scale(${0.75 + 0.25 * p})` }}><Pill bg={bg} color={color} size={size}>{children}</Pill></AbsoluteFill>;
};
export const Counter: React.FC<{ top?: number; label: string; value: string; color?: string; at: number; start: number; size?: number }> = ({ top = 1150, label, value, color = Y, at, start, size = 96 }) => {
  const p = useAbsSpring(at, start, theme.spring.bouncy);
  return <AbsoluteFill style={{ top, alignItems: "center", opacity: Math.min(1, p * 1.5), transform: `scale(${0.8 + 0.2 * p})` }}>
    <div style={{ padding: "16px 44px", borderRadius: 28, background: "rgba(5,8,20,.75)", border: `3px solid ${color}`, boxShadow: `0 0 40px ${color}55`, textAlign: "center" }}>
      <div style={{ fontFamily: theme.fonts.display, fontWeight: 800, fontSize: 34, color: "#cbd5e1", letterSpacing: "0.08em" }}>{label}</div>
      <div style={{ fontFamily: theme.fonts.display, fontWeight: 900, fontSize: size, color, lineHeight: 1.05 }}>{value}</div>
    </div></AbsoluteFill>;
};
export const fmt = (n: number) => Math.round(n).toLocaleString("pt-BR");

/* ---------------- lights ---------------- */
export const Lights: React.FC<{ sun?: V3; i?: number }> = ({ sun = [4, 2, 5], i = 2.8 }) => <><ambientLight intensity={0.28} /><directionalLight position={sun} intensity={i} color="#fff4e0" /><directionalLight position={[-4, -1, -3]} intensity={0.5} color="#6f8cff" /></>;

/* ---------------- globe that faces a lat/lon ---------------- */
export const Globe: React.FC<{ lat: number; lon: number; spin?: number; tiltX?: number; r?: number; brazil?: number; children?: React.ReactNode; pos?: V3 }> = ({ lat, lon, spin = 0, tiltX = 0, r = 1, brazil = 0, children, pos = [0, 0, 0] }) => {
  const fr = faceRot(lat, lon);
  return <group position={pos}><group rotation={[fr.x + tiltX, 0, 0]}><group rotation={[0, fr.y + spin, 0]}><group scale={r}><RealEarth brazil={brazil} />{children}</group></group></group></group>;
};
/** marker on the globe surface (use inside Globe) */
export const Pin: React.FC<{ lat: number; lon: number; color?: string; f: number; size?: number; o?: number }> = ({ lat, lon, color = Y, f, size = 0.06, o = 1 }) => {
  const p = ll(lat, lon, 1.012); const pulse = (f % 40) / 40;
  return <>{o > 0.01 && <><Glow pos={p} size={size} color={color} opacity={o} /><Glow pos={p} size={size * (1.5 + pulse * 3)} color={color} opacity={o * 0.6 * (1 - pulse)} /></>}</>;
};
/** ring lying on the globe surface around lat/lon (angular radius in rad) */
export const SurfaceRing: React.FC<{ lat: number; lon: number; ang: number; color?: string; o?: number; fill?: boolean; band?: number; w?: number }> = ({ lat, lon, ang, color = RED, o = 1, fill, band = 0.93, w: w0 }) => {
  const n = new THREE.Vector3(...ll(lat, lon, 1)).normalize();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), n);
  if (o < 0.01 || ang <= 0) return null;
  const w = fill ? ang : w0 ?? Math.max(0.01, ang * (1 - band) * 3);
  return <group quaternion={q}><mesh><sphereGeometry args={[1.012, 96, 6, 0, Math.PI * 2, Math.max(0, ang - w), w]} /><meshBasicMaterial color={color} transparent opacity={o} side={THREE.DoubleSide} depthWrite={false} blending={THREE.AdditiveBlending} /></mesh></group>;
};

/* ---------------- asteroid + fire trail ---------------- */
const rockGeo = (seed: number, detail = 3) => { const g = new THREE.IcosahedronGeometry(1, detail); const p = g.attributes.position as THREE.BufferAttribute; const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const n = 1 + 0.22 * Math.sin(v.x * 3.1 + seed) * Math.cos(v.y * 2.7 - seed) + 0.1 * Math.sin(v.z * 7 + seed * 2); v.multiplyScalar(n); p.setXYZ(i, v.x, v.y, v.z); }
  g.computeVertexNormals(); return g; };
export const Rock: React.FC<{ pos: V3; s: number; rot?: number; seed?: number; hot?: number; color?: string }> = ({ pos, s, rot = 0, seed = 1, hot = 0, color = "#6b6560" }) => {
  const geo = useMemo(() => rockGeo(seed), [seed]);
  return <mesh geometry={geo} position={pos} scale={[s, s * 0.85, s * 0.95]} rotation={[rot * 0.7, rot, rot * 0.3]}><meshStandardMaterial color={color} roughness={0.95} flatShading emissive="#ff5a1f" emissiveIntensity={hot} /></mesh>;
};
/** fiery trail from pos going back along dir */
export const Trail: React.FC<{ pos: V3; dir: V3; len: number; size: number; f: number; o?: number }> = ({ pos, dir, len, size, f, o = 1 }) => {
  const d = new THREE.Vector3(...dir).normalize();
  return <>{Array.from({ length: 22 }).map((_, i) => { const k = i / 21; const p = new THREE.Vector3(...pos).addScaledVector(d, -k * len); const flick = 0.85 + 0.15 * Math.sin(f * 0.9 + i);
    const c = k < 0.15 ? "#fff3c4" : k < 0.5 ? "#ffb347" : "#ff5a1f";
    return <Glow key={i} pos={p.toArray() as V3} size={size * (1 - k * 0.6) * flick} color={c} opacity={o * (1 - k) * 0.9} />; })}</>;
};

/* ---------------- shockwave sphere/dome ---------------- */
export const Dome: React.FC<{ pos: V3; r: number; o: number; color?: string }> = ({ pos, r, o, color = "#ffb347" }) => o > 0.01 && r > 0 ? <>
  <mesh position={pos}><sphereGeometry args={[r, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshBasicMaterial color={color} transparent opacity={o * 0.09} side={THREE.DoubleSide} depthWrite={false} blending={THREE.AdditiveBlending} /></mesh>
  <mesh position={[pos[0], pos[1] + 0.01, pos[2]]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[r * 0.94, r, 96]} /><meshBasicMaterial color="#fff1c4" transparent opacity={o} side={THREE.DoubleSide} depthWrite={false} /></mesh></> : null;

/* ---------------- 3D city (instanced buildings) ---------------- */
export const City: React.FC<{ radius?: number; n?: number; seed?: number; lit?: number }> = ({ radius = 6, n = 900, seed = 3, lit = 1 }) => {
  const mesh = useMemo(() => { const g = new THREE.BoxGeometry(1, 1, 1); g.translate(0, 0.5, 0);
    const m = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.6, emissive: "#9fc4ff", emissiveIntensity: 0.05 * lit });
    const im = new THREE.InstancedMesh(g, m, n); const o = new THREE.Object3D(); const c = new THREE.Color();
    for (let i = 0; i < n; i++) { const a = random(`ca${seed}${i}`) * Math.PI * 2, rr = Math.sqrt(random(`cr${seed}${i}`)) * radius;
      const x = Math.round(Math.cos(a) * rr / 0.32) * 0.32, z = Math.round(Math.sin(a) * rr / 0.32) * 0.32; const centr = 1 - rr / radius;
      const h = 0.15 + Math.pow(random(`ch${seed}${i}`), 2.2) * (0.6 + 2.6 * centr * centr);
      o.position.set(x, 0, z); o.scale.set(0.22, h, 0.22); o.updateMatrix(); im.setMatrixAt(i, o.matrix);
      c.set(["#5b6b8c", "#46546f", "#6f7fa3", "#3c4860"][Math.floor(random(`cc${seed}${i}`) * 4)]); im.setColorAt(i, c); }
    return im; }, [radius, n, seed, lit]);
  return <primitive object={mesh} />;
};

/* ---------------- forest of trees that can be knocked flat radially ---------------- */
export const Forest: React.FC<{ radius?: number; n?: number; fall: number; front: number }> = ({ radius = 7, n = 1400, fall, front }) => {
  const data = useMemo(() => Array.from({ length: n }).map((_, i) => { const a = random(`ta${i}`) * Math.PI * 2, r = 0.25 + Math.sqrt(random(`tr${i}`)) * radius; return { a, r, s: 0.6 + random(`ts${i}`) * 0.6 }; }), [n, radius]);
  const mesh = useMemo(() => { const g = new THREE.ConeGeometry(0.13, 0.6, 6); g.translate(0, 0.3, 0); const m = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.9, flatShading: true });
    const im = new THREE.InstancedMesh(g, m, n); const c = new THREE.Color("#2f7a3e"); for (let i = 0; i < n; i++) im.setColorAt(i, c); return im; }, [n]);
  const cs = new THREE.Color("#2f7a3e"), cf = new THREE.Color("#9c6b3c");
  const o = new THREE.Object3D();
  data.forEach((d, i) => { const hit = front * radius > d.r ? Math.min(1, (front * radius - d.r) * 3) : 0; const ang = hit * fall * (Math.PI / 2 - 0.05);
    o.position.set(Math.cos(d.a) * d.r, 0, Math.sin(d.a) * d.r); o.rotation.set(0, 0, 0); o.scale.setScalar(d.s); o.updateMatrix();
    const rot = new THREE.Matrix4().makeRotationAxis(new THREE.Vector3(-Math.sin(d.a), 0, Math.cos(d.a)), -ang); o.matrix.multiply(rot); mesh.setMatrixAt(i, o.matrix); mesh.setColorAt(i, hit > 0.5 ? cf : cs); });
  mesh.instanceMatrix.needsUpdate = true; if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  return <primitive object={mesh} />;
};
export const Ground: React.FC<{ color?: string; size?: number }> = ({ color = "#1d3a24", size = 40 }) => <mesh rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[size, 64]} /><meshStandardMaterial color={color} roughness={1} /></mesh>;

/* ---------------- spacecraft ---------------- */
export const Craft: React.FC<{ pos: V3; s?: number; rotY?: number }> = ({ pos, s = 0.2, rotY = 0 }) => <group position={pos} scale={s} rotation={[0, rotY, 0]}>
  <mesh><boxGeometry args={[0.6, 0.6, 0.6]} /><meshStandardMaterial color="#d4d4d8" metalness={0.6} roughness={0.3} /></mesh>
  {[-1, 1].map((k) => <mesh key={k} position={[k * 1.2, 0, 0]}><boxGeometry args={[1.6, 0.02, 0.5]} /><meshStandardMaterial color="#1e3a8a" metalness={0.4} roughness={0.3} emissive="#1d4ed8" emissiveIntensity={0.3} /></mesh>)}
  <mesh position={[0, 0.45, 0]}><cylinderGeometry args={[0.05, 0.2, 0.3, 16]} /><meshStandardMaterial color="#e5e7eb" /></mesh></group>;
/** orbit ring in the XZ plane */
export const Orbit: React.FC<{ r: number; color?: string; o?: number; pos?: V3; w?: number }> = ({ r, color = "#ffffff", o = 0.4, pos = [0, 0, 0], w = 0.012 }) => <mesh position={pos} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[r - w, r + w, 160]} /><meshBasicMaterial color={color} transparent opacity={o} side={THREE.DoubleSide} depthWrite={false} /></mesh>;

/* ---------------- generic particle stream along a curve ---------------- */
export const Stream: React.FC<{ curve: THREE.Curve<THREE.Vector3>; n?: number; t: number; speed?: number; color?: string; size?: number; o?: number; spread?: number; head?: number }> = ({ curve, n = 260, t, speed = 0.25, color = BLUE, size = 0.03, o = 1, spread = 0.03, head = 1 }) => {
  const geo = useMemo(() => { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 3), 3)); return g; }, [n]);
  const arr = geo.attributes.position.array as Float32Array;
  for (let i = 0; i < n; i++) { const u = ((random(`su${i}`) + t * speed) % 1) * head; const p = curve.getPointAt(Math.min(0.999, u));
    arr[i * 3] = p.x + (random(`sx${i}`) - 0.5) * spread; arr[i * 3 + 1] = p.y + (random(`sy${i}`) - 0.5) * spread; arr[i * 3 + 2] = p.z + (random(`sz${i}`) - 0.5) * spread; }
  geo.attributes.position.needsUpdate = true;
  return o > 0.01 ? <points geometry={geo}><pointsMaterial size={size} color={color} transparent opacity={o} blending={THREE.AdditiveBlending} depthWrite={false} sizeAttenuation /></points> : null;
};
export const useF = () => useCurrentFrame();

/* ---------------- Sun ---------------- */
import { staticFile } from "remotion";
import { useLoader } from "@react-three/fiber";
export const Sun: React.FC<{ pos?: V3; r?: number; spin: number; flare?: number; f: number }> = ({ pos = [0, 0, 0], r = 1, spin, flare = 0, f }) => {
  const [tex] = useLoader(THREE.TextureLoader, [staticFile("sol/tex/sun.jpg")]);
  return <group position={pos}>
    <mesh rotation={[0, spin, 0]}><sphereGeometry args={[r, 64, 64]} /><meshBasicMaterial map={tex} color="#ffd9a0" toneMapped={false} /></mesh>
    <Glow pos={[0, 0, 0]} size={r * 3.2} color="#ffb347" opacity={0.75} /><Glow pos={[0, 0, 0]} size={r * 6} color="#ff7a2f" opacity={0.25} />
    {flare > 0.01 && Array.from({ length: 18 }).map((_, i) => { const a = (i / 17) * Math.PI; const h = r * (0.35 + 0.65 * flare);
      const x = Math.cos(a) * r * 0.32, y = r * 0.95 + Math.sin(a) * h; return <Glow key={i} pos={[x + r * 0.25, y, r * 0.2]} size={r * 0.32 * (0.8 + 0.2 * Math.sin(f * 0.5 + i))} color="#fff1c4" opacity={flare * 0.9} />; })}
  </group>;
};
/** aurora oval around the north pole, reaching down to latitude `lat` (use inside Globe) */
export const Aurora: React.FC<{ lat: number; o: number; f: number }> = ({ lat, o, f }) => <>
  {[["#4ade80", 0, 0.07], ["#22c55e", 0.09, 0.05], ["#fb7185", -0.06, 0.04]].map(([c, d, w], i) => <SurfaceRing key={i} lat={90} lon={0} w={w as number} ang={((90 - lat) * Math.PI) / 180 - (d as number)} color={c as string} o={o * (0.45 + 0.2 * Math.sin(f * 0.25 + i * 2))} />)}
</>;
/** magnetosphere field loops around a body */
export const Field: React.FC<{ pos?: V3; r?: number; o: number; squash?: number }> = ({ pos = [0, 0, 0], r = 1, o, squash = 0 }) => o > 0.01 ? <group position={pos}>
  {[1.6, 2.2, 2.9].map((k, i) => [0, Math.PI / 3, (2 * Math.PI) / 3].map((ry, j) => <mesh key={`${i}${j}`} rotation={[0, ry, 0]} scale={[k * r * (1 - squash * 0.35), k * r * 0.62, 1]}><torusGeometry args={[1, 0.006 / k, 8, 96]} /><meshBasicMaterial color="#7dd3fc" transparent opacity={o * 0.5} blending={THREE.AdditiveBlending} depthWrite={false} /></mesh>))}
</group> : null;
