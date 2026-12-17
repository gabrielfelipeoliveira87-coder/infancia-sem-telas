import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, Easing } from "remotion";
import { Character, Ball, Kind } from "./Character";
import { Quarto, Quintal } from "./Scenes";
import data from "./data.json";

const FPS = 30;
const W = 1080, H = 1920;
const amp = data.amp as number[];
const speakers = data.speakers as [number, number, string][];
const words = data.words as [number, number, string][];

const talk = (kind: Kind, f: number) => {
  const t = f / FPS;
  const on = speakers.some(([a, b, k]) => k === kind && t >= a && t <= b);
  return on ? amp[Math.min(f, amp.length - 1)] ?? 0 : 0;
};
const blink = (f: number, off: number) => (f + off) % 97 < 4;

// câmera: zoom em torno de um ponto do cenário, com leve aproximação ao longo do plano
const Cam: React.FC<{ len: number; fx: number; fy: number; z0: number; z1: number; shake?: number; children: React.ReactNode }> = ({ len, fx, fy, z0, z1, shake = 0, children }) => {
  const f = useCurrentFrame();
  const z = interpolate(f, [0, len], [z0, z1], { extrapolateRight: "clamp", easing: Easing.inOut(Easing.quad) });
  const sx = shake ? Math.sin(f * 2.1) * shake : 0, sy = shake ? Math.cos(f * 1.7) * shake : 0;
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      <g transform={`translate(${W / 2 + sx},${H / 2 + sy}) scale(${z}) translate(${-fx},${-fy})`}>{children}</g>
    </svg>
  );
};

