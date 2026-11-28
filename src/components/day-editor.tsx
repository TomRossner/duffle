"use client";

import { Dialog } from "@base-ui/react/dialog";
import { Menu } from "@base-ui/react/menu";
import { CalendarCheck, EllipsisVertical, Pencil, Trash2, X } from "lucide-react";
import { useCallback, useState } from "react";
import { useLocale, useT } from "@/i18n/client";
import { dayOfWeek, weekdayNames } from "@/lib/dates";
import { cn } from "@/lib/utils";
import { ActionForm } from "@/components/action-form";
import { DeleteDialog } from "@/components/delete-dialog";
import { CloseFormDialogProvider } from "@/components/form-dialog";
import { CheckList, Field, FieldGroup } from "@/components/fields";
import { PlanPlaceFields, type PlaceValue } from "@/components/place-field";
import { KindTags } from "@/components/plan-form";
import { ScheduleWhenFields } from "@/components/schedule-when-fields";
import { WeatherMark } from "@/components/weather-mark";
import { buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { updateActivity } from "@/lib/actions/destinations";
import { updateScheduleItem } from "@/lib/actions/schedule";
import { ACTIVITY_TAGS, PLAN_KINDS, SCHEDULE_KINDS } from "@/lib/constants";
import { ACTIVITY_COLORS, ActivityTagLabel } from "@/lib/tag-meta";

export type DayPlan = {
  id: string;
  title: string;
  kind: string;
  startAt: string;
  endAt: string;
  allDay: boolean;
  /** Other days of its series (YYYY-MM-DD). */
  seriesDays: string[];
  /** Where it happens, or where a transfer leaves from. */
  from: PlaceValue;
  /** Where a transfer goes. */
  to: PlaceValue;
  notes: string;
};

export type DayActivity = {
  id: string;
  title: string;
  notes: string;
  startAt: string;
  endAt: string;
  allDay: boolean;
  /** Other days of its series (YYYY-MM-DD). */
  seriesDays: string[];
  /** When given, the editor shows the tag picker and saves the chosen tags. */
  tags?: string[];
};

const scheduleKinds = PLAN_KINDS.filter((kind) =>
  (SCHEDULE_KINDS as readonly string[]).includes(kind.id),
);

const menuItemClass =
  "menu-item";

export function DaySection({
  date,
  dateLabel,
  condition,
  forecast,
  today = false,
  children,
}: {
  /** The day as YYYY-MM-DD. */
  date: string;
  dateLabel: string;
  condition: string | null;
  forecast: string | null;
  today?: boolean;
  children: React.ReactNode;
}) {
  const t = useT("schedule");
  const locale = useLocale();
  const day = new Date(`${date}T00:00:00Z`);
  const weekday = weekdayNames(locale)[dayOfWeek(day, locale)];
  const month = new Intl.DateTimeFormat(locale, { month: "short", timeZone: "UTC" }).format(day);
  return (
    <section
      data-today={today || undefined}
      aria-current={today ? "date" : undefined}
      aria-label={dateLabel}
      className="grid scroll-mt-28 grid-cols-[3.25rem_minmax(0,1fr)] gap-3 sm:grid-cols-[4rem_minmax(0,1fr)] sm:gap-4"
    >
      {/* The date tile stays in view while the day's plans scroll past. */}
      <div
        aria-hidden
        className={cn(
          "sticky top-20 grid justify-items-center self-start rounded-2xl py-2 leading-none sm:top-36 lg:top-20",
          today ? "bg-primary text-primary-foreground shadow-lift" : "bg-card shadow-soft ring-1 ring-foreground/[0.05]",
        )}
      >
        <span className={cn("text-[0.6875rem] font-medium uppercase", today ? "opacity-85" : "text-muted-foreground")}>{weekday}</span>
        <span className="py-1 font-heading text-2xl font-semibold tabular-nums sm:text-[1.75rem]">{Number(date.slice(8, 10))}</span>
        <span className={cn("text-[0.6875rem] font-medium", today ? "opacity-85" : "text-muted-foreground")}>{month}</span>
      </div>
      <div className="grid min-w-0 content-start gap-2.5">
        <header className="flex min-h-9 flex-wrap items-center justify-between gap-x-3 gap-y-1.5">
          <h2 className={cn("flex items-center gap-2 font-heading font-semibold", today && "text-primary")}>
            {dateLabel}
            {today ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-primary px-2 py-0.5 text-xs font-medium text-primary-foreground">
                <CalendarCheck className="size-3" aria-hidden />
                {t("board.today")}
              </span>
            ) : null}
          </h2>
          {condition && forecast ? (
            <p className="flex items-center gap-1.5 rounded-full bg-card py-0.5 ps-0.5 pe-3 text-xs text-muted-foreground shadow-soft ring-1 ring-foreground/[0.05]">
              <WeatherMark condition={condition} className="size-6" />
              {forecast}
            </p>
          ) : null}
        </header>
        {/* Extra top room on today, for the "Now" and "Up next" labels that sit on a card's top edge. */}
        <div className={cn("grid gap-2", today && "pt-1.5")}>{children}</div>
      </div>
    </section>
  );
}

