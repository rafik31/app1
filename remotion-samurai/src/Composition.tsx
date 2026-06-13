import React from "react";
import {
  AbsoluteFill,
  interpolate,
  useCurrentFrame,
  Easing,
  Sequence,
  random,
} from "remotion";

/**
 * "Le Samouraï" — a 4-shot storyboard, portrait 1080x1920, ~10s.
 *
 *  Shot 1  The armored warrior rises on the grassy hill (horned kabuto).
 *  Shot 2  The ronin in a kasa advances, katana extended, sun blazing.
 *  Shot 3  Determined close-up, blade forward, lens flare.
 *  Shot 4  Seen from behind, he walks into the great rising sun.
 *
 * Everything is drawn procedurally with SVG (no external assets). The look is
 * a stylised backlit silhouette, not a photo.
 */

const W = 1080;
const H = 1920;

// silhouette + warm backlight palette
const INK = "#0a0405";
const INK2 = "#140709";
const SEP = "#5a1c0d"; // armor lamellar separation (dark backlit red)
const RIM = "#c2410c"; // edge rim light

// ----------------------------------------------------------------------------
// Sky
// ----------------------------------------------------------------------------
const Sky: React.FC<{ id: string; top: string; mid: string; low: string }> = ({
  id,
  top,
  mid,
  low,
}) => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={abs}>
    <defs>
      <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor={top} />
        <stop offset="55%" stopColor={mid} />
        <stop offset="100%" stopColor={low} />
      </linearGradient>
    </defs>
    <rect width={W} height={H} fill={`url(#${id})`} />
  </svg>
);

const Sun: React.FC<{
  cx: number;
  cy: number;
  r: number;
  rays?: boolean;
  frame?: number;
}> = ({ cx, cy, r, rays = false, frame = 0 }) => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={abs}>
    <defs>
      <radialGradient id={`sg${cx}${cy}`} cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#fff2c4" />
        <stop offset="40%" stopColor="#ffd166" />
        <stop offset="100%" stopColor="#f4791f" />
      </radialGradient>
      <radialGradient id={`gl${cx}${cy}`} cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#ffd79a" stopOpacity={0.6} />
        <stop offset="100%" stopColor="#ffd79a" stopOpacity={0} />
      </radialGradient>
    </defs>
    <circle cx={cx} cy={cy} r={r * 2.6} fill={`url(#gl${cx}${cy})`} />
    {rays && (
      <g transform={`translate(${cx} ${cy}) rotate(${frame * 0.08})`}>
        {Array.from({ length: 12 }, (_, i) => (
          <polygon
            key={i}
            points="0,0 -70,-1700 70,-1700"
            fill="#f4791f"
            opacity={0.18}
            transform={`rotate(${i * 30})`}
          />
        ))}
      </g>
    )}
    <circle cx={cx} cy={cy} r={r} fill={`url(#sg${cx}${cy})`} />
  </svg>
);

// ----------------------------------------------------------------------------
// Layered mountains (shot 4)
// ----------------------------------------------------------------------------
const Mountains: React.FC = () => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={abs}>
    <path
      d={`M0,1180 C 200,1080 360,1140 520,1060 C 700,970 860,1080 ${W},1010 L ${W},1300 L 0,1300 Z`}
      fill="#7a1d10"
      opacity={0.55}
    />
    <path
      d={`M0,1250 C 240,1170 420,1230 620,1150 C 820,1080 980,1160 ${W},1120 L ${W},1360 L 0,1360 Z`}
      fill="#5a150c"
      opacity={0.7}
    />
    <path
      d={`M0,1330 C 260,1270 460,1320 700,1250 C 880,1200 1000,1250 ${W},1230 L ${W},1440 L 0,1440 Z`}
      fill="#3a0d08"
    />
  </svg>
);

