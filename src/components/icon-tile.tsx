import { cn } from "@/lib/utils";

const sizes = {
  sm: "size-8 rounded-xl [&_svg]:size-4",
  md: "size-10 rounded-2xl [&_svg]:size-5",
  lg: "size-12 rounded-2xl [&_svg]:size-6",
} as const;

/** A rounded, tinted square holding an icon. `tone` is a tone-* class (or any background classes). */
export function IconTile({
  children,
  tone = "bg-secondary text-primary",
  size = "md",
  className,
}: {
  children: React.ReactNode;
  tone?: string;
  size?: keyof typeof sizes;
  className?: string;
}) {
  return (
    <span className={cn("grid shrink-0 place-items-center", sizes[size], tone, className)} aria-hidden>
      {children}
    </span>
  );
}
