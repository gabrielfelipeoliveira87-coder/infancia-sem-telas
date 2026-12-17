import React from "react";

export type Kind = "gabi" | "leo" | "davi";
export type Emotion = "neutral" | "angry" | "sad" | "happy" | "fake" | "warm" | "shock";
export type Arms = "down" | "ball" | "wave" | "reach" | "phone" | "up" | "hips";

type Look = {
  skin: string; skinShade: string; hair: string; shirt: string; shirtShade: string;
  pants: string; shoes: string; R: number; torsoH: number; torsoW: number; legH: number;
  iris: string; eyeScale: number;
};

const LOOKS: Record<Kind, Look> = {
  // Gabi: inspirado na foto — pele morena quente, cachos pretos volumosos com degradê, cavanhaque, corrente prata, camiseta verde-escura
  gabi: { skin: "#b97f57", skinShade: "#9a6542", hair: "#15110f", shirt: "#1f4a37", shirtShade: "#163628",
    pants: "#2d3b52", shoes: "#f2f2f2", R: 105, torsoH: 330, torsoW: 250, legH: 300, iris: "#3b2414", eyeScale: 0.95 },
  leo: { skin: "#f0c39f", skinShade: "#d9a27c", hair: "#2a1b12", shirt: "#6a48d6", shirtShade: "#5134ad",
    pants: "#22252e", shoes: "#e94b4b", R: 100, torsoH: 300, torsoW: 230, legH: 270, iris: "#5a3b22", eyeScale: 0.95 },
  davi: { skin: "#dda07a", skinShade: "#c4825d", hair: "#4a2d1a", shirt: "#f6d21f", shirtShade: "#d9b40c",
    pants: "#1f5fbf", shoes: "#ffffff", R: 98, torsoH: 175, torsoW: 160, legH: 150, iris: "#4b2c16", eyeScale: 1.25 },
};

