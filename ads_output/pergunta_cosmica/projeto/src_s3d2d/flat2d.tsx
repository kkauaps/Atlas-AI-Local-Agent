import React from "react";
import { random } from "remotion";

/* ============ 2D vector kit (SVG) — rich gradients, glows, parallax ============ */
const W = 1080, Hh = 1920;
const R = (s: string) => random(s);
const Defs: React.FC = () => (
  <defs>
    <filter id="blur6"><feGaussianBlur stdDeviation="6" /></filter>
    <filter id="blur16"><feGaussianBlur stdDeviation="16" /></filter>
    <filter id="blur40"><feGaussianBlur stdDeviation="40" /></filter>
    <filter id="glow"><feGaussianBlur stdDeviation="8" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
    <radialGradient id="space" cx="50%" cy="40%" r="75%"><stop offset="0" stopColor="#141a46" /><stop offset="0.55" stopColor="#070a22" /><stop offset="1" stopColor="#02030a" /></radialGradient>
    <linearGradient id="dia" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffffff" /><stop offset="0.35" stopColor="#bfefff" /><stop offset="0.7" stopColor="#67c7f5" /><stop offset="1" stopColor="#2c6fd1" /></linearGradient>
    <linearGradient id="dia2" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e8fbff" /><stop offset="1" stopColor="#3b82f6" /></linearGradient>
  </defs>
);
const Svg: React.FC<{ children: React.ReactNode; bg?: string }> = ({ children, bg = "url(#space)" }) => (
  <svg width={W} height={Hh} viewBox={`0 0 ${W} ${Hh}`} style={{ position: "absolute", left: 0, top: 0 }}><Defs /><rect width={W} height={Hh} fill={bg} />{children}</svg>
);

export const Stars2D: React.FC<{ t: number; n?: number }> = ({ t, n = 170 }) => <g>{Array.from({ length: n }).map((_, i) => {
  const x = R(`sx${i}`) * W, y = R(`sy${i}`) * Hh, r = 0.8 + R(`sr${i}`) * 2.2, tw = 0.45 + 0.55 * Math.abs(Math.sin(t * (0.8 + R(`st${i}`) * 2) + i));
  return <g key={i}><circle cx={x} cy={y} r={r} fill="#fff" opacity={tw} />{r > 2.4 && <circle cx={x} cy={y} r={r * 4} fill="#bcd4ff" opacity={tw * 0.18} />}</g>; })}</g>;

