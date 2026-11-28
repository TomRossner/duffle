import type { Season } from "@/lib/season";
import { cn } from "@/lib/utils";

/**
 * A small landscape for a season: snowy peaks, a summer sea, autumn hills or a spring meadow.
 * Painted with the --scene-* colors of the nearest [data-season], so it follows light and dark mode.
 * Purely decorative: hidden from screen readers, and its motion stops under reduced motion.
 */
export function SeasonArt({
  season,
  className,
  animated = true,
  sun = true,
}: {
  season: Season;
  className?: string;
  animated?: boolean;
  sun?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 600 240"
      preserveAspectRatio="xMidYMax slice"
      className={cn("pointer-events-none select-none", className)}
      data-season={season}
      aria-hidden
      focusable="false"
    >
      {sun ? <Sun season={season} /> : null}
      <Clouds animated={animated} season={season} />
      {season === "winter" ? <Winter /> : null}
      {season === "summer" ? <Summer animated={animated} /> : null}
      {season === "autumn" ? <Autumn /> : null}
      {season === "spring" ? <Spring /> : null}
      {animated ? <Particles season={season} /> : null}
    </svg>
  );
}

function Sun({ season }: { season: Season }) {
  const cx = season === "summer" ? 470 : 455;
  const cy = season === "summer" ? 70 : 64;
  return (
    <g>
      <circle cx={cx} cy={cy} r="58" fill="var(--scene-sun)" opacity="0.28" />
      <circle cx={cx} cy={cy} r="38" fill="var(--scene-sun)" opacity="0.5" />
      <circle cx={cx} cy={cy} r="26" fill="var(--scene-sun)" />
    </g>
  );
}

function Cloud({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} fill="white" opacity="0.75">
      <ellipse cx="0" cy="0" rx="34" ry="12" />
      <ellipse cx="-14" cy="-8" rx="16" ry="12" />
      <ellipse cx="10" cy="-11" rx="20" ry="15" />
    </g>
  );
}

function Clouds({ animated, season }: { animated: boolean; season: Season }) {
  const drift = (seconds: number, delay: number) =>
    animated ? { animation: `scene-cloud ${seconds}s linear ${delay}s infinite` } : undefined;
  return (
    <g className="dark:opacity-30" opacity={season === "winter" ? 0.9 : 1}>
      <g style={drift(70, -20)}>
        <Cloud x={120} y={56} />
      </g>
      <g style={drift(95, -60)}>
        <Cloud x={300} y={38} scale={0.7} />
      </g>
    </g>
  );
}

type Point = readonly [number, number];
const lerp = (a: Point, b: Point, t: number): Point => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

/**
 * Snow on a peak: it hugs both slopes down to `depth` of the way to the foot,
 * ends in a soft wavy edge and has a lightly shaded right-hand face.
 */
function SnowCap({ peak, left, right, depth = 0.3 }: { peak: Point; left: Point; right: Point; depth?: number }) {
  const a = lerp(peak, left, depth);
  const b = lerp(peak, right, depth * 0.9);
  const s1 = lerp(a, b, 1 / 3);
  const s2 = lerp(a, b, 2 / 3);
  const dip = Math.max(4, (b[0] - a[0]) * 0.12);
  const c1 = lerp(a, s1, 0.5);
  const edge = `M${a[0]} ${a[1]} Q${c1[0]} ${c1[1] + dip} ${s1[0]} ${s1[1]} T${s2[0]} ${s2[1]} T${b[0]} ${b[1]}`;
  const foot = lerp(s1, s2, 0.6);
  return (
    <g>
      <path d={`M${peak[0]} ${peak[1]} L${a[0]} ${a[1]} ${edge.slice(edge.indexOf("Q"))} Z`} fill="var(--scene-dot)" />
      <path d={`M${peak[0]} ${peak[1]} L${b[0]} ${b[1]} L${foot[0]} ${foot[1] + dip * 0.4} Z`} fill="var(--scene-dot-2)" opacity="0.75" />
    </g>
  );
}

