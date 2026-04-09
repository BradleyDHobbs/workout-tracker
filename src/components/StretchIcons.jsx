// Simple SVG stick-figure illustrations for each stretch
// Inline SVGs — no external deps, instant loading

const S = { stroke: "#7c3aed", strokeWidth: 2.5, strokeLinecap: "round", strokeLinejoin: "round", fill: "none" };
const HEAD = { cx: 0, cy: 0, r: 4, fill: "#7c3aed" };

export function ChestDoorwayStretch() {
  return (
    <svg width="64" height="64" viewBox="-10 -10 80 80">
      {/* Doorframe */}
      <line x1="60" y1="0" x2="60" y2="60" stroke="#d1d5db" strokeWidth="3" />
      {/* Head */}
      <circle cx="35" cy="10" {...HEAD} />
      {/* Torso */}
      <line x1="35" y1="14" x2="35" y2="38" {...S} />
      {/* Arm on frame */}
      <path d="M35 20 L55 12 L60 20" {...S} />
      {/* Other arm */}
      <path d="M35 20 L18 28" {...S} />
      {/* Legs */}
      <line x1="35" y1="38" x2="25" y2="58" {...S} />
      <line x1="35" y1="38" x2="45" y2="58" {...S} />
    </svg>
  );
}

export function LatHangStretch() {
  return (
    <svg width="64" height="64" viewBox="-10 -5 80 75">
      {/* Bar */}
      <line x1="10" y1="2" x2="50" y2="2" stroke="#d1d5db" strokeWidth="3" />
      {/* Arms up */}
      <line x1="22" y1="2" x2="30" y2="16" {...S} />
      <line x1="38" y1="2" x2="30" y2="16" {...S} />
      {/* Head */}
      <circle cx="30" cy="22" {...HEAD} />
      {/* Torso */}
      <line x1="30" y1="26" x2="30" y2="48" {...S} />
      {/* Legs */}
      <line x1="30" y1="48" x2="24" y2="65" {...S} />
      <line x1="30" y1="48" x2="36" y2="65" {...S} />
    </svg>
  );
}

export function ShoulderCrossStretch() {
  return (
    <svg width="64" height="64" viewBox="-10 -10 80 80">
      <circle cx="30" cy="8" {...HEAD} />
      <line x1="30" y1="12" x2="30" y2="38" {...S} />
      {/* Arm across body */}
      <path d="M30 20 L8 22" {...S} />
      {/* Other arm pulling */}
      <path d="M30 24 L18 18" {...S} />
      <line x1="30" y1="38" x2="22" y2="58" {...S} />
      <line x1="30" y1="38" x2="38" y2="58" {...S} />
    </svg>
  );
}

export function OverheadTricepStretch() {
  return (
    <svg width="64" height="64" viewBox="-10 -10 80 80">
      <circle cx="30" cy="8" {...HEAD} />
      <line x1="30" y1="12" x2="30" y2="38" {...S} />
      {/* Arm overhead, bent behind head */}
      <path d="M30 20 L34 6 L28 18" {...S} />
      {/* Other arm pressing elbow */}
      <path d="M30 20 L38 8" {...S} />
      <line x1="30" y1="38" x2="22" y2="58" {...S} />
      <line x1="30" y1="38" x2="38" y2="58" {...S} />
    </svg>
  );
}

export function StandingQuadStretch() {
  return (
    <svg width="64" height="64" viewBox="-10 -10 80 80">
      <circle cx="30" cy="8" {...HEAD} />
      <line x1="30" y1="12" x2="30" y2="38" {...S} />
      {/* Arms - one out for balance */}
      <path d="M30 20 L14 24" {...S} />
      {/* Hand grabbing foot */}
      <path d="M30 22 L40 46" {...S} />
      {/* Standing leg */}
      <line x1="30" y1="38" x2="28" y2="58" {...S} />
      {/* Bent leg pulled back */}
      <path d="M30 38 L38 50 L40 42" {...S} />
    </svg>
  );
}

export function HipFlexorLungeStretch() {
  return (
    <svg width="64" height="64" viewBox="-10 -5 80 70">
      <circle cx="30" cy="8" {...HEAD} />
      <line x1="30" y1="12" x2="30" y2="36" {...S} />
      {/* Arms on hips */}
      <path d="M30 22 L22 30" {...S} />
      <path d="M30 22 L38 30" {...S} />
      {/* Front leg - bent 90 */}
      <path d="M30 36 L18 48 L18 60" {...S} />
      {/* Back leg - extended, knee on ground */}
      <path d="M30 36 L48 46 L54 60" {...S} />
      {/* Ground */}
      <line x1="8" y1="60" x2="58" y2="60" stroke="#d1d5db" strokeWidth="1.5" />
    </svg>
  );
}

