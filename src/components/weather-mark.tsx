import {
  Cloud,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSun,
  Snowflake,
  Sun,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

export const WEATHER_LOOK: Record<string, { icon: LucideIcon; panel: string; chip: string }> = {
  // Warm for sun; the blues are kept for rain and snow.
  Clear: { icon: Sun, panel: "tone-amber", chip: "bg-amber-400 text-amber-950" },
  Cloudy: { icon: Cloud, panel: "tone-slate", chip: "bg-slate-500 text-white" },
  Fog: { icon: CloudFog, panel: "tone-zinc", chip: "bg-zinc-500 text-white" },
  Rain: { icon: CloudRain, panel: "tone-blue", chip: "bg-blue-600 text-white" },
  Snow: { icon: Snowflake, panel: "tone-cyan", chip: "bg-cyan-500 text-cyan-950" },
  Thunderstorm: { icon: CloudLightning, panel: "tone-violet", chip: "bg-violet-600 text-white" },
  Mixed: { icon: CloudSun, panel: "tone-muted", chip: "bg-muted-foreground text-background" },
};

export function weatherLook(condition: string) {
  return WEATHER_LOOK[condition] ?? WEATHER_LOOK.Mixed;
}

export function WeatherMark({ condition, className }: { condition: string; className?: string }) {
  const style = weatherLook(condition);
  const Icon = style.icon;
  return (
    <span className={cn("inline-flex size-7 shrink-0 items-center justify-center rounded-full", style.chip, className)}>
      <Icon className="size-4" aria-hidden />
    </span>
  );
}