// ----------------------------------------------------------------------------
// Backlit grass band
// ----------------------------------------------------------------------------
const Grass: React.FC<{
  baseY: number;
  count: number;
  height: number;
  seed: string;
  color?: string;
  tip?: string;
}> = ({ baseY, count, height, seed, color = INK, tip = "#9a2f12" }) => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={abs}>
    <rect x={0} y={baseY} width={W} height={H - baseY} fill={color} />
    {Array.from({ length: count }, (_, i) => {
      const x = random(seed + i) * (W + 60) - 30;
      const h = height * (0.5 + random(seed + "h" + i));
      const lean = (random(seed + "l" + i) - 0.5) * 40;
      const by = baseY + random(seed + "b" + i) * 26;
      return (
        <g key={i}>
          <path
            d={`M${x},${by} q${lean / 2},${-h * 0.6} ${lean},${-h}`}
            stroke={color}
            strokeWidth={3 + random(seed + "w" + i) * 3}
            fill="none"
            strokeLinecap="round"
          />
          <path
            d={`M${x},${by} q${lean / 2},${-h * 0.6} ${lean},${-h}`}
            stroke={tip}
            strokeWidth={1.4}
            opacity={0.5}
            fill="none"
            strokeLinecap="round"
          />
        </g>
      );
    })}
  </svg>
);

// ----------------------------------------------------------------------------
// SHOT 1 figure — Armored samurai, side profile, horned kabuto.
// Local origin = between the feet (0,0); the figure is built upward (−y).
// ----------------------------------------------------------------------------
const ArmoredSamurai: React.FC<{ walk?: number }> = ({ walk = 0 }) => {
  const sw = Math.sin(walk) * 9;
  return (
    <g>
      {/* BACK leg (baggy hakama) */}
      <g transform={`rotate(${-sw} 0 -560)`}>
        <path
          d="M-30,-580 C -140,-470 -150,-250 -118,-30 L -50,-30 C -66,-250 -36,-440 36,-560 Z"
          fill={INK2}
        />
        <path d="M-128,-34 L -158,-30 -150,4 -40,4 -44,-34 Z" fill={INK2} />
      </g>

      {/* FRONT leg */}
      <g transform={`rotate(${sw} 0 -560)`}>
        <path
          d="M30,-580 C 150,-470 165,-250 120,-30 L 52,-30 C 70,-250 36,-450 -30,-560 Z"
          fill={INK}
        />
        <path d="M118,-34 L 168,-30 160,6 44,6 50,-34 Z" fill={INK} />
      </g>

      {/* Kusazuri — hanging armor tassets over the thighs */}
      {[-1, 0, 1].map((k) => (
        <g key={k} transform={`translate(${k * 86} -560)`}>
          <path
            d="M-58,0 L58,0 L70,150 L-70,150 Z"
            fill={INK}
            stroke={SEP}
            strokeWidth={2}
          />
          {[40, 80, 120].map((y) => (
            <line key={y} x1={-62} y1={y} x2={62} y2={y} stroke={SEP} strokeWidth={3} />
          ))}
        </g>
      ))}

      {/* Obi sash */}
      <path d="M-118,-600 L118,-600 L128,-540 L-128,-540 Z" fill="#240a06" />

      {/* DO — chest cuirass, leaning forward, lamellar lines */}
      <path
        d="M-110,-940 C -70,-980 90,-985 132,-948 L 150,-610 L -126,-606 Z"
        fill={INK}
        stroke={SEP}
        strokeWidth={2}
      />
      {[-880, -820, -760, -700, -640].map((y) => (
        <line key={y} x1={-118} y1={y} x2={146} y2={y + 6} stroke={SEP} strokeWidth={4} />
      ))}

      {/* BACK arm */}
      <path d="M-96,-930 C -160,-840 -150,-700 -120,-600 L -70,-616 C -96,-720 -110,-840 -56,-916 Z" fill={INK2} />

      {/* SODE — big shoulder guard */}
      <g>
        <path d="M40,-960 L168,-952 L182,-770 L60,-784 Z" fill={INK} stroke={SEP} strokeWidth={2} />
        {[-900, -850, -800].map((y) => (
          <line key={y} x1={48} y1={y} x2={176} y2={y + 6} stroke={SEP} strokeWidth={4} />
        ))}
      </g>

      {/* FRONT arm + gauntlet holding the katana low */}
      <path d="M70,-928 C 150,-860 170,-760 150,-690 L 100,-700 C 116,-770 96,-852 26,-902 Z" fill={INK} />

      {/* Katana — handle, tsuba, long blade angled down-forward */}
      <g transform="translate(150 -690) rotate(28)">
        <rect x={-70} y={-9} width={70} height={18} rx={5} fill="#1a0d08" />
        <rect x={-2} y={-18} width={9} height={36} rx={2} fill="#1a0d08" />
        <polygon points="9,-7 330,-2 348,0 330,3 9,7" fill="#160f0c" />
        <polygon points="9,-7 330,-2 348,0 330,0.5 9,-4" fill="#d8b878" opacity={0.55} />
      </g>

      {/* Neck / shikoro (neck guard) */}
      <path d="M-58,-1010 L70,-1010 L96,-880 L-86,-880 Z" fill={INK} stroke={SEP} strokeWidth={2} />
      {[-960, -920].map((y) => (
        <line key={y} x1={-66} y1={y} x2={88} y2={y + 4} stroke={SEP} strokeWidth={4} />
      ))}

      {/* a sliver of face */}
      <path d="M6,-1040 C 40,-1040 52,-1010 40,-980 L 6,-986 Z" fill={INK} />

      {/* KABUTO bowl */}
      <path d="M-72,-1060 C -64,-1150 88,-1156 96,-1062 C 60,-1090 -36,-1090 -72,-1060 Z" fill={INK} />
      <ellipse cx={12} cy={-1062} rx={86} ry={30} fill={INK} />

      {/* Maedate — sun-disc crest */}
      <circle cx={12} cy={-1120} r={20} fill="#3a1206" />
      <circle cx={12} cy={-1120} r={20} fill="none" stroke={RIM} strokeWidth={3} opacity={0.6} />

      {/* KUWAGATA — the two great curved horns (bold tapering blades) */}
      <path
        d="M-14,-1076 C -95,-1175 -156,-1258 -178,-1356 C -150,-1300 -118,-1248 -66,-1176 C -26,-1124 10,-1098 48,-1080 Z"
        fill={INK}
      />
      <path
        d="M46,-1076 C 127,-1175 188,-1258 210,-1356 C 182,-1300 150,-1248 98,-1176 C 58,-1124 22,-1098 -16,-1080 Z"
        fill={INK}
      />
    </g>
  );
};

