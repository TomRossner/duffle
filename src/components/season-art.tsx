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

function Winter() {
  return (
    <g>
      <path d="M0 170 L70 110 L120 140 L200 70 L270 130 L330 95 L420 150 L500 90 L600 145 V240 H0Z" fill="var(--scene-far)" />
      {/* snow caps on the far range */}
      <path d="M200 70 L178 90 L192 88 L202 96 L212 86 L226 92Z M500 90 L482 106 L496 104 L506 110 L516 102 L526 106Z" fill="var(--scene-dot)" opacity="0.95" />
      <path d="M0 200 L90 140 L150 175 L240 115 L320 180 L400 135 L470 170 L540 128 L600 160 V240 H0Z" fill="var(--scene-mid)" />
      <path d="M240 115 L220 132 L234 130 L244 138 L254 128 L266 134Z M400 135 L384 150 L396 148 L404 154 L414 146 L424 150Z" fill="var(--scene-dot)" />
      <path d="M0 240 V205 Q150 175 300 200 T600 195 V240Z" fill="var(--scene-near)" />
      <path d="M0 240 V222 Q160 205 320 220 T600 215 V240Z" fill="var(--scene-dot)" opacity="0.85" />
      {/* a few pines */}
      {[470, 496, 540, 566].map((x, i) => (
        <path key={x} d={`M${x} ${212 - (i % 2) * 6} l12 -34 l12 34Z`} fill="var(--scene-near)" opacity="0.9" />
      ))}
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

function Tree({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <g>
      <rect x={x - 1.5} y={y} width="3" height={r * 1.1} rx="1.5" fill="var(--scene-near)" opacity="0.8" />
      <circle cx={x} cy={y} r={r} fill="var(--scene-dot)" />
      <circle cx={x - r * 0.35} cy={y - r * 0.3} r={r * 0.55} fill="var(--scene-dot-2)" opacity="0.8" />
    </g>
  );
}

function Autumn() {
  return (
    <g>
      <path d="M0 175 Q120 130 250 160 T600 140 V240 H0Z" fill="var(--scene-far)" />
      <path d="M0 200 Q140 160 300 190 T600 175 V240 H0Z" fill="var(--scene-mid)" />
      <Tree x={400} y={170} r={11} />
      <Tree x={430} y={164} r={15} />
      <Tree x={470} y={160} r={18} />
      <Tree x={505} y={170} r={12} />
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
      <Tree x={480} y={160} r={17} />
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