export function HamstringTouchStretch() {
  return (
    <svg width="64" height="64" viewBox="-10 -5 80 70">
      {/* Bent over figure */}
      <circle cx="18" cy="16" {...HEAD} />
      {/* Torso bent forward */}
      <path d="M22 18 L42 30" {...S} />
      {/* Arms reaching down */}
      <path d="M22 20 L14 40" {...S} />
      <path d="M24 22 L16 42" {...S} />
      {/* Legs straight */}
      <line x1="42" y1="30" x2="36" y2="55" {...S} />
      <line x1="42" y1="30" x2="48" y2="55" {...S} />
      {/* Ground */}
      <line x1="8" y1="56" x2="55" y2="56" stroke="#d1d5db" strokeWidth="1.5" />
    </svg>
  );
}

export function PigeonStretch() {
  return (
    <svg width="64" height="64" viewBox="-5 -5 70 70">
      <circle cx="15" cy="14" {...HEAD} />
      {/* Torso leaning forward */}
      <path d="M17 18 L30 32" {...S} />
      {/* Arms extended forward */}
      <path d="M17 20 L6 30" {...S} />
      <path d="M18 22 L8 32" {...S} />
      {/* Front leg tucked under */}
      <path d="M30 32 L18 42 L30 44" {...S} />
      {/* Back leg extended */}
      <path d="M30 32 L55 38 L60 42" {...S} />
      {/* Ground */}
      <line x1="2" y1="46" x2="62" y2="46" stroke="#d1d5db" strokeWidth="1.5" />
    </svg>
  );
}

export function CatCowStretch() {
  return (
    <svg width="64" height="64" viewBox="-5 -5 70 70">
      {/* All fours - arched back */}
      <circle cx="14" cy="16" {...HEAD} />
      {/* Spine curved up */}
      <path d="M18 18 C25 8, 35 8, 44 18" {...S} />
      {/* Arms down */}
      <line x1="22" y1="14" x2="20" y2="36" {...S} />
      {/* Legs */}
      <line x1="40" y1="14" x2="42" y2="36" {...S} />
      {/* Ground */}
      <line x1="8" y1="38" x2="55" y2="38" stroke="#d1d5db" strokeWidth="1.5" />
      {/* Arrow showing motion */}
      <path d="M30 6 L30 12" stroke="#d97706" strokeWidth="1.5" fill="none" markerEnd="" />
      <path d="M30 24 L30 30" stroke="#d97706" strokeWidth="1.5" fill="none" />
      <text x="50" y="8" fontSize="8" fill="#d97706">↕</text>
    </svg>
  );
}

export function ChildPoseStretch() {
  return (
    <svg width="64" height="64" viewBox="-5 0 70 60">
      {/* Compact ball shape */}
      <circle cx="42" cy="18" {...HEAD} />
      {/* Arms extended forward */}
      <path d="M38 20 L10 28" {...S} />
      <path d="M38 22 L10 32" {...S} />
      {/* Torso curled */}
      <path d="M42 22 L46 34" {...S} />
      {/* Legs tucked */}
      <path d="M46 34 L52 28 L52 34" {...S} />
      {/* Ground */}
      <line x1="4" y1="36" x2="58" y2="36" stroke="#d1d5db" strokeWidth="1.5" />
    </svg>
  );
}

export function SeatedTwistStretch() {
  return (
    <svg width="64" height="64" viewBox="-5 -5 70 70">
      <circle cx="30" cy="8" {...HEAD} />
      {/* Torso with twist indication */}
      <line x1="30" y1="12" x2="30" y2="34" {...S} />
      {/* Arm across - twisting */}
      <path d="M30 20 L18 28" {...S} />
      {/* Arm behind */}
      <path d="M30 22 L42 30" {...S} />
      {/* Seated legs */}
      <path d="M30 34 L16 44 L16 34" {...S} />
      <path d="M30 34 L42 48" {...S} />
      {/* Twist arrow */}
      <path d="M36 14 A8 8 0 0 1 24 14" stroke="#d97706" strokeWidth="1.5" fill="none" />
      {/* Ground */}
      <line x1="8" y1="50" x2="55" y2="50" stroke="#d1d5db" strokeWidth="1.5" />
    </svg>
  );
}