// ----------------------------------------------------------------------------
// SHOT 2/3 figure — Ronin in a kasa, katana extended forward.
// ----------------------------------------------------------------------------
const KasaRonin: React.FC<{ walk?: number; reach?: number }> = ({
  walk = 0,
  reach = 1,
}) => {
  const sw = Math.sin(walk) * 12;
  return (
    <g>
      {/* legs */}
      <g transform={`rotate(${-sw} 0 -520)`}>
        <path d="M-20,-540 C -120,-440 -150,-230 -110,-20 L -40,-20 C -56,-230 -24,-420 40,-520 Z" fill={INK2} />
        <path d="M-120,-24 L-150,-20 -142,12 -36,12 -40,-24 Z" fill={INK2} />
      </g>
      <g transform={`rotate(${sw} 0 -520)`}>
        <path d="M24,-540 C 140,-440 156,-230 112,-20 L 44,-20 C 60,-230 28,-430 -28,-520 Z" fill={INK} />
        <path d="M110,-24 L160,-20 152,14 40,14 46,-24 Z" fill={INK} />
      </g>

      {/* kimono skirt + flapping hem */}
      <path d="M-96,-560 L96,-560 L150,-120 C 70,-150 -70,-150 -150,-120 Z" fill={INK} />

      {/* obi */}
      <path d="M-92,-580 L96,-580 L104,-540 L-100,-540 Z" fill="#240a06" />

      {/* torso leaning forward */}
      <path d="M-70,-900 C -40,-940 70,-948 104,-906 L 120,-560 L -96,-556 Z" fill={INK} />

      {/* back arm */}
      <path d="M-66,-892 C -120,-820 -120,-700 -96,-600 L -52,-612 C -74,-700 -84,-810 -30,-880 Z" fill={INK2} />

      {/* front arms reaching forward to grip the katana */}
      <path d="M40,-880 C 130,-820 220,-760 280,-742 L 280,-700 C 210,-710 120,-770 30,-840 Z" fill={INK} />

      {/* katana extended forward */}
      <g transform={`translate(280 -724) rotate(${-6})`}>
        <rect x={-80} y={-8} width={80} height={16} rx={5} fill="#1a0d08" />
        <rect x={-2} y={-16} width={8} height={32} rx={2} fill="#1a0d08" />
        <polygon points={`8,-6 ${300 * reach},-2 ${318 * reach},0 ${300 * reach},3 8,6`} fill="#160f0c" />
        <polygon points={`8,-6 ${300 * reach},-2 ${318 * reach},0 ${300 * reach},0.5 8,-4`} fill="#d8b878" opacity={0.5} />
      </g>

      {/* neck + head */}
      <rect x={-2} y={-960} width={40} height={70} fill={INK} />
      <circle cx={18} cy={-972} r={34} fill={INK} />

      {/* KASA — conical straw hat with a small topknot/feather */}
      <path d="M-110,-986 L150,-986 L20,-1086 Z" fill={INK} />
      <path d="M-120,-980 L160,-980 L150,-998 L-110,-998 Z" fill={INK} />
      <path d="M16,-1086 C 6,-1130 26,-1150 14,-1186 C 34,-1150 42,-1120 30,-1088 Z" fill={INK} />
    </g>
  );
};