export const Character: React.FC<{
  kind: Kind; emotion?: Emotion; mouth?: number; blink?: boolean; arms?: Arms;
  tears?: number; lookX?: number; bob?: number; showBody?: boolean; frame?: number;
}> = ({ kind, emotion = "neutral", mouth = 0, blink = false, arms = "down", tears = 0, lookX = 0, bob = 0, showBody = true, frame = 0 }) => {
  const L = LOOKS[kind];
  const R = L.R;
  const id = kind;
  const neckY = R * 0.95;
  const shoulderY = neckY + R * 0.35;
  const tw = L.torsoW, th = L.torsoH;
  const hipY = shoulderY + th;

  // ---------- braços ----------
  const armW = R * 0.36;
  const arm = (side: 1 | -1) => {
    const sx = side * (tw / 2 - armW * 0.35), sy = shoulderY + armW * 0.45;
    let ex = sx + side * 25, ey = sy + th * 0.5, hx = sx + side * 30, hy = sy + th * 0.95;
    if (arms === "ball") { ex = sx + side * 35; ey = sy + th * 0.45; hx = side * 70; hy = sy + th * 0.62; }
    if (arms === "wave" && side === 1) { ex = sx + 90; ey = sy - 10; hx = sx + 120 + Math.sin(frame / 3) * 25; hy = sy - th * 0.45; }
    if (arms === "phone" && side === 1) { ex = sx + 40; ey = sy + th * 0.4; hx = sx - 10; hy = sy + th * 0.15; }
    if (arms === "reach") { ex = sx + side * 80; ey = sy + th * 0.3; hx = sx + side * 150; hy = sy + th * 0.42; }
    if (arms === "up") { ex = sx + side * 70; ey = sy - th * 0.25; hx = sx + side * 110; hy = sy - th * 0.6; }
    if (arms === "hips") { ex = sx + side * 85; ey = sy + th * 0.35; hx = sx + side * 30; hy = sy + th * 0.7; }
    const sleeveX = sx + (ex - sx) * 0.45, sleeveY = sy + (ey - sy) * 0.45;
    return (
      <g key={side}>
        <path d={`M${sx},${sy} L${ex},${ey} L${hx},${hy}`} stroke={L.skin} strokeWidth={armW * 0.82} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <path d={`M${sx},${sy} L${sleeveX},${sleeveY}`} stroke={L.shirt} strokeWidth={armW * 1.05} strokeLinecap="round" fill="none" />
        {kind === "leo" && <path d={`M${sx},${sy} L${ex},${ey} L${ex + (hx - ex) * 0.75},${ey + (hy - ey) * 0.75}`} stroke={L.shirt} strokeWidth={armW} strokeLinecap="round" strokeLinejoin="round" fill="none" />}
        <circle cx={hx} cy={hy} r={armW * 0.55} fill={L.skin} stroke={L.skinShade} strokeWidth={3} />
      </g>
    );
  };

  // ---------- olhos e sobrancelhas ----------
  const browTilt = { neutral: 0, angry: 16, sad: -18, happy: -4, fake: -8, warm: -6, shock: -14 }[emotion];
  const browLift = { neutral: 0, angry: 6, sad: -4, happy: -8, fake: -14, warm: -4, shock: -22 }[emotion];
  const eyeOpen = blink ? 0.08 : emotion === "shock" ? 1.2 : emotion === "happy" || emotion === "fake" ? 0.75 : emotion === "angry" ? 0.8 : 1;
  const eye = (side: 1 | -1) => {
    const cx = side * R * 0.36, cy = R * 0.02;
    const rx = R * 0.19 * L.eyeScale, ry = R * 0.23 * L.eyeScale * eyeOpen;
    const browW = kind === "gabi" ? 14 : kind === "leo" ? 10 : 8;
    const bx1 = cx - R * 0.22, bx2 = cx + R * 0.22;
    const inner = side === 1 ? bx1 : bx2, outer = side === 1 ? bx2 : bx1;
    const by = cy - R * 0.33 * L.eyeScale + browLift;
    return (
      <g key={side}>
        <ellipse cx={cx} cy={cy} rx={rx} ry={Math.max(ry, 2)} fill="#fff" stroke="#3a2418" strokeWidth={3} />
        {!blink && (
          <g>
            <circle cx={cx + lookX * rx * 0.4} cy={cy + 2} r={Math.min(R * 0.13 * L.eyeScale, ry)} fill={L.iris} />
            <circle cx={cx + lookX * rx * 0.4} cy={cy + 2} r={Math.min(R * 0.065 * L.eyeScale, ry * 0.6)} fill="#100806" />
            <circle cx={cx + lookX * rx * 0.4 + R * 0.05} cy={cy - R * 0.04} r={R * 0.035 * L.eyeScale} fill="#fff" />
          </g>
        )}
        {/* pálpebra superior relaxada (olhar do Gabi levemente caído) */}
        {kind === "gabi" && !blink && <path d={`M${cx - rx - 2},${cy - ry * 0.15} Q${cx},${cy - ry * 1.25} ${cx + rx + 2},${cy - ry * 0.15} L${cx + rx + 4},${cy - ry - 8} L${cx - rx - 4},${cy - ry - 8}Z`} fill={L.skin} />}
        {kind === "gabi" && !blink && <path d={`M${cx - rx},${cy - ry * 0.15} Q${cx},${cy - ry * 0.95} ${cx + rx},${cy - ry * 0.15}`} stroke="#2a1a12" strokeWidth={4} fill="none" />}
        <path d={`M${outer},${by} Q${cx},${by - 10} ${inner},${by + browTilt}`} stroke={kind === "davi" ? L.hair : "#120c09"} strokeWidth={browW} strokeLinecap="round" fill="none" />
        {tears > 0 && <path d={`M${cx - rx * 0.6},${cy + ry} q-8,${30 + tears * 60} 0,${40 + tears * 70} q8,-10 0,-${40 + tears * 70}`} fill="#8fd3ff" opacity={0.85} />}
      </g>
    );
  };

  // ---------- boca ----------
  const my = R * 0.52;
  const mw = R * (kind === "davi" ? 0.26 : 0.3);
  let mouthEl: React.ReactNode;
  if (mouth > 0.05) {
    const h = R * (0.06 + mouth * 0.26);
    const w = mw * (emotion === "shock" ? 0.8 : 1.05);
    mouthEl = (
      <g>
        <ellipse cx={0} cy={my + h * 0.3} rx={w} ry={h} fill="#5a1414" stroke="#3a0d0d" strokeWidth={3} />
        <ellipse cx={0} cy={my + h * 0.95} rx={w * 0.6} ry={h * 0.35} fill="#e0676b" />
        <rect x={-w * 0.7} y={my + h * 0.3 - h + 2} width={w * 1.4} height={h * 0.28} rx={4} fill="#fff" />
      </g>
    );
  } else if (emotion === "sad") {
    mouthEl = <path d={`M${-mw * 0.8},${my + 12} Q0,${my - 10} ${mw * 0.8},${my + 12}`} stroke="#5a1f15" strokeWidth={6} fill="none" strokeLinecap="round" />;
  } else if (emotion === "happy" || emotion === "fake") {
    mouthEl = <path d={`M${-mw},${my - 6} Q0,${my + 40} ${mw},${my - 6} Z`} fill="#5a1414" stroke="#3a0d0d" strokeWidth={3} />;
  } else if (emotion === "warm") {
    mouthEl = <path d={`M${-mw * 0.9},${my} Q${mw * 0.1},${my + 22} ${mw},${my - 10}`} stroke="#5a1f15" strokeWidth={6} fill="none" strokeLinecap="round" />;
  } else if (emotion === "angry") {
    mouthEl = <path d={`M${-mw * 0.8},${my + 6} L${mw * 0.8},${my + 2}`} stroke="#5a1f15" strokeWidth={7} strokeLinecap="round" />;
  } else {
    mouthEl = <path d={`M${-mw * 0.7},${my} Q0,${my + 12} ${mw * 0.7},${my}`} stroke="#5a1f15" strokeWidth={6} fill="none" strokeLinecap="round" />;
  }

  // ---------- cabelo ----------
  const curls = (color: string, n: number, r: number, spread: number, yTop: number, fringe: boolean) => {
    const out: React.ReactNode[] = [];
    for (let i = 0; i < n; i++) {
      const a = Math.PI + (i / (n - 1)) * Math.PI;
      const x = Math.cos(a) * R * spread, y = Math.sin(a) * R * 0.95 + yTop;
      out.push(<circle key={"c" + i} cx={x} cy={y} r={r * (0.9 + ((i * 37) % 5) / 12)} fill={color} />);
    }
    for (let i = 0; i < n - 2; i++) {
      const a = Math.PI + ((i + 1) / n) * Math.PI;
      out.push(<circle key={"d" + i} cx={Math.cos(a) * R * spread * 0.6} cy={Math.sin(a) * R * 0.75 + yTop - r * 0.5} r={r * 1.05} fill={color} />);
    }
    if (fringe) for (let i = 0; i < 5; i++) out.push(<circle key={"f" + i} cx={-R * 0.45 + i * R * 0.24} cy={-R * 0.62 + (i % 2) * 8} r={r * 0.75} fill={color} />);
    return out;
  };
  let hairBack: React.ReactNode = null, hairFront: React.ReactNode = null;
  if (kind === "gabi") {
    hairBack = <ellipse cx={0} cy={-R * 0.35} rx={R * 0.92} ry={R * 0.62} fill={L.hair} />;
    hairFront = (
      <g>
        {/* degradê nas laterais */}
        <path d={`M${-R * 0.9},${-R * 0.1} Q${-R * 0.95},${-R * 0.6} ${-R * 0.6},${-R * 0.75} L${-R * 0.75},${R * 0.15}Z`} fill="#2b2420" opacity={0.75} />
        <path d={`M${R * 0.9},${-R * 0.1} Q${R * 0.95},${-R * 0.6} ${R * 0.6},${-R * 0.75} L${R * 0.75},${R * 0.15}Z`} fill="#2b2420" opacity={0.75} />
        <ellipse cx={0} cy={-R * 0.66} rx={R * 0.8} ry={R * 0.4} fill={L.hair} />
        {curls(L.hair, 11, R * 0.25, 0.82, -R * 0.42, true)}
      </g>
    );
  } else if (kind === "davi") {
    hairBack = <ellipse cx={0} cy={-R * 0.25} rx={R * 1.02} ry={R * 0.85} fill={L.hair} />;
    hairFront = <g><ellipse cx={0} cy={-R * 0.62} rx={R * 0.86} ry={R * 0.42} fill={L.hair} />{curls(L.hair, 13, R * 0.24, 0.95, -R * 0.3, true)}</g>;
  } else {
    hairBack = <ellipse cx={0} cy={-R * 0.4} rx={R * 0.95} ry={R * 0.62} fill={L.hair} />;
    hairFront = (
      <path d={`M${-R * 0.95},${-R * 0.15} Q${-R * 1.0},${-R * 1.05} ${R * 0.1},${-R * 1.02} Q${R * 1.05},${-R * 0.95} ${R * 0.95},${-R * 0.2}
        Q${R * 0.7},${-R * 0.55} ${R * 0.35},${-R * 0.5} Q${R * 0.05},${-R * 0.35} ${-R * 0.35},${-R * 0.55} Q${-R * 0.7},${-R * 0.45} ${-R * 0.95},${-R * 0.15}Z`} fill={L.hair} />
    );
  }

  return (
    <g transform={`translate(0,${bob})`}>
      <defs>
        <radialGradient id={`face-${id}`} cx="45%" cy="40%" r="70%">
          <stop offset="0%" stopColor={L.skin} />
          <stop offset="100%" stopColor={L.skinShade} />
        </radialGradient>
        <linearGradient id={`shirt-${id}`} x1="0" x2="1">
          <stop offset="0%" stopColor={L.shirt} />
          <stop offset="100%" stopColor={L.shirtShade} />
        </linearGradient>
      </defs>
      {showBody && (
        <g>
          {/* pernas */}
          <rect x={-tw * 0.38} y={hipY - 20} width={tw * 0.34} height={L.legH} rx={22} fill={L.pants} />
          <rect x={tw * 0.04} y={hipY - 20} width={tw * 0.34} height={L.legH} rx={22} fill={L.pants} />
          <ellipse cx={-tw * 0.22} cy={hipY + L.legH - 10} rx={tw * 0.24} ry={R * 0.2} fill={L.shoes} stroke="#333" strokeWidth={3} />
          <ellipse cx={tw * 0.22} cy={hipY + L.legH - 10} rx={tw * 0.24} ry={R * 0.2} fill={L.shoes} stroke="#333" strokeWidth={3} />
          {/* capuz do Léo */}
          {kind === "leo" && <ellipse cx={0} cy={shoulderY + 10} rx={tw * 0.42} ry={R * 0.4} fill={L.shirtShade} />}
          {/* tronco */}
          <path d={`M${-tw / 2},${shoulderY + 30} Q${-tw / 2},${shoulderY} ${-tw / 2 + 40},${shoulderY} L${tw / 2 - 40},${shoulderY} Q${tw / 2},${shoulderY} ${tw / 2},${shoulderY + 30} L${tw / 2 - 10},${hipY} L${-tw / 2 + 10},${hipY}Z`} fill={`url(#shirt-${id})`} />
          {kind === "davi" && <g>
            <path d={`M${-30},${shoulderY} L0,${shoulderY + 35} L30,${shoulderY}`} stroke="#1c8a3c" strokeWidth={10} fill="none" />
            <text x={0} y={shoulderY + 110} fontSize={70} fontFamily="Montserrat" fontWeight={900} fill="#1c8a3c" textAnchor="middle">10</text>
          </g>}
          {kind === "leo" && <g>
            <path d={`M${-tw * 0.35},${shoulderY + 10} Q0,${shoulderY + 70} ${tw * 0.35},${shoulderY + 10}`} stroke="#222" strokeWidth={16} fill="none" />
            <circle cx={-tw * 0.36} cy={shoulderY + 12} r={24} fill="#222" /><circle cx={tw * 0.36} cy={shoulderY + 12} r={24} fill="#222" />
            <line x1={-20} y1={shoulderY + 40} x2={-24} y2={shoulderY + 120} stroke="#ddd" strokeWidth={5} />
            <line x1={20} y1={shoulderY + 40} x2={24} y2={shoulderY + 120} stroke="#ddd" strokeWidth={5} />
          </g>}
          {arms !== "ball" && arm(-1)}
          {arms !== "ball" && arm(1)}
        </g>
      )}
      {/* pescoço */}
      <rect x={-R * 0.25} y={R * 0.6} width={R * 0.5} height={R * 0.6} fill={L.skinShade} />
      {kind === "gabi" && showBody && <path d={`M${-R * 0.32},${shoulderY - 4} Q0,${shoulderY + 70} ${R * 0.32},${shoulderY - 4}`} stroke="#d4d8dc" strokeWidth={6} strokeDasharray="7 4" fill="none" />}
      {hairBack}
      {/* orelhas */}
      <ellipse cx={-R * 0.9} cy={R * 0.08} rx={R * 0.15} ry={R * 0.21} fill={L.skinShade} />
      <ellipse cx={R * 0.9} cy={R * 0.08} rx={R * 0.15} ry={R * 0.21} fill={L.skinShade} />
      {/* rosto */}
      <ellipse cx={0} cy={0} rx={R * 0.9} ry={R * (kind === "davi" ? 0.92 : 1.0)} fill={`url(#face-${id})`} />
      {kind === "davi" && <g><circle cx={-R * 0.55} cy={R * 0.35} r={R * 0.13} fill="#f08a7a" opacity={0.45} /><circle cx={R * 0.55} cy={R * 0.35} r={R * 0.13} fill="#f08a7a" opacity={0.45} /></g>}
      {eye(-1)}{eye(1)}
      {/* nariz */}
      <path d={kind === "gabi" ? `M${-R * 0.06},${R * 0.12} Q${-R * 0.2},${R * 0.36} ${-R * 0.02},${R * 0.36} Q${R * 0.02},${R * 0.4} ${R * 0.06},${R * 0.36} Q${R * 0.2},${R * 0.36} ${R * 0.06},${R * 0.12}` : `M${-R * 0.03},${R * 0.15} Q${-R * 0.12},${R * 0.33} ${R * 0.02},${R * 0.33}`}
        fill={kind === "gabi" ? L.skinShade : "none"} stroke={L.skinShade} strokeWidth={5} strokeLinecap="round" />
      {mouthEl}
      {/* bigode fino e cavanhaque ralo do Gabi */}
      {kind === "gabi" && <g opacity={0.85}>
        <path d={`M${-R * 0.28},${my - 12} Q0,${my - 26} ${R * 0.28},${my - 12}`} stroke="#1d1410" strokeWidth={6} fill="none" strokeLinecap="round" />
        <path d={`M${-R * 0.2},${R * 0.82} Q0,${R * 1.05} ${R * 0.2},${R * 0.82} Q${R * 0.1},${R * 0.92} 0,${R * 0.9} Q${-R * 0.1},${R * 0.92} ${-R * 0.2},${R * 0.82}Z`} fill="#1d1410" />
        <rect x={-R * 0.05} y={my + R * 0.12} width={R * 0.1} height={R * 0.12} rx={4} fill="#1d1410" />
      </g>}
      {hairFront}
      {arms === "ball" && showBody && <g>{arm(-1)}{arm(1)}</g>}
    </g>
  );
};

export const Ball: React.FC<{ x: number; y: number; r?: number; rot?: number }> = ({ x, y, r = 60, rot = 0 }) => (
  <g transform={`translate(${x},${y}) rotate(${rot})`}>
    <circle r={r} fill="#fff" stroke="#222" strokeWidth={4} />
    <polygon points={[0, 1, 2, 3, 4].map((i) => `${Math.cos((i * 72 - 90) * Math.PI / 180) * r * 0.35},${Math.sin((i * 72 - 90) * Math.PI / 180) * r * 0.35}`).join(" ")} fill="#222" />
    {[0, 1, 2, 3, 4].map((i) => { const a = (i * 72 - 90) * Math.PI / 180; return <line key={i} x1={Math.cos(a) * r * 0.35} y1={Math.sin(a) * r * 0.35} x2={Math.cos(a) * r * 0.85} y2={Math.sin(a) * r * 0.85} stroke="#222" strokeWidth={4} />; })}
  </g>
);
