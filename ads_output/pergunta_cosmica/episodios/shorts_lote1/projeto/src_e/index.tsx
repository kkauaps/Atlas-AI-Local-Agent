import React from "react";
import { registerRoot, Composition } from "remotion";
import { Short, durationOf, FPS } from "./core";
import * as asteroide from "./s_asteroide";
import * as carrington from "./s_carrington";
import * as amazonia from "./s_amazonia";
import * as terremotos from "./s_terremotos";
import * as noronha from "./s_noronha";
import * as lua from "./s_lua";
import * as diamante from "./s_diamante";
import * as universo from "./s_universo";

const LIST: Record<string, { scenes: any; sfx: any }> = { asteroide, carrington, amazonia, terremotos, noronha, lua, diamante, universo };
const comps = Object.fromEntries(Object.entries(LIST).map(([k, m]) => [k, (p: any) => <Short k={k} scenes={m.scenes} sfx={m.sfx} stem={p?.stem} />]));
const Root: React.FC = () => <>{Object.keys(LIST).map((k) => <Composition key={k} id={k} component={comps[k]} durationInFrames={durationOf(k)} fps={FPS} width={1080} height={1920} />)}</>;
registerRoot(Root);
