/**
 * Talk Town: a drawing of each place (a building front with its name on a sign).
 * Pure SVG, drawn by the site itself: no picture to upload or load. The kind of
 * building comes from the place name the teacher writes ("Café", "Hospital"…);
 * an unknown place gets a plain building with its own name on the sign.
 */

type Kind = "school" | "results" | "cafe" | "hospital" | "shop" | "restaurant" | "hotel" | "library" | "home" | "club" | "park" | "police" | "museum" | "other";

const KINDS: [RegExp, Kind][] = [
  [/result/i, "results"],
  [/class|school/i, "school"],
  [/caf[eé]|coffee/i, "cafe"],
  [/hospital|clinic|doctor/i, "hospital"],
  [/restaurant|dinner|kitchen/i, "restaurant"],
  [/hotel/i, "hotel"],
  [/shop|market|store/i, "shop"],
  [/librar/i, "library"],
  [/club|association/i, "club"],
  [/park|garden/i, "park"],
  [/police|station/i, "police"],
  [/museum/i, "museum"],
  [/home|house/i, "home"],
];

export function placeKind(place: string): Kind {
  return KINDS.find(([re]) => re.test(place))?.[1] ?? "other";
}

/** Wall, roof, sign and door colours of each kind of building. */
const LOOK: Record<Exclude<Kind, "park">, { wall: string; roof: string; sign: string; ink: string; door: string; peak?: boolean; awning?: [string, string]; columns?: boolean }> = {
  school: { wall: "#e8d3a8", roof: "#b5483b", sign: "#1f4fd8", ink: "#fff", door: "#6b3f22", peak: true },
  results: { wall: "#e8d3a8", roof: "#b5483b", sign: "#1f4fd8", ink: "#fff", door: "#6b3f22", peak: true },
  cafe: { wall: "#7a4a2c", roof: "#3d2416", sign: "#f1c956", ink: "#3d2416", door: "#2b170c", awning: ["#ef4d5a", "#fff4e0"] },
  hospital: { wall: "#f4f7fb", roof: "#9fb4d0", sign: "#ffffff", ink: "#d7263d", door: "#7fb3d5" },
  shop: { wall: "#4f8fd8", roof: "#234b85", sign: "#ffd84d", ink: "#0a1a47", door: "#1d3557", awning: ["#2fbf71", "#ffffff"] },
  restaurant: { wall: "#c8553d", roof: "#6b2418", sign: "#fff4e0", ink: "#6b2418", door: "#3d1209", awning: ["#1f6f43", "#fff4e0"] },
  hotel: { wall: "#9d7bd8", roof: "#4b2c82", sign: "#f1c956", ink: "#2b164f", door: "#2b164f" },
  library: { wall: "#d9c7a0", roof: "#7a5c2e", sign: "#5b3a1a", ink: "#f8e7c2", door: "#5b3a1a", peak: true, columns: true },
  home: { wall: "#f2b880", roof: "#a23e48", sign: "#fff4e0", ink: "#6b2418", door: "#5a2e1a", peak: true },
  club: { wall: "#2fbf71", roof: "#16683c", sign: "#ffffff", ink: "#16683c", door: "#0f4a2a" },
  police: { wall: "#dfe6f0", roof: "#1d3557", sign: "#1d3557", ink: "#ffffff", door: "#1d3557" },
  museum: { wall: "#eef0f4", roof: "#8c96a8", sign: "#2b3445", ink: "#f1c956", door: "#2b3445", peak: true, columns: true },
  other: { wall: "#b9c4d6", roof: "#56627a", sign: "#f1c956", ink: "#0a1a47", door: "#34405a" },
};