// ----------------------------------------------------------------------------
// SHOT 4 figure — seen from behind, kasa + flowing robe, sword at the hip.
// ----------------------------------------------------------------------------
const BackRonin: React.FC<{ walk?: number }> = ({ walk = 0 }) => {
  const sw = Math.sin(walk) * 7;
  return (
    <g>
      {/* legs barely visible under the robe */}
      <g transform={`rotate(${-sw} 0 -500)`}>
        <path d="M-26,-520 L-60,-10 -16,-10 6,-520 Z" fill={INK2} />
      </g>
      <g transform={`rotate(${sw} 0 -500)`}>
        <path d="M26,-520 L70,-10 22,-10 -6,-520 Z" fill={INK} />
      </g>

      {/* long flowing robe (back), widening to the ground */}
      <path d="M-70,-880 C -40,-915 70,-915 96,-882 L 160,-120 C 70,-160 -90,-160 -176,-110 Z" fill={INK} />
      {/* center back seam */}
      <line x1={14} y1={-880} x2={14} y2={-150} stroke="#1c0a07" strokeWidth={4} />

      {/* shoulders */}
      <path d="M-86,-868 C -40,-908 80,-908 120,-866 L 110,-790 L -96,-792 Z" fill={INK} />

      {/* katana scabbard worn at the side, angled back */}
      <g transform="translate(120 -640) rotate(34)">
        <rect x={-10} y={-8} width={360} height={20} rx={9} fill={INK2} />
        <rect x={330} y={-7} width={70} height={18} rx={6} fill="#1a0d08" />
      </g>

      {/* neck + head */}
      <rect x={-12} y={-950} width={44} height={70} fill={INK} />
      <circle cx={10} cy={-958} r={36} fill={INK} />

      {/* KASA from behind (ellipse brim + cone) */}
      <ellipse cx={10} cy={-980} rx={140} ry={34} fill={INK} />
      <path d="M-120,-986 L140,-986 L10,-1092 Z" fill={INK} />
    </g>
  );
};

// ----------------------------------------------------------------------------
// Bare tree branch (shot 4 corner)
// ----------------------------------------------------------------------------
const Branch: React.FC = () => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={abs}>
    <g stroke={INK} fill="none" strokeLinecap="round">
      <path d="M1080,120 C 950,180 880,150 800,260" strokeWidth={10} />
      <path d="M880,180 C 860,120 870,80 900,40" strokeWidth={5} />
      <path d="M820,235 C 800,190 805,150 835,120" strokeWidth={4} />
      <path d="M950,165 C 960,120 990,100 1010,80" strokeWidth={4} />
      <path d="M800,260 C 770,250 740,255 715,235" strokeWidth={4} />
    </g>
  </svg>
);