// posição de personagem no cenário: cabeça em (x,y), escala s
const At: React.FC<{ x: number; y: number; s?: number; rot?: number; flip?: boolean; children: React.ReactNode }> = ({ x, y, s = 1, rot = 0, flip, children }) => (
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${flip ? -s : s},${s})`}>{children}</g>
);

type ShotP = { from: number; len: number };

const S1: React.FC<ShotP> = ({ from, len }) => {
  const f = useCurrentFrame(), g = f + from;
  return <Cam len={len} fx={540} fy={1010} z0={1.9} z1={2.1}><Quarto frame={g} doorOpen={1} />
    <At x={540} y={900}><Character kind="leo" emotion="angry" mouth={talk("leo", g)} lookX={0.9} arms="hips" blink={blink(g, 0)} frame={g} bob={Math.sin(g / 4) * 3} /></At></Cam>;
};
const S2: React.FC<ShotP> = ({ from, len }) => {
  const f = useCurrentFrame(), g = f + from;
  return <Cam len={len} fx={560} fy={980} z0={1.0} z1={1.06}><Quarto frame={g} doorOpen={1} />
    <At x={900} y={1228}><Character kind="davi" emotion="sad" arms="ball" lookX={-1} blink={blink(g, 30)} frame={g} /><Ball x={0} y={300} r={62} /></At>
    <At x={430} y={900}><Character kind="leo" emotion="angry" mouth={talk("leo", g)} lookX={1} arms="hips" blink={blink(g, 0)} frame={g} /></At></Cam>;
};
const S3: React.FC<ShotP> = ({ from, len }) => {
  const f = useCurrentFrame(), g = f + from;
  const tears = interpolate(f, [10, len], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return <Cam len={len} fx={880} fy={1300} z0={2.3} z1={2.55}><Quarto frame={g} doorOpen={1} />
    <At x={880} y={1228}><Character kind="davi" emotion="sad" arms="ball" mouth={talk("davi", g)} lookX={-1} tears={tears} blink={blink(g, 30)} frame={g} /><Ball x={0} y={300} r={62} /></At></Cam>;
};
const S4: React.FC<ShotP> = ({ from, len }) => {
  const f = useCurrentFrame(), g = f + from;
  const turn = interpolate(f, [0, 8], [1, -0.6], { extrapolateRight: "clamp" });
  const rot = interpolate(f, [0, 6, 12], [0, -6, 0], { extrapolateRight: "clamp" });
  return <Cam len={len} fx={480} fy={1050} z0={1.6} z1={1.7}><Quarto frame={g} doorOpen={1} />
    <At x={480} y={900} rot={rot}><Character kind="leo" emotion="angry" mouth={talk("leo", g)} lookX={turn} arms="hips" frame={g} /></At></Cam>;
};
const S5: React.FC<ShotP> = ({ from, len }) => {
  const f = useCurrentFrame(), g = f + from;
  const dx = interpolate(f, [10, 75], [820, 1080], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const door = interpolate(g, [285, 293], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return <Cam len={len} fx={520} fy={1100} z0={1.25} z1={1.35}><Quarto frame={g} doorOpen={door} />
    {dx < 1060 && <At x={dx} y={1300} s={0.8}><Character kind="davi" emotion="sad" arms="ball" lookX={-0.5} frame={g} bob={Math.abs(Math.sin(g / 4)) * -10} /><Ball x={0} y={300} r={62} /></At>}
    <At x={470} y={900}><Character kind="leo" emotion="fake" mouth={talk("leo", g)} arms="wave" blink={blink(g, 0)} frame={g} bob={Math.sin(g / 5) * 4} /></At></Cam>;
};
const S6: React.FC<ShotP> = ({ from, len }) => {
  const f = useCurrentFrame(), g = f + from;
  const ph = ((g / FPS - 10.5 + 0.75) % 0.75) / 0.75; // 0 no chute .. ~0.5 na parede
  const bx = 470 + Math.sin(ph * Math.PI) * 180, by = 1700 - Math.sin(ph * Math.PI) * 420;
  const gx = interpolate(f, [0, 20], [1250, 930], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  return <Cam len={len} fx={560} fy={980} z0={1.0} z1={1.05}><Quintal frame={g} />
    <At x={gx} y={910} s={0.95}><Character kind="gabi" emotion="warm" mouth={talk("gabi", g)} lookX={-1} blink={blink(g, 50)} frame={g} /></At>
    <At x={360} y={1228}><Character kind="davi" emotion="sad" lookX={0.6} blink={blink(g, 30)} frame={g} /></At>
    <Ball x={bx} y={by} r={58} rot={g * 15} /></Cam>;
};
const S7: React.FC<ShotP> = ({ from, len }) => {
  const f = useCurrentFrame(), g = f + from;
  return <Cam len={len} fx={380} fy={1290} z0={2.4} z1={2.6}><Quintal frame={g} />
    <At x={380} y={1228}><Character kind="davi" emotion="sad" mouth={talk("davi", g)} lookX={-0.3} tears={0.4} blink={blink(g, 30)} frame={g} /></At></Cam>;
};
const S8: React.FC<ShotP> = ({ from, len }) => {
  const f = useCurrentFrame(), g = f + from;
  const crouch = interpolate(f, [0, 25], [0, 150], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  return <Cam len={len} fx={640} fy={1080} z0={1.8} z1={1.95}><Quintal frame={g} />
    <At x={640} y={910 + crouch}><Character kind="gabi" emotion="warm" mouth={talk("gabi", g)} lookX={-0.8} blink={blink(g, 50)} frame={g} /></At></Cam>;
};
const S9: React.FC<ShotP> = ({ from, len }) => {
  const f = useCurrentFrame(), g = f + from;
  const hop = Math.abs(Math.sin(g / 6)) * -12;
  return <Cam len={len} fx={560} fy={1150} z0={1.35} z1={1.45}><Quintal frame={g} />
    <At x={330} y={1228 + hop}><Character kind="davi" emotion="happy" lookX={1} blink={blink(g, 30)} frame={g} /></At>
    <At x={700} y={910}><Character kind="gabi" emotion="happy" arms="ball" mouth={talk("gabi", g)} lookX={-1} blink={blink(g, 50)} frame={g} /><Ball x={0} y={330} r={62} rot={f * 2} /></At></Cam>;
};
const S10: React.FC<ShotP> = ({ from, len }) => {
  const f = useCurrentFrame(), g = f + from;
  const p = interpolate(f, [0, 27], [0, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.quad) });
  const dx = 620 - p * 220, dy = 1260 - Math.sin(p * Math.PI) * 160;
  const rot = -p * 70;
  const ballX = interpolate(f, [0, 27], [1150, dx - 200], { extrapolateRight: "clamp" });
  const ballY = interpolate(f, [0, 27], [1050, dy - 150], { extrapolateRight: "clamp" });
  const caught = f >= 27;
  return <Cam len={len} fx={560} fy={1200} z0={1.3} z1={1.45} shake={caught && f < 36 ? 10 : 0}><Quintal frame={g} />
    {!caught && [0, 1, 2].map((i) => <line key={i} x1={ballX + 70 + i * 40} y1={ballY - 30 + i * 30} x2={ballX + 220 + i * 40} y2={ballY - 30 + i * 30} stroke="#fff" strokeWidth={10} strokeLinecap="round" opacity={0.7} />)}
    <At x={dx} y={dy} rot={rot}><Character kind="davi" emotion={caught ? "happy" : "shock"} arms="up" lookX={1} frame={g} /></At>
    <Ball x={caught ? dx - 210 : ballX} y={caught ? dy - 170 : ballY} r={58} rot={g * 20} />
    {caught && [0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const a = i * Math.PI / 4, r = 90 + (f - 27) * 14; return <line key={i} x1={dx - 210 + Math.cos(a) * r} y1={dy - 170 + Math.sin(a) * r} x2={dx - 210 + Math.cos(a) * (r + 40)} y2={dy - 170 + Math.sin(a) * (r + 40)} stroke="#ffe066" strokeWidth={12} strokeLinecap="round" opacity={Math.max(0, 1 - (f - 27) / 20)} />; })}
  </Cam>;
};

const SHOTS: [number, number, React.FC<ShotP>][] = [
  [0, 1.8, S1], [1.8, 3.5, S2], [3.5, 6.1, S3], [6.1, 7.0, S4], [7.0, 10.4, S5],
  [10.4, 12.5, S6], [12.5, 14.5, S7], [14.5, 16.7, S8], [16.7, 18.8, S9], [18.8, 20.85, S10],
];

const Caption: React.FC = () => {
  const f = useCurrentFrame(), t = f / FPS;
  for (let i = 0; i < words.length; i++) {
    const [s, e, w] = words[i];
    const end = i + 1 < words.length ? Math.min(words[i + 1][0], e + 0.35) : e + 0.4;
    if (t >= s && t < end) {
      const k = interpolate(t - s, [0, 0.08], [0.8, 1], { extrapolateRight: "clamp" });
      return <div style={{ position: "absolute", top: 1180, width: "100%", textAlign: "center", fontFamily: "MontBlack", fontSize: 96, color: "#fff",
        WebkitTextStroke: "6px #000", paintOrder: "stroke fill", textShadow: "0 6px 14px rgba(0,0,0,.6)", transform: `scale(${k})` }}>{w}</div>;
    }
  }
  return null;
};

export const Video: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <style>{`@font-face{font-family:MontBlack;src:url(${staticFile("Montserrat-Black.otf")})} @font-face{font-family:Montserrat;font-weight:900;src:url(${staticFile("Montserrat-Black.otf")})}`}</style>
    {SHOTS.map(([a, b, C], i) => {
      const from = Math.round(a * FPS), len = Math.round(b * FPS) - from;
      return <Sequence key={i} from={from} durationInFrames={len}><C from={from} len={len} /></Sequence>;
    })}
    <Caption />
    <Audio src={staticFile("audio.wav")} />
  </AbsoluteFill>
);
