import React, { useEffect, useState } from "react";
import { AbsoluteFill, Sequence, Audio, staticFile, useCurrentFrame, interpolate, continueRender, delayRender } from "remotion";
import { theme } from "./theme";
import { TOTAL, sec, wordFrame, segStart } from "./time";
import { VOICE_END } from "./timing";
import { SceneFx } from "./components/Motion";
import { Grain, Vignette } from "./components/Layers";
import { Captions } from "./components/Captions";
import { Dust, LightLeaks } from "./fx";
import { Intro, Card, C1Fold, C1Macro, C1Stack, C1Sky, C1Moon, C1Record, C2Planet, C2Dive, C2Crystal, C2Lab, C2Bottle, C2Final, Outro } from "./Scenes";

const useFonts = () => {
  const [h] = useState(() => delayRender("fonts"));
  useEffect(() => {
    Promise.all([600, 800, 900].map((w) => new FontFace(theme.fonts.display, `url(${staticFile(`fonts/montserrat-latin-${w}-normal.woff2`)})`, { weight: String(w) }).load().then((ff) => document.fonts.add(ff)))).then(() => continueRender(h));
  }, [h]);
};
const Sfx: React.FC<{ at: number; src: string; vol?: number; dur?: number }> = ({ at, src, vol = 0.2, dur = 120 }) => (
  <Sequence from={Math.max(0, at)} durationInFrames={dur}><Audio src={staticFile(`s3d2d/sfx/${src}.mp3`)} volume={vol} /></Sequence>
);
const Progress: React.FC = () => { const f = useCurrentFrame(); return <div style={{ position: "absolute", top: 0, left: 0, height: 8, width: `${(f / TOTAL) * 100}%`, background: theme.colors.primary }} />; };
const Grade: React.FC = () => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <AbsoluteFill style={{ backgroundColor: "#312e81", mixBlendMode: "soft-light", opacity: 0.2 }} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.3), transparent 18%, transparent 74%, rgba(0,0,0,0.45))" }} />
  </AbsoluteFill>
);
const w = wordFrame;
const C1 = segStart(1), C2 = segStart(2);
export const CUTS = [0, C1 - 47, C1 - 2, w(1, "uma", 1) - 4, w(1, "com", 0) - 4, w(1, "com", 2) - 4, w(1, "quarenta", 1) - 8, w(1, "mas") - 4, C2 - 47, C2 - 2, w(2, "la") - 4, w(2, "ela") - 4, w(2, "isso") - 8, w(2, "em", 3) - 4, w(2, "diamante", 1) - 4, segStart(3) - 4, TOTAL];
const SCENES: React.FC<any>[] = [Intro, (p: any) => <Card {...p} n={1} label="3D" color={theme.colors.primary} />, C1Fold, C1Macro, C1Stack, C1Sky, C1Moon, C1Record,
  (p: any) => <Card {...p} n={2} label="ANIMAÇÃO 2D" color="#7dd3fc" />, C2Planet, C2Dive, C2Crystal, C2Lab, C2Bottle, C2Final, Outro];

export const Main: React.FC = () => {
  useFonts();
  const voEnd = sec(VOICE_END + theme.voOffset);
  const f = useCurrentFrame();
  const inCard = (f >= CUTS[1] && f < CUTS[2]) || (f >= CUTS[8] && f < CUTS[9]);
  return (
    <AbsoluteFill style={{ background: theme.colors.bg }}>
      {SCENES.map((S, i) => (
        <Sequence key={i} from={CUTS[i]} durationInFrames={CUTS[i + 1] - CUTS[i]}>
          <SceneFx first={i === 0} last={i === SCENES.length - 1}><S start={CUTS[i]} /></SceneFx>
        </Sequence>
      ))}
      <Dust n={30} />
      <LightLeaks cuts={CUTS.slice(1, -1)} />
      {!inCard && <Captions />}
      <Grade />
      <Progress />
      <Grain />
      <Vignette />
      <Sequence from={sec(theme.voOffset)}><Audio src={staticFile("s3d2d/voice.wav")} volume={1} /></Sequence>
      <Audio src={staticFile("s3d2d/music.wav")} volume={(fr) => interpolate(fr, [0, 15, voEnd, voEnd + 10, TOTAL - 20, TOTAL], [0, 0.09, 0.09, 0.3, 0.3, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      {CUTS.slice(1, -1).map((c, i) => <Sfx key={i} at={c - 6} src="whoosh" vol={0.1} />)}
      <Sfx at={CUTS[1]} src="boom" vol={0.16} /><Sfx at={CUTS[8]} src="boom" vol={0.16} />
      <Sfx at={w(1, "dobra") - 2} src="tap" vol={0.3} dur={40} />
      <Sfx at={w(1, "caderno") - 2} src="pop" vol={0.14} /><Sfx at={w(1, "mao") - 2} src="pop" vol={0.14} />
      <Sfx at={w(1, "fronteira") - 4} src="whoosh_space" vol={0.22} dur={90} />
      <Sfx at={w(1, "lua", 1) - 4} src="shimmer" vol={0.22} dur={90} />
      <Sfx at={w(1, "doze") - 3} src="pop" vol={0.18} />
      <Sfx at={w(2, "la") - 4} src="whoosh_space" vol={0.18} dur={90} />
      <Sfx at={w(2, "cristal") - 3} src="shimmer" vol={0.22} dur={90} />
      <Sfx at={w(2, "dispararam") - 2} src="hum" vol={0.24} dur={90} />
      <Sfx at={w(2, "minusculos") - 2} src="shimmer" vol={0.2} dur={90} />
      <Sfx at={w(2, "diamante", 1) - 4} src="shimmer" vol={0.24} dur={90} />
      <Sfx at={w(3, "comenta") - 3} src="pop" vol={0.18} />
    </AbsoluteFill>
  );
};
