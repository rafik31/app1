import React from "react";
import {
  AbsoluteFill,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
  Easing,
} from "remotion";

/**
 * "Le Samouraï" — a lone samurai rises from behind the hill (head first,
 * then his body), the Japanese rising sun blazing behind him, before
 * advancing with a determined stride, katana in hand.
 *
 * Everything is drawn procedurally with SVG — no external assets.
 */

const SKY_TOP = "#140a23";
const SKY_MID = "#7a1f12";
const SKY_LOW = "#e2541a";
const SUN_CORE = "#ffe08a";
const SUN_EDGE = "#f0531f";
const RAY_COLOR = "#f7693a";
const HILL_COLOR = "#0a0608";
const SILHOUETTE = "#050304";

const W = 1920;
const H = 1080;
const SUN_X = 960;

// -- Rising sun with rotating rays (rising-sun flag style) -------------------
const RisingSun: React.FC<{ frame: number; fps: number }> = ({ frame }) => {
  // The sun slowly climbs and the rays rotate slowly.
  const sunY = interpolate(frame, [0, 270], [760, 600], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.45, 0, 0.55, 1),
  });
  const rot = frame * 0.12;
  const pulse = 1 + Math.sin(frame / 18) * 0.012;

  const rays = Array.from({ length: 12 }, (_, i) => i * 30);

  return (
    <svg
      width={W}
      height={H}
      viewBox={`0 0 ${W} ${H}`}
      style={{ position: "absolute", inset: 0 }}
    >
      <defs>
        <radialGradient id="sunGrad" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={SUN_CORE} />
          <stop offset="45%" stopColor="#ffb347" />
          <stop offset="100%" stopColor={SUN_EDGE} />
        </radialGradient>
        <radialGradient id="sunGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffd27a" stopOpacity={0.55} />
          <stop offset="100%" stopColor="#ffd27a" stopOpacity={0} />
        </radialGradient>
      </defs>

      {/* Outer atmospheric glow */}
      <circle cx={SUN_X} cy={sunY} r={620} fill="url(#sunGlow)" />

      {/* Rotating rays */}
      <g transform={`translate(${SUN_X} ${sunY}) rotate(${rot})`}>
        {rays.map((a) => (
          <polygon
            key={a}
            points="0,0 -90,-1400 90,-1400"
            fill={RAY_COLOR}
            opacity={0.32}
            transform={`rotate(${a})`}
          />
        ))}
      </g>

      {/* Sun disc */}
      <circle
        cx={SUN_X}
        cy={sunY}
        r={300 * pulse}
        fill="url(#sunGrad)"
      />
    </svg>
  );
};

// -- The samurai silhouette (side profile, facing right) ---------------------
// Local origin = hip centre (0,0). Drawn ~520px tall, feet near y=240.
const Samurai: React.FC<{ swing: number; bob: number }> = ({ swing, bob }) => {
  return (
    <g transform={`translate(0 ${bob})`}>
      {/* BACK leg (drawn first, behind body) */}
      <g transform={`rotate(${-swing})`}>
        <polygon
          points="-14,0 12,0 6,140 -16,150"
          fill={SILHOUETTE}
          opacity={0.85}
        />
        <polygon points="-16,150 26,150 30,168 -16,168" fill={SILHOUETTE} opacity={0.85} />
      </g>

      {/* Hakama / lower kimono — flared skirt */}
      <polygon
        points="-46,-20 46,-20 70,120 -64,120"
        fill={SILHOUETTE}
      />

      {/* Torso leaning forward (determined) */}
      <polygon points="-34,-150 40,-160 50,-10 -46,-20" fill={SILHOUETTE} />

      {/* Sash (obi) accent */}
      <polygon points="-44,-26 48,-18 46,8 -46,2" fill="#1a0d09" />

      {/* Shoulder / collar */}
      <polygon points="-30,-156 46,-166 58,-128 -22,-120" fill={SILHOUETTE} />

      {/* Neck + head */}
      <rect x={6} y={-196} width={26} height={48} fill={SILHOUETTE} />
      <circle cx={26} cy={-208} r={30} fill={SILHOUETTE} />

      {/* Sugegasa — conical straw hat (iconic samurai/ronin) */}
      <polygon points="-30,-214 86,-214 30,-280" fill={SILHOUETTE} />
      <polygon points="-34,-210 90,-210 86,-224 -30,-224" fill={SILHOUETTE} />

      {/* BACK arm tucked at side */}
      <polygon points="-20,-150 4,-150 -14,-40 -36,-46" fill={SILHOUETTE} opacity={0.9} />

      {/* FRONT arm reaching to the katana grip */}
      <polygon points="34,-150 58,-150 96,-78 70,-66" fill={SILHOUETTE} />

      {/* Katana — handle, guard and long blade pointing forward */}
      <g transform="translate(86 -78) rotate(-14)">
        {/* handle (tsuka) behind the hand */}
        <rect x={-58} y={-7} width={58} height={14} rx={4} fill="#120a07" />
        {/* guard (tsuba) */}
        <rect x={-2} y={-13} width={8} height={26} rx={2} fill="#120a07" />
        {/* blade */}
        <polygon points="8,-6 250,-2 262,0 250,3 8,6" fill="#1c1411" />
        {/* faint edge highlight */}
        <polygon points="8,-6 250,-2 262,0 250,-1 8,-5" fill="#caa86a" opacity={0.5} />
      </g>

      {/* FRONT leg (drawn last, in front) */}
      <g transform={`rotate(${swing})`}>
        <polygon points="-14,0 12,0 18,140 -8,150" fill={SILHOUETTE} />
        <polygon points="-8,150 34,150 38,168 -8,168" fill={SILHOUETTE} />
      </g>
    </g>
  );
};