// ----------------------------------------------------------------------------
// Cinematic helpers
// ----------------------------------------------------------------------------
const abs: React.CSSProperties = { position: "absolute", inset: 0 };

const Vignette: React.FC = () => (
  <AbsoluteFill
    style={{
      background:
        "radial-gradient(115% 80% at 50% 42%, rgba(0,0,0,0) 52%, rgba(0,0,0,0.6) 100%)",
      pointerEvents: "none",
    }}
  />
);

const Glow: React.FC<{ x: number; y: number; rx: number; ry: number }> = ({
  x,
  y,
  rx,
  ry,
}) => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={abs}>
    <defs>
      <radialGradient id={`rim${x}${y}`} cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#ffcf8c" stopOpacity={0.5} />
        <stop offset="100%" stopColor="#ffcf8c" stopOpacity={0} />
      </radialGradient>
    </defs>
    <ellipse cx={x} cy={y} rx={rx} ry={ry} fill={`url(#rim${x}${y})`} />
  </svg>
);

// Scene fader (uses local frame within its Sequence)
const Fade: React.FC<{ dur: number; fade?: number; children: React.ReactNode }> = ({
  dur,
  fade = 14,
  children,
}) => {
  const f = useCurrentFrame();
  const opacity = interpolate(f, [0, fade, dur - fade, dur], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill style={{ opacity, backgroundColor: "#0a0405" }}>
      {children}
    </AbsoluteFill>
  );
};

// ----------------------------------------------------------------------------
// SHOT 1 — The armored warrior rises on the hill
// ----------------------------------------------------------------------------
const Shot1: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const rise = interpolate(f, [6, 70], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  const riseY = interpolate(rise, [0, 1], [620, 0]);
  const cam = interpolate(f, [0, dur], [1.0, 1.12], {
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 0.5, 1),
  });
  const walk = f / 7;
  const feetX = 560;
  const feetY = 1430;
  const scale = 0.78;
  return (
    <Fade dur={dur}>
      <AbsoluteFill style={{ transform: `scale(${cam})`, transformOrigin: "50% 55%" }}>
        <Sky id="s1" top="#3a0c0a" mid="#b1260f" low="#f06a1e" />
        <Sun cx={540} cy={980} r={250} />
        <Glow x={feetX} y={920} rx={300} ry={520} />
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={abs}>
          <g transform={`translate(${feetX} ${feetY + riseY}) scale(${scale})`}>
            <ArmoredSamurai walk={walk} />
          </g>
        </svg>
        {/* hill + grass in front so he emerges from behind the crest */}
        <Grass baseY={1300} count={150} height={150} seed="g1" />
        <Vignette />
      </AbsoluteFill>
    </Fade>
  );
};

// ----------------------------------------------------------------------------
// SHOT 2 — The advance
// ----------------------------------------------------------------------------
const Shot2: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const advance = interpolate(f, [0, dur], [-120, 60], {
    easing: Easing.bezier(0.4, 0, 0.6, 1),
  });
  const cam = interpolate(f, [0, dur], [1.04, 1.14], { extrapolateRight: "clamp" });
  const walk = f / 5;
  const bob = -Math.abs(Math.sin(walk)) * 10;
  const feetX = 540 + advance;
  const feetY = 1500 + bob;
  return (
    <Fade dur={dur}>
      <AbsoluteFill style={{ transform: `scale(${cam})`, transformOrigin: "50% 55%" }}>
        <Sky id="s2" top="#54100a" mid="#d23b10" low="#ff8a2a" />
        <Sun cx={520} cy={1020} r={300} rays frame={f} />
        <Glow x={feetX} y={980} rx={340} ry={560} />
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={abs}>
          <g transform={`translate(${feetX} ${feetY}) scale(0.82)`}>
            <KasaRonin walk={walk} reach={1} />
          </g>
        </svg>
        <Grass baseY={1380} count={170} height={170} seed="g2" tip="#c2410c" />
        <Vignette />
      </AbsoluteFill>
    </Fade>
  );
};