function Winter() {
  return (
    <g>
      <path d="M0 180 L70 128 L120 152 L200 95 L270 145 L330 118 L420 160 L500 108 L600 155 V240 H0Z" fill="var(--scene-far)" />
      <SnowCap peak={[200, 95]} left={[120, 152]} right={[270, 145]} />
      <SnowCap peak={[500, 108]} left={[420, 160]} right={[600, 155]} />
      <path d="M0 205 L90 158 L150 186 L240 138 L320 190 L400 152 L470 182 L540 146 L600 172 V240 H0Z" fill="var(--scene-mid)" />
      <SnowCap peak={[240, 138]} left={[150, 186]} right={[320, 190]} depth={0.26} />
      <SnowCap peak={[540, 146]} left={[470, 182]} right={[600, 172]} depth={0.28} />
      <path d="M0 240 V205 Q150 175 300 200 T600 195 V240Z" fill="var(--scene-near)" />
      {/* Pines stand behind the snow line, so their feet sink into the drift. */}
      <Pine x={404} base={228} h={42} />
      <Pine x={431} base={228} h={56} />
      <Pine x={466} base={228} h={38} />
      <Pine x={494} base={228} h={50} />
      <Pine x={522} base={227} h={34} />
      <path d="M0 240 V222 Q160 205 320 220 T600 215 V240Z" fill="var(--scene-dot)" opacity="0.92" />
    </g>
  );
}

/** A snowy pine: three stacked tiers on a short trunk, with snow resting on each tier. */
function Pine({ x, base, h }: { x: number; base: number; h: number }) {
  const tiers = [
    { bottom: base - h * 0.24, apex: base - h * 0.64, half: h * 0.3 },
    { bottom: base - h * 0.4, apex: base - h * 0.84, half: h * 0.23 },
    { bottom: base - h * 0.62, apex: base - h, half: h * 0.16 },
  ];
  const trunk = Math.max(2.5, h * 0.09);
  return (
    <g>
      <rect
        x={x - trunk / 2}
        y={base - h * 0.3}
        width={trunk}
        height={h * 0.3}
        fill="var(--scene-trunk)"
      />
      {tiers.map((tier, i) => {
        const height = tier.bottom - tier.apex;
        // Snow covers the top third of each tier and ends in a gentle scallop.
        const sy = tier.apex + height * 0.38;
        const sx = tier.half * 0.38;
        return (
          <g key={i}>
            <path
              d={`M${x} ${tier.apex} L${x + tier.half} ${tier.bottom} Q${x} ${tier.bottom + h * 0.05} ${x - tier.half} ${tier.bottom}Z`}
              fill="var(--scene-pine)"
            />
            <path
              d={`M${x} ${tier.apex} L${x + sx} ${sy} Q${x + sx * 0.5} ${sy + h * 0.035} ${x} ${sy - h * 0.005} Q${x - sx * 0.5} ${sy + h * 0.035} ${x - sx} ${sy}Z`}
              fill="var(--scene-dot)"
              opacity="0.95"
            />
          </g>
        );
      })}
    </g>
  );
}

function Summer({ animated }: { animated: boolean }) {
  const sway = (seconds: number) =>
    animated ? { animation: `scene-sway ${seconds}s ease-in-out infinite alternate` } : undefined;
  return (
    <g>
      <path d="M0 160 Q150 150 300 158 T600 152 V240 H0Z" fill="var(--scene-far)" />
      <g style={sway(6)}>
        <path d="M-20 182 Q60 170 140 182 T300 182 T460 182 T620 182 V240 H-20Z" fill="var(--scene-mid)" />
      </g>
      {/* a little sailboat */}
      <g transform="translate(150 150)">
        <path d="M0 18 H34 L28 26 H6Z" fill="var(--scene-near)" />
        <path d="M17 16 V-14 L34 14Z" fill="var(--scene-dot)" />
        <path d="M15 16 V-6 L3 14Z" fill="var(--scene-dot-2)" />
      </g>
      <g style={sway(8)}>
        <path d="M-30 208 Q50 196 130 208 T290 208 T450 208 T610 208 V240 H-30Z" fill="var(--scene-near)" />
      </g>
      {/* sand */}
      <path d="M380 240 Q470 214 600 218 V240Z" fill="var(--scene-sun)" opacity="0.55" />
    </g>
  );
}

