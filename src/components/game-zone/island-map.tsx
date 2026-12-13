"use client";


/**
 * The adventure map: an island with a trail through the five stages to the
 * treasure. Finished stages show their key, the current one pulses, later ones
 * stay locked. A plain list below repeats the map for screen readers and small screens.
 */
const NODES = [
  { x: 150, y: 430 },
  { x: 330, y: 330 },
  { x: 500, y: 410 },
  { x: 660, y: 270 },
  { x: 820, y: 330 },
];
const TREASURE = { x: 900, y: 170 };

export function IslandMap({
  stage,
  onOpen,
  plan = [1, 2, 3, 4, 5],
  names,
}: {
  stage: number;
  onOpen: (n: number) => void;
  /** Stages in this adventure; the others are shown as skipped. */
  plan?: number[];
  names: string[];
}) {
  const trail = `M ${NODES[0].x} ${NODES[0].y} ` + [...NODES.slice(1), TREASURE].map((p, i, all) => {
    const prev = i === 0 ? NODES[0] : all[i - 1];
    const cx = (prev.x + p.x) / 2;
    return `Q ${cx} ${Math.min(prev.y, p.y) - 70} ${p.x} ${p.y}`;
  }).join(" ");

  return (
    <div>
      <svg viewBox="0 0 1000 560" className="h-auto w-full" role="img" aria-label={`Island map. Stage ${Math.min(stage, 5)} of 5 is open.`}>
        <defs>
          <radialGradient id="gz-sea" cx="50%" cy="50%" r="70%">
            <stop offset="0" stopColor="#1f4fd8" />
            <stop offset="1" stopColor="#0a1a47" />
          </radialGradient>
          <linearGradient id="gz-sand" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#f6e2a6" />
            <stop offset="1" stopColor="#d9b569" />
          </linearGradient>
          <linearGradient id="gz-jungle" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#2c9a5b" />
            <stop offset="1" stopColor="#17663a" />
          </linearGradient>
        </defs>
        <rect width="1000" height="560" rx="28" fill="url(#gz-sea)" />
        {[80, 200, 330].map((y, i) => (
          <path key={y} d={`M ${40 + i * 30} ${y} q 30 -12 60 0 t 60 0`} stroke="#8fb2ff" strokeOpacity="0.35" strokeWidth="3" fill="none" />
        ))}
        <path d="M 70 470 Q 40 360 150 300 Q 250 170 450 210 Q 600 120 800 140 Q 960 150 960 300 Q 965 470 760 500 Q 520 540 300 520 Q 110 530 70 470 Z" fill="url(#gz-sand)" />
        <path d="M 120 440 Q 110 360 200 320 Q 300 230 460 250 Q 610 170 790 185 Q 915 200 915 300 Q 910 440 740 465 Q 520 500 310 485 Q 150 490 120 440 Z" fill="url(#gz-jungle)" />
        {/* palms */}
        {[
          [230, 280],
          [420, 470],
          [600, 230],
          [880, 420],
          [90, 400],
        ].map(([x, y]) => (
          <g key={`${x}-${y}`} transform={`translate(${x} ${y})`}>
            <path d="M0 0 q 4 -24 -2 -44" stroke="#6b3f17" strokeWidth="6" fill="none" strokeLinecap="round" />
            <path d="M-2 -44 q -22 -6 -34 6 M-2 -44 q 20 -10 34 2 M-2 -44 q -6 -20 -24 -24 M-2 -44 q 10 -18 26 -18" stroke="#0f5a30" strokeWidth="7" fill="none" strokeLinecap="round" />
          </g>
        ))}
        {/* trail */}
        <path d={trail} stroke="#fff7d6" strokeOpacity="0.9" strokeWidth="5" strokeDasharray="12 12" fill="none" className="gz-dash" />
        {/* treasure X */}
        <g transform={`translate(${TREASURE.x} ${TREASURE.y})`}>
          <circle r="34" fill="#06102e" opacity="0.35" />
          <path d="M -16 -16 L 16 16 M 16 -16 L -16 16" stroke="#ef4d5a" strokeWidth="9" strokeLinecap="round" />
          <text y="58" textAnchor="middle" fill="#fff" fontWeight="800" fontSize="22">TREASURE</text>
        </g>
        {NODES.map((p, i) => {
          const n = i + 1;
          const skipped = !plan.includes(n);
          const done = !skipped && n < stage;
          const current = n === stage;
          return (
            <g
              key={n}
              className="gz-node"
              transform={`translate(${p.x} ${p.y})`}
              role="button"
              tabIndex={current ? 0 : -1}
              aria-disabled={!current}
              aria-label={`Stage ${n}: ${names[i]}${skipped ? " (not in this unit)" : done ? " (key collected)" : current ? " (open)" : " (locked)"}`}
              onClick={() => current && onOpen(n)}
              onKeyDown={(e) => {
                if (current && (e.key === "Enter" || e.key === " ")) {
                  e.preventDefault();
                  onOpen(n);
                }
              }}
            >
              {current && <circle r="54" fill="#f1c956" opacity="0.35" className="gz-pulse" />}
              {skipped && <circle r="40" fill="#06102e" opacity="0.5" />}
              <circle r="40" fill={done ? "#f1c956" : current ? "#2f6bff" : "#3a466d"} stroke="#fff" strokeWidth="5" opacity={skipped ? 0.35 : 1} />
              {skipped ? (
                <text y="10" textAnchor="middle" fill="#c6cde3" fontWeight="900" fontSize="30">–</text>
              ) : done ? (
                <g transform="translate(-16 -16) scale(1.35)" stroke="#5a3c00" strokeWidth="2.2" fill="none" strokeLinecap="round">
                  <circle cx="7.5" cy="12" r="4.2" />
                  <path d="M11.5 12h9M17 12v3.2M20 12v2.4" />
                </g>
              ) : current ? (
                <text y="12" textAnchor="middle" fill="#fff" fontWeight="900" fontSize="34">{n}</text>
              ) : (
                <g transform="translate(-13 -14) scale(1.1)" stroke="#c6cde3" strokeWidth="2.2" fill="none" strokeLinecap="round">
                  <rect x="5" y="11" width="14" height="9" rx="2" />
                  <path d="M8 11V8a4 4 0 0 1 8 0v3" />
                </g>
              )}
              <g transform="translate(0 66)">
                <rect x="-92" y="-20" width="184" height="30" rx="15" fill="#06102e" opacity="0.75" />
                <text y="1" textAnchor="middle" fill={current ? "#ffd84d" : "#fff"} fontWeight="700" fontSize="17">{names[i]}</text>
              </g>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