export function CalfWallStretch() {
  return (
    <svg width="64" height="64" viewBox="-5 -5 70 70">
      {/* Wall */}
      <line x1="8" y1="0" x2="8" y2="56" stroke="#d1d5db" strokeWidth="3" />
      <circle cx="22" cy="10" {...HEAD} />
      <line x1="22" y1="14" x2="26" y2="34" {...S} />
      {/* Arms on wall */}
      <path d="M24 20 L8 16" {...S} />
      <path d="M24 24 L8 22" {...S} />
      {/* Front leg bent */}
      <path d="M26 34 L18 48 L18 56" {...S} />
      {/* Back leg straight */}
      <path d="M26 34 L44 48 L44 56" {...S} />
      {/* Ground */}
      <line x1="4" y1="56" x2="52" y2="56" stroke="#d1d5db" strokeWidth="1.5" />
    </svg>
  );
}

export function ShoulderBehindStretch() {
  return (
    <svg width="64" height="64" viewBox="-10 -10 80 80">
      <circle cx="30" cy="8" {...HEAD} />
      <line x1="30" y1="12" x2="30" y2="38" {...S} />
      {/* Arms behind back, clasped */}
      <path d="M30 22 L36 32 L30 38" {...S} />
      <path d="M30 22 L24 32 L30 38" {...S} />
      {/* Chest open arrows */}
      <path d="M24 18 L18 16" stroke="#d97706" strokeWidth="1.5" fill="none" />
      <path d="M36 18 L42 16" stroke="#d97706" strokeWidth="1.5" fill="none" />
      <line x1="30" y1="38" x2="22" y2="58" {...S} />
      <line x1="30" y1="38" x2="38" y2="58" {...S} />
    </svg>
  );
}

export function WristStretch() {
  return (
    <svg width="64" height="64" viewBox="-5 -5 70 70">
      {/* Just the arm and hand detail */}
      {/* Forearm */}
      <line x1="8" y1="30" x2="36" y2="30" {...S} strokeWidth="3" />
      {/* Hand being pulled back */}
      <path d="M36 30 L44 18" {...S} strokeWidth="2.5" />
      {/* Fingers */}
      <path d="M44 18 L46 14" {...S} strokeWidth="2" />
      <path d="M44 18 L48 16" {...S} strokeWidth="2" />
      {/* Other hand pulling */}
      <path d="M42 20 L50 26 L44 30" {...S} strokeWidth="2" />
      {/* Arrow */}
      <path d="M40 22 L38 16" stroke="#d97706" strokeWidth="1.5" fill="none" />
    </svg>
  );
}

export function NeckTiltStretch() {
  return (
    <svg width="64" height="64" viewBox="-10 -10 80 80">
      {/* Head tilted */}
      <circle cx="24" cy="10" {...HEAD} r="5" />
      {/* Neck tilted */}
      <path d="M26 14 L30 22" {...S} />
      <line x1="30" y1="22" x2="30" y2="42" {...S} />
      {/* Hand on head pressing */}
      <path d="M30 24 L20 10" {...S} />
      {/* Other arm down */}
      <path d="M30 26 L42 36" {...S} />
      {/* Shoulders */}
      <line x1="20" y1="24" x2="40" y2="24" {...S} strokeWidth="2" />
      <line x1="30" y1="42" x2="22" y2="58" {...S} />
      <line x1="30" y1="42" x2="38" y2="58" {...S} />
      {/* Arrow showing tilt */}
      <path d="M18 4 L14 8" stroke="#d97706" strokeWidth="1.5" fill="none" />
    </svg>
  );
}

// Map stretch IDs to their SVG components
const STRETCH_SVG_MAP = {
  chest_doorway: ChestDoorwayStretch,
  lat_hang: LatHangStretch,
  shoulder_cross: ShoulderCrossStretch,
  overhead_tricep: OverheadTricepStretch,
  standing_quad: StandingQuadStretch,
  hip_flexor_lunge: HipFlexorLungeStretch,
  hamstring_toe_touch: HamstringTouchStretch,
  pigeon_stretch: PigeonStretch,
  cat_cow: CatCowStretch,
  child_pose: ChildPoseStretch,
  seated_twist: SeatedTwistStretch,
  calf_wall: CalfWallStretch,
  shoulder_behind: ShoulderBehindStretch,
  wrist_flexor: WristStretch,
  neck_tilt: NeckTiltStretch,
};

export default function StretchIcon({ stretchId }) {
  const Component = STRETCH_SVG_MAP[stretchId];
  if (!Component) return null;
  return <Component />;
}