/** A broadleaf tree standing on the ground at `base`: a tapered trunk under a lumpy, leafy crown. */
function Tree({ x, base, r }: { x: number; base: number; r: number }) {
  const w = Math.max(2, r * 0.17);
  const top = base - r * 1.25;
  const cy = top - r * 0.55;
  return (
    <g>
      <ellipse cx={x} cy={base} rx={r * 0.8} ry={r * 0.13} fill="var(--scene-near)" opacity="0.45" />
      <path
        d={`M${x - w} ${base} L${x - w * 0.5} ${top} L${x + w * 0.5} ${top} L${x + w} ${base}Z`}
        style={{ fill: "color-mix(in oklch, var(--scene-near) 60%, black)" }}
      />
      <g fill="var(--scene-dot)">
        <circle cx={x} cy={cy - r * 0.4} r={r * 0.72} />
        <circle cx={x - r * 0.6} cy={cy + r * 0.12} r={r * 0.58} />
        <circle cx={x + r * 0.6} cy={cy + r * 0.08} r={r * 0.62} />
        <circle cx={x} cy={cy + r * 0.3} r={r * 0.62} />
      </g>
      <circle cx={x - r * 0.3} cy={cy - r * 0.55} r={r * 0.34} fill="var(--scene-dot-2)" opacity="0.85" />
      <circle cx={x + r * 0.5} cy={cy - r * 0.05} r={r * 0.22} fill="var(--scene-dot-2)" opacity="0.6" />
    </g>
  );
}

function Autumn() {
  return (
    <g>
      <path d="M0 175 Q120 130 250 160 T600 140 V240 H0Z" fill="var(--scene-far)" />
      <path d="M0 200 Q140 160 300 190 T600 175 V240 H0Z" fill="var(--scene-mid)" />
      <Tree x={398} base={202} r={10} />
      <Tree x={428} base={201} r={13} />
      <Tree x={466} base={200} r={16} />
      <Tree x={503} base={199} r={11} />
      <path d="M0 240 V215 Q170 195 330 214 T600 205 V240Z" fill="var(--scene-near)" />
    </g>
  );
}

function Spring() {
  const flowers = [60, 130, 210, 380, 450, 540];
  return (
    <g>
      <path d="M0 180 Q140 140 290 170 T600 150 V240 H0Z" fill="var(--scene-far)" />
      <path d="M0 205 Q160 170 320 198 T600 185 V240 H0Z" fill="var(--scene-mid)" />
      <Tree x={480} base={207} r={15} />
      <path d="M0 240 V218 Q170 200 330 216 T600 210 V240Z" fill="var(--scene-near)" />
      {flowers.map((x, i) => (
        <g key={x} transform={`translate(${x} ${222 + (i % 3) * 5})`}>
          <circle r="3.5" fill="var(--scene-dot)" />
          <circle r="1.4" fill="var(--scene-sun)" />
        </g>
      ))}
    </g>
  );
}

/** Snowflakes, drifting leaves, petals or sparkles on the water. */
function Particles({ season }: { season: Season }) {
  const spots = [
    [40, 0, 0], [110, 20, 3.2], [190, 4, 6.1], [260, 12, 1.4], [340, 2, 4.4],
    [410, 18, 7.3], [480, 6, 2.2], [550, 14, 5.4], [80, 30, 8.2], [300, 26, 9.1],
  ] as const;
  if (season === "summer") {
    return (
      <g>
        {spots.slice(0, 6).map(([x, , delay], i) => (
          <circle
            key={i}
            cx={x + 20}
            cy={176 + (i % 3) * 14}
            r="1.8"
            fill="var(--scene-dot)"
            style={{ animation: `scene-twinkle 3.2s ease-in-out ${delay / 2}s infinite` }}
          />
        ))}
      </g>
    );
  }
  return (
    <g>
      {spots.map(([x, y, delay], i) => (
        <g key={i} style={{ animation: `scene-fall ${9 + (i % 4)}s linear ${delay}s infinite`, opacity: 0 }}>
          {season === "winter" ? (
            <circle cx={x} cy={y} r={i % 3 === 0 ? 2.6 : 1.8} fill="var(--scene-dot)" />
          ) : (
            <ellipse
              cx={x}
              cy={y}
              rx={season === "autumn" ? 4 : 3}
              ry={season === "autumn" ? 2 : 1.8}
              fill={i % 2 ? "var(--scene-dot)" : "var(--scene-dot-2)"}
            />
          )}
        </g>
      ))}
    </g>
  );
}