export function ScheduleItemMenu({
  label,
  confirmMessage,
  remove,
  children,
}: {
  label: string;
  confirmMessage: string;
  remove: () => Promise<{ error?: string } | void>;
  /** The editor form. Saving it closes the dialog. */
  children: React.ReactNode;
}) {
  const t = useT("schedule");
  const tCommon = useT("common");
  const [editing, setEditing] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const closeEditor = useCallback(() => setEditing(false), []);

  return (
    <div
      className="shrink-0 in-data-[layout=calendar]:absolute in-data-[layout=calendar]:top-1/2 in-data-[layout=calendar]:end-0.5 in-data-[layout=calendar]:-translate-y-1/2 in-data-[layout=calendar]:bg-muted"
      onClick={(event) => event.stopPropagation()}
    >
      <Menu.Root>
        <Menu.Trigger
          className={cn(buttonVariants({ variant: "ghost", size: "icon-sm" }), "in-data-[layout=calendar]:size-6")}
          aria-label={tCommon("actionsFor", { name: label })}
        >
          <EllipsisVertical />
        </Menu.Trigger>
        <Menu.Portal>
          <Menu.Positioner className="z-50 outline-none" sideOffset={4} align="end">
            <Menu.Popup className="menu-popup min-w-48 sm:min-w-36">
              <Menu.Item className={menuItemClass} onClick={() => setEditing(true)}>
                <Pencil className="size-3.5" />
                {tCommon("edit")}
              </Menu.Item>
              <Menu.Item className={`${menuItemClass} text-destructive`} onClick={() => setConfirming(true)}>
                <Trash2 className="size-3.5" />
                {tCommon("remove")}
              </Menu.Item>
            </Menu.Popup>
          </Menu.Positioner>
        </Menu.Portal>
      </Menu.Root>
      {error ? <p className="mt-1 text-xs text-destructive">{error}</p> : null}
      <Dialog.Root open={editing} onOpenChange={setEditing}>
        <Dialog.Portal>
          <Dialog.Backdrop className="dialog-backdrop" />
          <Dialog.Viewport className="dialog-viewport">
            <Dialog.Popup className="dialog-popup max-w-lg">
              <div className="mb-4 flex items-start justify-between gap-3">
                <Dialog.Title className="text-lg font-medium">{t("board.editTitle", { name: label })}</Dialog.Title>
                <Dialog.Close className={buttonVariants({ variant: "ghost", size: "icon-sm" })} aria-label={tCommon("close")}>
                  <X />
                </Dialog.Close>
              </div>
              {/* Through context rather than an onSaved prop: the editor is rendered on the server and
                  passed in, and such an element can't be reliably cloned to add props. */}
              <CloseFormDialogProvider close={closeEditor}>{children}</CloseFormDialogProvider>
            </Dialog.Popup>
          </Dialog.Viewport>
        </Dialog.Portal>
      </Dialog.Root>
      <DeleteDialog
        open={confirming}
        onOpenChange={setConfirming}
        message={confirmMessage}
        confirmLabel={tCommon("remove")}
        onConfirm={() => {
          setConfirming(false);
          setError(null);
          void remove().then((result) => {
            if (result && "error" in result && result.error) setError(result.error);
          });
        }}
      />
    </div>
  );
}

export function PlanEditor({
  tripId,
  plan,
  tripDays,
  onSaved,
}: {
  tripId: string;
  plan: DayPlan;
  tripDays: string[];
  onSaved?: () => void;
}) {
  const tCommon = useT("common");
  return (
    <ActionForm
      action={updateScheduleItem.bind(null, tripId, plan.id)}
      submitLabel={tCommon("save")}
      onSaved={onSaved}
      className="grid gap-3"
    >
      <PlanFields defaults={plan} tripDays={tripDays} />
    </ActionForm>
  );
}

export function ActivityEditor({
  tripId,
  activity,
  tripDays,
  onSaved,
}: {
  tripId: string;
  activity: DayActivity;
  tripDays: string[];
  onSaved?: () => void;
}) {
  const t = useT("schedule");
  const tCommon = useT("common");
  return (
    <ActionForm
      action={updateActivity.bind(null, tripId, activity.id)}
      submitLabel={tCommon("save")}
      onSaved={onSaved}
      className="grid gap-3"
    >
      <Field label={t("form.activity")}>
        <Input name="title" defaultValue={activity.title} required />
      </Field>
      <ScheduleWhenFields
        tripDays={tripDays}
        defaultStart={activity.startAt}
        defaultEnd={activity.endAt}
        defaultAllDay={activity.allDay}
        defaultRepeat={activity.seriesDays}
        editing
      />
      {activity.tags ? (
        <FieldGroup label={t("form.tags")}>
          <input type="hidden" name="editTags" value="on" />
          <CheckList
            name="tags"
            defaultChecked={false}
            checkedIds={activity.tags}
            options={ACTIVITY_TAGS.map((tag) => ({
              id: tag,
              color: ACTIVITY_COLORS[tag],
              label: <ActivityTagLabel tag={tag} />,
            }))}
          />
        </FieldGroup>
      ) : null}
      <Field label={t("form.notes")}>
        <Textarea name="notes" rows={2} defaultValue={activity.notes} />
      </Field>
    </ActionForm>
  );
}

function PlanFields({
  defaults,
  tripDays,
}: {
  defaults: DayPlan;
  tripDays: string[];
}) {
  const t = useT("schedule");
  const [kind, setKind] = useState(defaults.kind);
  return (
    <>
      <Field label={t("form.title")}>
        <Input name="title" defaultValue={defaults.title} required />
      </Field>
      <FieldGroup label={t("form.kind")}>
        <KindTags value={kind} onValueChange={setKind} kinds={scheduleKinds} />
      </FieldGroup>
      <ScheduleWhenFields
        tripDays={tripDays}
        defaultStart={defaults.startAt}
        defaultEnd={defaults.endAt}
        defaultAllDay={defaults.allDay}
        defaultRepeat={defaults.seriesDays}
        required
        editing
      />
      <PlanPlaceFields kind={kind} from={defaults.from} to={defaults.to} />
      <Field label={t("form.notes")}>
        <Textarea name="notes" rows={2} defaultValue={defaults.notes} />
      </Field>
    </>
  );
}