// ----------------------------------------------------------------------------
// SHOT 3 — Determination (close-up + lens flare)
// ----------------------------------------------------------------------------
const Shot3: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const cam = interpolate(f, [0, dur], [1.18, 1.32], { extrapolateRight: "clamp" });
  const flare = interpolate(f, [10, 30, dur], [0, 0.5, 0.2], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const walk = f / 6;
  const feetX = 600;
  const feetY = 1560;
  return (
    <Fade dur={dur}>
      <AbsoluteFill style={{ transform: `scale(${cam})`, transformOrigin: "46% 52%" }}>
        <Sky id="s3" top="#5a0f08" mid="#e0480f" low="#ffa23a" />
        <Sun cx={430} cy={1080} r={360} rays frame={f} />
        <Glow x={feetX - 40} y={980} rx={360} ry={620} />
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={abs}>
          <g transform={`translate(${feetX} ${feetY}) scale(1.02)`}>
            <KasaRonin walk={walk} reach={1.08} />
          </g>
        </svg>
        <Grass baseY={1440} count={150} height={200} seed="g3" tip="#ffae52" />
        {/* lens flare streak from the sun */}
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={abs}>
          <ellipse cx={430} cy={1080} rx={520} ry={10} fill="#ffd79a" opacity={flare} />
          <circle cx={620} cy={780} r={26} fill="#ffe6b3" opacity={flare * 0.6} />
          <circle cx={720} cy={620} r={16} fill="#ffe6b3" opacity={flare * 0.5} />
        </svg>
        <Vignette />
      </AbsoluteFill>
    </Fade>
  );
};

// ----------------------------------------------------------------------------
// SHOT 4 — Into the rising sun (back view)
// ----------------------------------------------------------------------------
const Shot4: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const away = interpolate(f, [0, dur], [1.02, 0.84], {
    easing: Easing.bezier(0.4, 0, 0.6, 1),
  });
  const sink = interpolate(f, [0, dur], [0, -26]);
  const walk = f / 7;
  const bob = -Math.abs(Math.sin(walk)) * 7;
  return (
    <Fade dur={dur}>
      <AbsoluteFill>
        <Sky id="s4" top="#6a1208" mid="#e23a0d" low="#ff7a1c" />
        <Sun cx={300} cy={880} r={250} rays frame={f} />
        <Mountains />
        <Branch />
        <Glow x={560} y={1040} rx={260} ry={460} />
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={abs}>
          <g transform={`translate(${560} ${1500 + sink + bob}) scale(${0.74 * away})`}>
            <BackRonin walk={walk} />
          </g>
        </svg>
        {/* marshy foreground + reflection band */}
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={abs}>
          <rect x={0} y={1500} width={W} height={420} fill="#5a140a" opacity={0.5} />
          <ellipse cx={300} cy={1640} rx={200} ry={26} fill="#ff9a3c" opacity={0.25} />
        </svg>
        <Grass baseY={1470} count={120} height={150} seed="g4" tip="#ffae52" />
        <Vignette />
      </AbsoluteFill>
    </Fade>
  );
};

// ----------------------------------------------------------------------------
// Main — assemble the 4 shots with cross-fades
// ----------------------------------------------------------------------------
export const MyComposition: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#0a0405" }}>
      <Sequence from={0} durationInFrames={96} premountFor={20}>
        <Shot1 dur={96} />
      </Sequence>
      <Sequence from={84} durationInFrames={96} premountFor={20}>
        <Shot2 dur={96} />
      </Sequence>
      <Sequence from={168} durationInFrames={84} premountFor={20}>
        <Shot3 dur={84} />
      </Sequence>
      <Sequence from={240} durationInFrames={60} premountFor={20}>
        <Shot4 dur={60} />
      </Sequence>
    </AbsoluteFill>
  );
};
