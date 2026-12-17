import React from "react";

const W = 1080, H = 1920;

export const Quarto: React.FC<{ frame: number; doorOpen?: number }> = ({ frame, doorOpen = 0 }) => (
  <g>
    <defs>
      <linearGradient id="wallQ" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#3b2c78" /><stop offset="100%" stopColor="#1d173f" />
      </linearGradient>
      <radialGradient id="ringGlow"><stop offset="0%" stopColor="#fff" stopOpacity={0.9} /><stop offset="100%" stopColor="#fff" stopOpacity={0} /></radialGradient>
      <linearGradient id="ledQ" x1="0" x2="1"><stop offset="0%" stopColor="#ff4fd8" /><stop offset="100%" stopColor="#4fc3ff" /></linearGradient>
    </defs>
    <rect width={W} height={H} fill="url(#wallQ)" />
    {/* fita de LED no teto */}
    <rect x={0} y={0} width={W} height={26} fill="url(#ledQ)" />
    <rect x={0} y={26} width={W} height={160} fill="url(#ledQ)" opacity={0.12} />
    {/* janela com fim de tarde */}
    <rect x={90} y={300} width={300} height={380} rx={14} fill="#f7a35c" stroke="#1a1433" strokeWidth={16} />
    <circle cx={240} cy={560} r={70} fill="#ffd77a" />
    <line x1={240} y1={300} x2={240} y2={680} stroke="#1a1433" strokeWidth={12} />
    {/* pôsteres */}
    <rect x={470} y={330} width={170} height={230} rx={8} fill="#ff5d73" transform="rotate(-4 555 445)" />
    <text x={555} y={460} fontSize={58} fontFamily="Montserrat" fontWeight={900} fill="#fff" textAnchor="middle" transform="rotate(-4 555 445)">1M</text>
    <rect x={680} y={310} width={150} height={150} rx={75} fill="#ff2b2b" />
    <polygon points="740,355 740,415 790,385" fill="#fff" />
    {/* porta à direita */}
    <rect x={850} y={700} width={230} height={980} fill="#6b4226" />
    <rect x={850} y={700} width={230 * (1 - doorOpen * 0.8)} height={980} fill="#8a5a36" stroke="#4d2f1b" strokeWidth={8} />
    <circle cx={870 + 230 * (1 - doorOpen * 0.8) - 40} cy={1200} r={14} fill="#e6c36a" />
    {/* chão */}
    <rect x={0} y={1650} width={W} height={270} fill="#2a2142" />
    {[0, 1, 2, 3, 4, 5].map((i) => <line key={i} x1={0} y1={1650 + i * 50} x2={W} y2={1650 + i * 50} stroke="#352a52" strokeWidth={4} />)}
    {/* ring light com brilho */}
    <circle cx={150} cy={1000} r={260} fill="url(#ringGlow)" opacity={0.25 + 0.05 * Math.sin(frame / 5)} />
    <circle cx={150} cy={1000} r={150} fill="none" stroke="#fffbe8" strokeWidth={34} />
    <line x1={150} y1={1150} x2={150} y2={1650} stroke="#222" strokeWidth={14} />
    <line x1={150} y1={1650} x2={70} y2={1700} stroke="#222" strokeWidth={12} /><line x1={150} y1={1650} x2={230} y2={1700} stroke="#222" strokeWidth={12} />
    {/* celular no centro do ring light */}
    <rect x={110} y={930} width={80} height={140} rx={14} fill="#111" stroke="#555" strokeWidth={4} />
    <circle cx={175} cy={945} r={7} fill={Math.floor(frame / 15) % 2 ? "#ff3030" : "#551111"} />
  </g>
);

export const Quintal: React.FC<{ frame: number }> = ({ frame }) => (
  <g>
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#7cc4f2" /><stop offset="100%" stopColor="#ffd9a0" />
      </linearGradient>
      <linearGradient id="grass" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#5fb85a" /><stop offset="100%" stopColor="#3d8a3c" />
      </linearGradient>
    </defs>
    <rect width={W} height={H} fill="url(#sky)" />
    <circle cx={820} cy={260} r={110} fill="#fff2b0" opacity={0.9} />
    {[0, 1].map((i) => <g key={i} transform={`translate(${((frame * 0.6 + i * 600) % 1400) - 300},${180 + i * 170})`}>
      <ellipse cx={0} cy={0} rx={110} ry={42} fill="#fff" /><ellipse cx={60} cy={-25} rx={70} ry={40} fill="#fff" /><ellipse cx={-60} cy={-15} rx={60} ry={34} fill="#fff" />
    </g>)}
    {/* árvore */}
    <rect x={40} y={620} width={70} height={600} fill="#7a4f2c" />
    <circle cx={75} cy={560} r={210} fill="#3f9a4a" /><circle cx={200} cy={650} r={140} fill="#4cad55" /><circle cx={-40} cy={680} r={150} fill="#378a41" />
    {/* muro onde a bola bate */}
    <rect x={0} y={900} width={W} height={560} fill="#e8d3b0" />
    {Array.from({ length: 9 }).map((_, r) => Array.from({ length: 7 }).map((__, c) => (
      <rect key={r + "-" + c} x={c * 170 - (r % 2) * 85} y={905 + r * 62} width={160} height={54} rx={4} fill="none" stroke="#d5bb93" strokeWidth={4} />
    )))}
    <rect x={0} y={880} width={W} height={30} fill="#c9b08a" />
    {/* portão */}
    <rect x={800} y={780} width={260} height={680} fill="#3d4652" opacity={0.95} />
    {Array.from({ length: 7 }).map((_, i) => <rect key={i} x={815 + i * 36} y={800} width={14} height={640} fill="#596473" />)}
    {/* grama */}
    <rect x={0} y={1440} width={W} height={480} fill="url(#grass)" />
    {Array.from({ length: 40 }).map((_, i) => <path key={i} d={`M${i * 28},${1450 + (i % 3) * 120} l8,-26 l8,26`} fill="#4f9f4a" />)}
    {/* vasinhos */}
    <rect x={620} y={1380} width={70} height={70} fill="#c4613a" /><circle cx={655} cy={1360} r={40} fill="#e94b6a" />
  </g>
);
