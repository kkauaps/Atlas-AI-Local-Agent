import React from "react";
import { registerRoot, Composition } from "remotion";
import { Main } from "./Main";
import { FPS, TOTAL } from "./time";
registerRoot(() => <>
  <Composition id="S2D" component={Main} durationInFrames={TOTAL} fps={FPS} width={1080} height={1920} defaultProps={{ mode: "2d" as const }} />
  <Composition id="S3D" component={Main} durationInFrames={TOTAL} fps={FPS} width={1080} height={1920} defaultProps={{ mode: "3d" as const }} />
</>);