/* ---------- a brilliant-cut diamond ---------- */
export const Diamond: React.FC<{ x: number; y: number; s: number; rot?: number; spark?: number; o?: number; blur?: boolean }> = ({ x, y, s, rot = 0, spark = 0, o = 1, blur }) => (
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`} opacity={o} filter={blur ? "url(#blur6)" : undefined}>
    <ellipse cx="0" cy="10" rx="70" ry="60" fill="#7dd3fc" opacity="0.18" filter="url(#blur16)" />
    <polygon points="-50,0 -30,-26 30,-26 50,0" fill="url(#dia2)" />
    <polygon points="-50,0 50,0 0,62" fill="url(#dia)" />
    <polygon points="-30,-26 -12,0 -50,0" fill="#ffffff" opacity="0.55" /><polygon points="30,-26 12,0 50,0" fill="#1e40af" opacity="0.35" />
    <polygon points="-12,0 12,0 0,62" fill="#ffffff" opacity="0.35" /><polygon points="12,0 50,0 0,62" fill="#1e3a8a" opacity="0.25" />
    <polyline points="-30,-26 -12,0 0,-26 12,0 30,-26" fill="none" stroke="#ffffff" strokeOpacity="0.7" strokeWidth="1.6" />
    <polyline points="-50,0 50,0" stroke="#ffffff" strokeOpacity="0.8" strokeWidth="1.6" />
    {spark > 0 && <g transform={`translate(-18,-14) scale(${spark})`} filter="url(#glow)"><path d="M0,-26 L4,-4 L26,0 L4,4 L0,26 L-4,4 L-26,0 L-4,-4 Z" fill="#fff" /></g>}
  </g>
);

/* ---------- Neptune ---------- */
export const Neptune2D: React.FC<{ t: number; zoom?: number; noStars?: boolean }> = ({ t, zoom = 1, noStars }) => <Svg>{!noStars && <Stars2D t={t} />}<NeptuneBody t={t} zoom={zoom} /></Svg>;
export const NeptuneBody: React.FC<{ t: number; zoom?: number; cy?: number }> = ({ t, zoom = 1, cy: cy0 = 1020 }) => {
  const cx = 540, cy = cy0, r = 400 * zoom;
  const bands = [[-0.85, 0.12, "#5aa2ff"], [-0.6, 0.1, "#2f6fe0"], [-0.38, 0.14, "#6db3ff"], [-0.12, 0.09, "#2a5fd0"], [0.08, 0.16, "#4e93f5"], [0.32, 0.1, "#2350b8"], [0.52, 0.13, "#5b9cf2"], [0.76, 0.12, "#1f47a6"]] as [number, number, string][];
  return <g>
    <circle cx={cx} cy={cy} r={r * 1.18} fill="#3b82f6" opacity="0.22" filter="url(#blur40)" />
    <defs><clipPath id="nep"><circle cx={cx} cy={cy} r={r} /></clipPath>
      <radialGradient id="nepB" cx="38%" cy="32%" r="80%"><stop offset="0" stopColor="#7cc0ff" /><stop offset="0.45" stopColor="#2f6fe0" /><stop offset="1" stopColor="#0b1d5c" /></radialGradient>
      <radialGradient id="nepS" cx="30%" cy="28%" r="95%"><stop offset="0.45" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity="0.85" /></radialGradient></defs>
    <g clipPath="url(#nep)">
      <circle cx={cx} cy={cy} r={r} fill="url(#nepB)" />
      {bands.map(([yy, hh, c], i) => { const off = ((t * (18 + i * 5) * (i % 2 ? 1 : -1)) % 400);
        return <g key={i} opacity={0.55}>{[-1, 0, 1].map((k) => <path key={k} d={`M ${cx - r * 1.6 + off + k * 800} ${cy + yy * r} q 100 ${-hh * r * 0.6} 200 0 t 200 0 t 200 0 t 200 0 t 200 0 v ${hh * r} q -100 ${hh * r * 0.5} -200 0 t -200 0 t -200 0 t -200 0 t -200 0 z`} fill={c as string} filter="url(#blur6)" />)}</g>; })}
      {Array.from({ length: 7 }).map((_, i) => { const yy = cy + (R(`cl${i}`) - 0.5) * r * 1.6; const x0 = ((t * (40 + i * 9) + R(`cx${i}`) * 900) % (2 * r + 400)) + cx - r - 200;
        return <ellipse key={i} cx={x0} cy={yy} rx={60 + R(`cw${i}`) * 90} ry={7 + R(`ch${i}`) * 6} fill="#eaf6ff" opacity={0.75} filter="url(#blur6)" />; })}
      <g transform={`translate(${cx - r * 0.25 + Math.sin(t * 0.3) * 30},${cy + r * 0.18})`}><ellipse rx={r * 0.17} ry={r * 0.08} fill="#0c1f63" /><ellipse rx={r * 0.17} ry={r * 0.08} fill="none" stroke="#bfe4ff" strokeWidth="4" opacity="0.6" filter="url(#blur6)" /></g>
      <circle cx={cx} cy={cy} r={r} fill="url(#nepS)" />
    </g>
    <circle cx={cx} cy={cy} r={r + 4} fill="none" stroke="#9fd2ff" strokeWidth="10" opacity="0.55" filter="url(#blur6)" />
  </g>;
};

/* ---------- Neptune cut open: atmosphere / mantle / core, diamonds forming and sinking ---------- */
export const Cutaway2D: React.FC<{ t: number; open: number; form: number; fall: number }> = ({ t, open, form, fall }) => {
  const cx = 540, cy = 930, r = 360; const a0 = -Math.PI / 2, a1 = a0 + open * Math.PI * 0.62;
  const P = (a: number, rr: number) => `${cx + Math.cos(a) * rr} ${cy + Math.sin(a) * rr}`;
  const wedge = (rr: number) => `M ${cx} ${cy} L ${P(a0, rr)} A ${rr} ${rr} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${P(a1, rr)} Z`;
  const am = (a0 + a1) / 2;
  const lbl = (rr: number, txt: string, c: string, k: number) => { const a = a1 + 0.12; const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr;
    return open > 0.9 && <g opacity={Math.min(1, (open - 0.9) * 10)}><line x1={x} y1={y} x2={x + 150} y2={y + 10 * k} stroke="#fff" strokeWidth="3" /><text x={x + 160} y={y + 10 * k + 12} fontFamily="Montserrat" fontWeight="900" fontSize="36" fill={c}>{txt}</text></g>; };
  return <Svg>
    <Stars2D t={t} n={120} />
    <NeptuneBody t={t} zoom={r / 400} cy={cy} />
    {open > 0.01 && <g>
      <path d={wedge(r)} fill="#030614" />
      <path d={wedge(r - 4)} fill="#4b8ff0" />
      <path d={wedge(310)} fill="#1fb6c9" /><path d={wedge(310)} fill="url(#nepS)" opacity="0.25" />
      <path d={wedge(145)} fill="#8a5a3c" /><path d={wedge(100)} fill="#b9773f" />
      <path d={`M ${cx} ${cy} L ${P(a0, r)}`} stroke="#ffffff" strokeWidth="4" opacity="0.6" /><path d={`M ${cx} ${cy} L ${P(a1, r)}`} stroke="#ffffff" strokeWidth="4" opacity="0.6" />
      {Array.from({ length: 16 }).map((_, i) => { if (form < (i % 8) / 8) return null;
        const a = a0 + 0.12 + R(`ca${i}`) * (a1 - a0 - 0.24); const ph = ((fall * 1.6 + R(`cp${i}`)) % 1);
        const rr = fall > 0 ? 285 - ph * 135 : 255 + R(`cr${i}`) * 40;
        return <Diamond key={i} x={cx + Math.cos(a) * rr} y={cy + Math.sin(a) * rr} s={0.32} rot={a * 57 + 90} spark={Math.max(0, Math.sin(t * 5 + i))} />; })}
      {open > 0.9 && <g opacity={Math.min(1, (open - 0.9) * 10)} transform="translate(300,1320)">{[["#4b8ff0", "ATMOSFERA"], ["#1fb6c9", "GELO QUENTE (MANTO)"], ["#b9773f", "NÚCLEO DE ROCHA"]].map(([c, n], i) => <g key={i} transform={`translate(0,${i * 50})`}><rect width="34" height="34" rx="8" fill={c} /><text x="50" y="28" fontFamily="Montserrat" fontWeight="900" fontSize="32" fill="#fff">{n}</text></g>)}</g>}
    </g>}
  </Svg>;
};

/* ---------- dive through the clouds ---------- */
export const Dive2D: React.FC<{ t: number; p: number }> = ({ t, p }) => {
  const top = `rgb(${Math.round(95 - 85 * p)},${Math.round(170 - 150 * p)},${Math.round(232 - 180 * p)})`;
  return <Svg bg="#030614">
    <defs><linearGradient id="dv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={top} /><stop offset="1" stopColor="#020617" /></linearGradient></defs>
    <rect width={W} height={Hh} fill="url(#dv)" />
    {Array.from({ length: 9 }).map((_, i) => { const depth = 0.4 + i * 0.12, sp = 260 * depth; const y = ((R(`dy${i}`) * Hh - t * sp) % (Hh + 500) + Hh + 500) % (Hh + 500) - 250;
      const c = i % 3 === 0 ? "#9fd2ff" : i % 3 === 1 ? "#3f7fe0" : "#1d3f9c";
      return <path key={i} d={`M -100 ${y} q 135 -60 270 0 t 270 0 t 270 0 t 270 0 t 270 0 V ${y + 260 * depth} H -100 Z`} fill={c} opacity={0.35 + 0.25 * (1 - p)} filter={i < 3 ? "url(#blur16)" : "url(#blur6)"} />; })}
    {Math.sin(t * 2.3) > 0.94 && <rect width={W} height={Hh} fill="#e0f2ff" opacity={0.35} />}
    <g transform="translate(540,1000)">{Array.from({ length: 8 }).map((_, i) => { const a = (i / 8) * Math.PI * 2, d = 420 - 140 * p - Math.sin(t * 4) * 12;
      return <g key={i} transform={`rotate(${(a * 180) / Math.PI}) translate(${d},0)`} opacity={0.35 + 0.6 * p}><path d="M 60 -22 L 0 0 L 60 22 Z" fill="#fff" /><rect x="58" y="-8" width="80" height="16" rx="8" fill="#fff" /></g>; })}
      <circle r={70 + 30 * p} fill="#7dd3fc" opacity={0.25 + 0.3 * p} filter="url(#blur16)" /></g>
  </Svg>;
};

/* ---------- carbon squeezed into crystal ---------- */
export const Crystal2D: React.FC<{ t: number; p: number; o: number }> = ({ t, p, o }) => {
  const atoms = Array.from({ length: 7 }).map((_, i) => i === 0 ? [0, 0] : [Math.cos((i / 6) * Math.PI * 2), Math.sin((i / 6) * Math.PI * 2)]);
  const spread = 260 - 150 * p; const d = Math.max(0, (p - 0.75) / 0.25);
  return <g opacity={o}><Svg>
    <Stars2D t={t} n={90} />
    <circle cx="540" cy="1000" r={300 + 120 * d} fill="#38bdf8" opacity={0.12 + 0.25 * d} filter="url(#blur40)" />
    <g transform="translate(540,1000)" opacity={1 - d}>
      {atoms.map(([x, y], i) => atoms.map(([x2, y2], j) => j > i && Math.hypot(x - x2, y - y2) < 1.1 ? <line key={`${i}-${j}`} x1={x * spread} y1={y * spread} x2={x2 * spread} y2={y2 * spread} stroke="#7dd3fc" strokeWidth="6" opacity={p} /> : null))}
      {atoms.map(([x, y], i) => <g key={i} transform={`translate(${x * spread + Math.sin(t * 5 + i) * 10 * (1 - p)},${y * spread + Math.cos(t * 4 + i) * 10 * (1 - p)})`}>
        <circle r="56" fill="#2b2f3a" /><circle r="56" fill="none" stroke="#94a3b8" strokeWidth="4" /><circle cx="-16" cy="-18" r="14" fill="#fff" opacity="0.18" />
        <text y="18" textAnchor="middle" fontFamily="Montserrat" fontWeight="900" fontSize="52" fill="#e2e8f0">C</text></g>)}
      {[0, 90, 180, 270].map((a) => <g key={a} transform={`rotate(${a}) translate(${520 - 120 * p},0)`}><path d="M 0 -40 L -70 0 L 0 40 Z" fill="#fbbf24" /><rect x="-2" y="-16" width="110" height="32" rx="10" fill="#fbbf24" /></g>)}
    </g>
    {d > 0 && <Diamond x={540} y={980} s={4.2 * (0.6 + 0.4 * d)} rot={Math.sin(t) * 6} spark={Math.abs(Math.sin(t * 3))} o={d} />}
  </Svg></g>;
};

/* ---------- diamond rain (3 parallax layers) ---------- */
export const DiamondRain: React.FC<{ t: number; o: number; dense?: boolean }> = ({ t, o, dense }) => {
  const N = dense ? 70 : 46;
  return <div style={{ position: "absolute", inset: 0, opacity: o }}><Svg bg="#040b26">
    <defs><linearGradient id="deep" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0b2a6b" /><stop offset="1" stopColor="#020617" /></linearGradient></defs>
    <rect width={W} height={Hh} fill="url(#deep)" />
    {[0, 1, 2, 3].map((i) => <rect key={i} x={200 + i * 220} y={-200} width={70} height={2400} fill="#7dd3fc" opacity={0.06 + 0.03 * Math.sin(t + i)} transform={`rotate(14 ${200 + i * 220} 0)`} filter="url(#blur16)" />)}
    {Array.from({ length: N }).map((_, i) => { const L = i % 3; const s = [0.35, 0.6, 1.0][L], sp = [120, 220, 360][L];
      const x = R(`rx${i}`) * W + Math.sin(t * 0.8 + i) * 20 * s; const y = ((R(`ry${i}`) * (Hh + 300) + t * sp) % (Hh + 300)) - 150;
      return <Diamond key={i} x={x} y={y} s={s} rot={Math.sin(t * 1.5 + i) * 25} spark={Math.max(0, Math.sin(t * 4 + i * 1.7)) * (L === 2 ? 1 : 0.6)} blur={L === 0} o={L === 0 ? 0.6 : 1} />; })}
  </Svg></div>;
};

/* ---------- laser lab ---------- */
export const Lab2D: React.FC<{ t: number; fire: number; form: number }> = ({ t, fire, form }) => {
  const pulse = fire > 0 ? 0.6 + 0.4 * Math.abs(Math.sin(t * 22)) : 0;
  return <Svg bg="#070b1a">
    {Array.from({ length: 12 }).map((_, i) => <line key={`v${i}`} x1={i * 100} y1="0" x2={i * 100} y2={Hh} stroke="#1e293b" strokeWidth="2" />)}
    {Array.from({ length: 20 }).map((_, i) => <line key={`h${i}`} x1="0" y1={i * 100} x2={W} y2={i * 100} stroke="#1e293b" strokeWidth="2" />)}
    <rect x="0" y="1330" width={W} height="590" fill="#0d1328" /><rect x="0" y="1330" width={W} height="10" fill="#334155" />
    <g transform="translate(80,880)"><rect width="420" height="260" rx="40" fill="#1f2a44" /><rect x="10" y="10" width="400" height="80" rx="30" fill="#2b3a5e" />
      <rect x="400" y="95" width="110" height="70" rx="18" fill="#94a3b8" /><circle cx="510" cy="130" r="26" fill={fire > 0 ? "#ff5a6e" : "#64748b"} filter={fire > 0 ? "url(#glow)" : undefined} />
      {[0, 1, 2].map((i) => <circle key={i} cx={50 + i * 40} cy={200} r="12" fill={Math.sin(t * 6 + i) > 0 ? "#22d3ee" : "#0e7490"} />)}
      <rect x="230" y="185" width="150" height="30" rx="8" fill="#0f172a" /><rect x="236" y="191" width={138 * (0.3 + 0.7 * fire)} height="18" rx="6" fill="#f43f5e" /></g>
    {fire > 0 && <g><rect x="616" y="996" width="260" height={28} fill="#ff3d5a" opacity={pulse} filter="url(#blur6)" /><rect x="616" y="1005" width="260" height="10" fill="#fff" opacity={pulse} />
      <circle cx="880" cy="1010" r={80 + 40 * pulse} fill="#ffd1d8" opacity={0.5 * pulse} filter="url(#blur16)" /></g>}
    <g transform="translate(880,1010)"><rect x="-70" y="-60" width="140" height="120" rx="18" fill="#cbd5e1" opacity="0.35" stroke="#e2e8f0" strokeWidth="4" />
      {Array.from({ length: 9 }).map((_, i) => form > i / 9 && <Diamond key={i} x={(R(`lx${i}`) - 0.5) * 100} y={(R(`ly${i}`) - 0.5) * 80} s={0.22} spark={Math.abs(Math.sin(t * 6 + i))} />)}</g>
    <text x="290" y="840" textAnchor="middle" fontFamily="Montserrat" fontWeight="900" fontSize="44" fill="#fda4af">LASER</text>
    <text x="880" y="900" textAnchor="middle" fontFamily="Montserrat" fontWeight="900" fontSize="44" fill="#e2e8f0">PLÁSTICO</text>
    <rect x="860" y="1070" width="40" height="260" fill="#334155" /><rect x="790" y="1320" width="180" height="20" rx="8" fill="#475569" />
    {fire > 0 && fire < 1 && <rect width={W} height={Hh} fill="#fff" opacity={(1 - fire) * 0.6} />}
  </Svg>;
};

/* ---------- PET bottle with diamonds ---------- */
export const Bottle2D: React.FC<{ t: number; form: number }> = ({ t, form }) => (
  <Svg>
    <Stars2D t={t} n={80} />
    {Array.from({ length: 10 }).map((_, i) => <circle key={i} cx={R(`bk${i}`) * W} cy={R(`bl${i}`) * Hh} r={40 + R(`bm${i}`) * 80} fill="#3b82f6" opacity="0.12" filter="url(#blur16)" />)}
    <g transform={`translate(540,1020) rotate(${Math.sin(t * 0.8) * 3})`}>
      <ellipse cx="0" cy="40" rx="260" ry="420" fill="#38bdf8" opacity={0.1 + 0.25 * form} filter="url(#blur40)" />
      <path d="M -40 -520 h 80 v 50 c 0 40 140 80 140 180 v 560 c 0 60 -40 90 -100 90 h -160 c -60 0 -100 -30 -100 -90 v -560 c 0 -100 140 -140 140 -180 z" fill="#bfe6ff" opacity="0.22" stroke="#e0f4ff" strokeWidth="6" />
      <rect x="-52" y="-580" width="104" height="66" rx="14" fill="#3b82f6" />
      <path d="M -120 -260 v 640" stroke="#fff" strokeWidth="18" strokeLinecap="round" opacity="0.25" />
      {Array.from({ length: 34 }).map((_, i) => form > i / 34 && <Diamond key={i} x={(R(`px${i}`) - 0.5) * 280} y={60 + R(`py${i}`) * 440 - 260 + Math.sin(t * 2 + i) * 6} s={0.18 + R(`ps${i}`) * 0.16} rot={R(`pr${i}`) * 40 - 20} spark={Math.max(0, Math.sin(t * 5 + i))} />)}
    </g>
  </Svg>
);
