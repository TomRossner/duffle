import { cn } from "@/lib/utils";

/**
 * Small animated weather scenes, one per condition, drawn on a 64×64 grid. Colours and motion live in
 * globals.css (`.wx-art`). With `animate="hover"` the scene holds still until a surrounding `.group` is
 * hovered or focused; reduced motion keeps every scene still.
 */

/** A puffy cloud resting on y = 46, about 36 wide. */
const CLOUD = "M20 46H46A9 9 0 0 0 46.5 28A13 13 0 0 0 21.5 26A10 10 0 0 0 20 46Z";

function Sun({ x = 32, y = 32, r = 11 }: { x?: number; y?: number; r?: number }) {
  const rays = Array.from({ length: 8 }, (_, index) => {
    const angle = (index * Math.PI) / 4;
    const inner = r + 4.5;
    const outer = r + 9;
    return (
      <line
        key={index}
        x1={x + Math.cos(angle) * inner}
        y1={y + Math.sin(angle) * inner}
        x2={x + Math.cos(angle) * outer}
        y2={y + Math.sin(angle) * outer}
      />
    );
  });
  return (
    <g>
      <circle className="wx-glow" cx={x} cy={y} r={r + 3.5} />
      <g className="wx-rays">{rays}</g>
      <circle className="wx-sun" cx={x} cy={y} r={r} />
    </g>
  );
}

function Cloud({
  transform,
  tone = "light",
  drift = "a",
}: {
  transform?: string;
  tone?: "light" | "back" | "storm";
  drift?: "a" | "b";
}) {
  return (
    <g transform={transform}>
      <path className={cn("wx-cloud", `wx-cloud-${tone}`, `wx-drift-${drift}`)} d={CLOUD} />
    </g>
  );
}

/** Falling marks under a cloud: rain lines or snowflakes, each with its own moment in the fall. */
function Fall({ kind, xs }: { kind: "rain" | "snow"; xs: number[] }) {
  return (
    <g>
      {xs.map((x, index) =>
        kind === "rain" ? (
          <line key={x} className="wx-drop" style={{ animationDelay: `${-index * 0.45}s` }} x1={x} y1={50} x2={x - 1.5} y2={55} />
        ) : (
          <circle key={x} className="wx-flake" style={{ animationDelay: `${-index * 0.8}s` }} cx={x} cy={52} r={2.4} />
        ),
      )}
    </g>
  );
}

function Scene({ condition }: { condition: string }) {
  switch (condition) {
    case "Clear":
      return <Sun />;
    case "Cloudy":
      return (
        <>
          <Cloud transform="translate(9 -9) scale(0.8)" tone="back" drift="b" />
          <Cloud transform="translate(-2 4)" />
        </>
      );
    case "Fog":
      return (
        <>
          <Cloud transform="translate(0 -8) scale(0.95)" tone="back" />
          <g className="wx-fog">
            <line className="wx-fog-a" x1={14} y1={46} x2={44} y2={46} />
            <line className="wx-fog-b" x1={22} y1={52} x2={50} y2={52} />
            <line className="wx-fog-a" x1={16} y1={58} x2={40} y2={58} />
          </g>
        </>
      );
    case "Rain":
      return (
        <>
          <Cloud transform="translate(0 -6)" tone="storm" />
          <Fall kind="rain" xs={[24, 32, 40]} />
        </>
      );
    case "Snow":
      return (
        <>
          <Cloud transform="translate(0 -6)" />
          <Fall kind="snow" xs={[23, 32, 41]} />
        </>
      );
    case "Thunderstorm":
      return (
        <>
          <Cloud transform="translate(0 -6)" tone="storm" />
          <path className="wx-bolt" d="M33 40L26 51H32L29 60L39 47H33L36 40Z" />
          <Fall kind="rain" xs={[22, 43]} />
        </>
      );
    default:
      // Mixed: sun behind a passing cloud.
      return (
        <>
          <Sun x={24} y={24} r={8.5} />
          <Cloud transform="translate(6 8) scale(0.92)" />
        </>
      );
  }
}

export function WeatherArt({
  condition,
  animate = "always",
  className,
}: {
  condition: string;
  animate?: "always" | "hover";
  className?: string;
}) {
  return (
    <svg viewBox="0 0 64 64" className={cn("wx-art shrink-0", className)} data-animate={animate} aria-hidden>
      <Scene condition={condition} />
    </svg>
  );
}