// -- Foreground hill (drawn ON TOP so the samurai emerges from behind) -------
const Hill: React.FC = () => (
  <svg
    width={W}
    height={H}
    viewBox={`0 0 ${W} ${H}`}
    style={{ position: "absolute", inset: 0 }}
  >
    <defs>
      <linearGradient id="hillGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#140a0c" />
        <stop offset="100%" stopColor={HILL_COLOR} />
      </linearGradient>
    </defs>
    <path
      d={`M0,${H} L0,760
         C 380,690 720,652 960,648
         C 1240,652 1560,700 ${W},766
         L ${W},${H} Z`}
      fill="url(#hillGrad)"
    />
    {/* a few grass blades on the crest for texture */}
    {Array.from({ length: 26 }, (_, i) => {
      const x = 120 + i * 66;
      const y = 660 - Math.sin(i) * 8;
      return (
        <path
          key={i}
          d={`M${x},${y} q4,-22 10,-30 q-2,16 -4,30`}
          fill={HILL_COLOR}
        />
      );
    })}
  </svg>
);

// -- Dust puffs kicked up while walking --------------------------------------
const Dust: React.FC<{ frame: number; baseX: number; baseY: number }> = ({
  frame,
  baseX,
  baseY,
}) => {
  const puffs = Array.from({ length: 5 }, (_, i) => {
    const life = ((frame * 1.3 + i * 14) % 70) / 70; // 0..1
    const o = Math.sin(life * Math.PI) * 0.28;
    const dx = -life * (60 + i * 18);
    const dy = -life * (30 + i * 6);
    const r = 8 + life * (26 + i * 4);
    return { o, dx, dy, r, key: i };
  });
  return (
    <svg
      width={W}
      height={H}
      viewBox={`0 0 ${W} ${H}`}
      style={{ position: "absolute", inset: 0 }}
    >
      {puffs.map((p) => (
        <circle
          key={p.key}
          cx={baseX + p.dx}
          cy={baseY + p.dy}
          r={p.r}
          fill="#2a1a14"
          opacity={p.o}
        />
      ))}
    </svg>
  );
};

export const MyComposition: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // --- Emergence: head first, then the body rises above the hill crest ---
  const RISE_START = 12;
  const RISE_END = 108;
  const rise = interpolate(frame, [RISE_START, RISE_END], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  // translateY: starts well below the crest (hidden by the hill), ends at rest.
  const riseY = interpolate(rise, [0, 1], [460, 0]);

  // --- Walk: begins as the rise finishes, then he advances ---
  const walkStart = 96;
  const walkT = Math.max(0, frame - walkStart);
  const walkAmt = interpolate(frame, [walkStart, walkStart + 24], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const swing = Math.sin(walkT / 5) * 22 * walkAmt;
  const bob = -Math.abs(Math.sin(walkT / 5)) * 9 * walkAmt;

  // Forward advance + slow cinematic push-in.
  const advanceX = interpolate(frame, [walkStart, 270], [0, 70], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.45, 0, 0.55, 1),
  });
  const camScale = interpolate(frame, [60, 270], [1, 1.12], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.45, 0, 0.55, 1),
  });

  // Where the samurai stands (hip pivot) on screen.
  const standX = SUN_X - 40 + advanceX;
  const standY = 700;
  const scale = 1.05;

  return (
    <AbsoluteFill style={{ backgroundColor: SKY_TOP }}>
      <AbsoluteFill
        style={{
          transform: `scale(${camScale})`,
          transformOrigin: "50% 62%",
        }}
      >
        {/* Sky gradient */}
        <AbsoluteFill
          style={{
            background: `linear-gradient(to bottom, ${SKY_TOP} 0%, ${SKY_MID} 52%, ${SKY_LOW} 78%, #f6a23a 100%)`,
          }}
        />

        {/* Rising sun + rays */}
        <RisingSun frame={frame} fps={fps} />

        {/* Soft warm separation glow behind the figure */}
        <svg
          width={W}
          height={H}
          viewBox={`0 0 ${W} ${H}`}
          style={{ position: "absolute", inset: 0 }}
        >
          <defs>
            <radialGradient id="rim" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#ffd9a0" stopOpacity={0.45} />
              <stop offset="100%" stopColor="#ffd9a0" stopOpacity={0} />
            </radialGradient>
          </defs>
          <ellipse cx={standX} cy={standY - 230} rx={260} ry={360} fill="url(#rim)" />
        </svg>

        {/* The samurai — emerges from behind the hill */}
        <svg
          width={W}
          height={H}
          viewBox={`0 0 ${W} ${H}`}
          style={{ position: "absolute", inset: 0 }}
        >
          <g transform={`translate(${standX} ${standY + riseY}) scale(${scale})`}>
            <Samurai swing={swing} bob={bob} />
          </g>
        </svg>

        {/* Foreground hill (occludes the lower body during the rise) */}
        <Hill />

        {/* Dust kicked up by the stride (only once walking) */}
        {walkAmt > 0.1 && (
          <Dust frame={frame} baseX={standX - 20} baseY={standY + 150} />
        )}

        {/* Vignette for a cinematic frame */}
        <AbsoluteFill
          style={{
            background:
              "radial-gradient(120% 90% at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)",
            pointerEvents: "none",
          }}
        />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