function Building({ kind, name }: { kind: Exclude<Kind, "park">; name: string }) {
  const L = LOOK[kind];
  const label = name.length > 14 ? `${name.slice(0, 13)}…` : name;
  return (
    <>
      {/* roof */}
      {L.peak ? <polygon points="22,54 100,16 178,54" fill={L.roof} /> : <rect x="24" y="40" width="152" height="12" rx="2" fill={L.roof} />}
      {kind === "police" && (
        <g>
          <rect x="92" y="28" width="16" height="12" rx="3" fill="#3a86ff" />
          <circle cx="100" cy="27" r="9" fill="#3a86ff" opacity="0.35" />
        </g>
      )}
      {/* walls */}
      <rect x="30" y="52" width="140" height="80" fill={L.wall} />
      {L.columns && [40, 62, 128, 150].map((x) => <rect key={x} x={x} y="80" width="9" height="52" fill="#ffffff" opacity="0.55" />)}
      {/* sign */}
      <rect x="44" y="58" width="112" height="18" rx="4" fill={L.sign} stroke="#0a1a47" strokeOpacity="0.25" />
      <text x="100" y="71" textAnchor="middle" fontSize="10" fontWeight="800" fontFamily="system-ui, sans-serif" letterSpacing="1" fill={L.ink}>
        {label.toUpperCase()}
      </text>
      {kind === "hospital" && (
        <g fill="#d7263d">
          <rect x="94" y="38" width="12" height="4" />
          <rect x="98" y="34" width="4" height="12" />
        </g>
      )}
      {/* awning over the windows */}
      {L.awning &&
        [36, 122].map((x) => (
          <g key={x}>
            {[0, 1, 2, 3].map((i) => (
              <rect key={i} x={x + i * 10.5} y="80" width="10.5" height="8" fill={L.awning![i % 2]} />
            ))}
          </g>
        ))}
      {/* windows (lit) */}
      {!L.columns && (
        <>
          <rect x="40" y="90" width="34" height="24" rx="2" fill="#ffe9a8" stroke="#0a1a47" strokeOpacity="0.3" />
          <rect x="126" y="90" width="34" height="24" rx="2" fill="#ffe9a8" stroke="#0a1a47" strokeOpacity="0.3" />
          <path d="M57 90v24M40 102h34M143 90v24M126 102h34" stroke="#0a1a47" strokeOpacity="0.25" />
        </>
      )}
      {/* door */}
      <rect x="86" y="96" width="28" height="36" rx="3" fill={L.door} />
      <circle cx="108" cy="115" r="1.8" fill="#f1c956" />
      {kind === "results" && (
        <g>
          {/* the results board in front of the school */}
          <rect x="128" y="102" width="44" height="26" rx="2" fill="#5b3a1a" />
          {[0, 1, 2].map((i) => (
            <rect key={i} x={132 + i * 13} y="106" width="10" height="14" fill="#ffffff" />
          ))}
          <rect x="138" y="128" width="3" height="6" fill="#5b3a1a" />
          <rect x="159" y="128" width="3" height="6" fill="#5b3a1a" />
        </g>
      )}
    </>
  );
}

function Park({ name }: { name: string }) {
  return (
    <>
      {[
        [40, 78, 26],
        [160, 74, 30],
        [100, 62, 22],
      ].map(([x, y, r]) => (
        <g key={x}>
          <rect x={x - 4} y={y + r - 6} width="8" height={132 - y - r + 6} fill="#6b3f22" />
          <circle cx={x} cy={y} r={r} fill="#2fbf71" />
          <circle cx={x - r / 3} cy={y - r / 3} r={r / 2.5} fill="#6fd3a8" opacity="0.6" />
        </g>
      ))}
      {/* bench */}
      <rect x="78" y="112" width="44" height="5" rx="2" fill="#a0522d" />
      <rect x="78" y="104" width="44" height="4" rx="2" fill="#a0522d" />
      <rect x="82" y="117" width="3" height="15" fill="#5b3a1a" />
      <rect x="115" y="117" width="3" height="15" fill="#5b3a1a" />
      <rect x="62" y="22" width="76" height="16" rx="4" fill="#16683c" />
      <text x="100" y="34" textAnchor="middle" fontSize="10" fontWeight="800" fontFamily="system-ui, sans-serif" letterSpacing="1" fill="#fff">
        {name.toUpperCase()}
      </text>
    </>
  );
}

export function PlaceArt({ place, className = "w-full" }: { place: string; className?: string }) {
  const kind = placeKind(place);
  return (
    <svg viewBox="0 0 200 150" className={className} role="img" aria-label={place}>
      <rect x="0" y="132" width="200" height="18" fill="#1b2f6b" />
      <rect x="0" y="132" width="200" height="2" fill="#ffffff" opacity="0.15" />
      {kind === "park" ? <Park name={place} /> : <Building kind={kind} name={place} />}
    </svg>
  );
}
