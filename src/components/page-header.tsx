import { cn } from "@/lib/utils";

/**
 * The top of a page or trip section: a title, one friendly line about what's here, and the page's
 * actions. The main action always sits at the end; on phones actions wrap under the title.
 */
export function PageHeader({
  title,
  description,
  icon,
  actions,
  as: Heading = "h1",
  className,
}: {
  title: React.ReactNode;
  description?: React.ReactNode;
  icon?: React.ReactNode;
  actions?: React.ReactNode;
  as?: "h1" | "h2";
  className?: string;
}) {
  return (
    <header className={cn("flex flex-wrap items-end justify-between gap-x-4 gap-y-3", className)}>
      <div className="flex min-w-0 items-center gap-3">
        {icon ? (
          <span className="atmo-chip grid size-11 shrink-0 place-items-center rounded-2xl [&_svg]:size-5 [&_svg]:text-atmo-tint">
            {icon}
          </span>
        ) : null}
        <div className="min-w-0">
          <Heading
            className={cn(
              "font-heading font-semibold tracking-tight text-balance",
              Heading === "h1" ? "text-2xl sm:text-3xl" : "text-xl sm:text-2xl",
            )}
          >
            {title}
          </Heading>
          {description ? <p className="mt-0.5 text-sm text-pretty text-muted-foreground sm:text-base">{description}</p> : null}
        </div>
      </div>
      {actions ? <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto sm:justify-end">{actions}</div> : null}
    </header>
  );
}

/** A heading inside a page, with an optional action at the end. */
export function SectionHeading({
  title,
  description,
  actions,
  className,
}: {
  title: React.ReactNode;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-wrap items-center justify-between gap-x-3 gap-y-2", className)}>
      <div className="min-w-0">
        <h2 className="font-heading text-lg font-semibold tracking-tight">{title}</h2>
        {description ? <p className="text-sm text-muted-foreground">{description}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  );
}
