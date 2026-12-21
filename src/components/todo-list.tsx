"use client";

import { Menu } from "@base-ui/react/menu";
import { BellRing, CalendarClock, EllipsisVertical, ListChecks, Pencil, Plus, Trash2, User, Users } from "lucide-react";
import { useOptimistic, useState, useTransition } from "react";
import { ActionForm } from "@/components/action-form";
import { CheckBox } from "@/components/checkbox";
import { DeleteDialog } from "@/components/delete-dialog";
import { EmptyState } from "@/components/empty-state";
import { Field, FieldGroup, Select } from "@/components/fields";
import { FormDialog } from "@/components/form-dialog";
import { PageHeader, SectionHeading } from "@/components/page-header";
import { ProgressRing } from "@/components/progress-ring";
import { buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useT } from "@/i18n/client";
import { createTask, deleteTask, setTaskDone, updateTask } from "@/lib/actions/tasks";
import { isolateName } from "@/lib/bidi";
import type { TaskMember, TaskView } from "@/lib/task-views";
import { DAYS_BEFORE_PRESETS, EARLY_REMINDERS } from "@/lib/trip-tasks";
import { cn } from "@/lib/utils";

export function TodoBoard({
  tripId,
  userId,
  tasks,
  members,
}: {
  tripId: string;
  userId: string;
  tasks: TaskView[];
  members: TaskMember[];
}) {
  const t = useT("todos");
  const [adding, setAdding] = useState(false);
  const mine = tasks.filter((task) => task.canTick);
  const mineDone = mine.filter((task) => task.done).length;
  const open = tasks.filter((task) => !task.done);
  const done = tasks.filter((task) => task.done);

  return (
    <div className="grid gap-6">
      <PageHeader
        as="h2"
        title={t("head.title")}
        description={t("head.intro")}
        actions={
          <div className="flex w-full items-center gap-3 sm:w-auto">
            {mine.length > 0 ? (
              <ProgressRing
                value={mineDone / mine.length}
                size={48}
                label={t("head.progress", { done: mineDone, total: mine.length })}
                className="text-foreground"
              >
                {Math.round((mineDone / mine.length) * 100)}%
              </ProgressRing>
            ) : null}
            <FormDialog
              title={t("add")}
              description={t("addDescription")}
              icon={<Plus />}
              open={adding}
              onOpenChange={setAdding}
            >
              <ActionForm action={createTask.bind(null, tripId)} submitLabel={t("add")}>
                <TaskFields members={members} userId={userId} />
              </ActionForm>
            </FormDialog>
            <button
              type="button"
              className={cn(buttonVariants({ variant: "cta" }), "flex-1 sm:flex-none")}
              onClick={() => setAdding(true)}
            >
              <Plus data-icon="inline-start" />
              {t("add")}
            </button>
          </div>
        }
      />
      {tasks.length === 0 ? (
        <EmptyState icon={ListChecks} title={t("empty.title")}>
          {t("empty.body")}
        </EmptyState>
      ) : (
        <>
          <section className="grid gap-3">
            <SectionHeading title={t("sections.open")} description={t("head.reminderHint")} />
            {open.length > 0 ? (
              <ul className="grid grid-cols-1 gap-2 [&>*]:min-w-0">
                {open.map((task, index) => (
                  <TaskRow key={task.id} index={index} tripId={tripId} userId={userId} task={task} members={members} />
                ))}
              </ul>
            ) : (
              <p className="rounded-2xl border border-dashed px-4 py-5 text-center text-sm text-muted-foreground">
                {t("home.allDone")}
              </p>
            )}
          </section>
          {done.length > 0 ? (
            <section className="grid gap-3">
              <SectionHeading title={t("sections.done")} />
              <ul className="grid grid-cols-1 gap-2 [&>*]:min-w-0">
                {done.map((task, index) => (
                  <TaskRow key={task.id} index={index} tripId={tripId} userId={userId} task={task} members={members} />
                ))}
              </ul>
            </section>
          ) : null}
        </>
      )}
    </div>
  );
}

const SEGMENT = "whitespace-nowrap before:inline-block before:w-3 before:text-center before:content-['·']";

const STATUS_TONE = {
  overdue: "text-destructive",
  today: "text-primary font-semibold",
  soon: "text-foreground",
  later: "text-muted-foreground",
  none: "text-muted-foreground",
  done: "text-muted-foreground",
} as const;

function TaskRow({
  index,
  tripId,
  userId,
  task,
  members,
}: {
  index: number;
  tripId: string;
  userId: string;
  task: TaskView;
  members: TaskMember[];
}) {
  const t = useT("todos");
  const tCommon = useT("common");
  const [editing, setEditing] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [optimistic, setOptimistic] = useOptimistic(task.done, (_current, next: boolean) => next);
  const [, startTransition] = useTransition();

  const whoLabel = task.forEveryone
    ? t("who.everyone")
    : task.assigneeId === userId
      ? t("who.you")
      : (task.assigneeName ?? t("who.unassigned"));
  const statusLabel =
    task.daysBefore == null || !task.dueLabel
      ? t("status.none")
      : task.status === "overdue"
        ? t("status.overdue", { date: task.dueLabel })
        : task.status === "today"
          ? t("status.today")
          : t("status.upcoming", { date: task.dueLabel });

  // How far ahead it reminds, kept together so a narrow line breaks only between it and the due date.
  const schedule = [
    task.daysBefore != null ? t("when", { count: task.daysBefore }) : null,
    task.extraReminders > 0 ? t("extraReminders", { count: task.extraReminders }) : null,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <li
      style={{ "--i": index } as React.CSSProperties}
      className={cn(
        "stagger grid animate-fade-up grid-cols-[minmax(0,1fr)] gap-1 rounded-2xl bg-card py-2.5 ps-3.5 pe-1.5 shadow-soft ring-1 ring-foreground/[0.05]",
        optimistic && "opacity-75",
      )}
    >
      <div className="flex items-start gap-3">
        <label
          className={cn("flex min-w-0 flex-1 items-start gap-3", task.canTick ? "cursor-pointer" : "cursor-default")}
          title={task.canTick ? undefined : t("onlyAssignee", { name: whoLabel })}
        >
          <span className="pt-0.5">
            <CheckBox
              checked={optimistic}
              disabled={!task.canTick}
              aria-label={t("mark", { name: task.title })}
              onChange={() => {
                const next = !task.done;
                setError(null);
                startTransition(async () => {
                  setOptimistic(next);
                  const result = await setTaskDone(tripId, task.id, next);
                  if (result && "error" in result && result.error) setError(result.error);
                });
              }}
              className="disabled:cursor-not-allowed disabled:opacity-60"
            />
          </span>
          <span className="grid min-w-0 flex-1 gap-1">
            <span className={cn("min-w-0 font-medium break-words", optimistic && "text-muted-foreground line-through")}>
              <bdi>{task.title}</bdi>
            </span>
            {task.note ? (
              <span className="text-sm break-words whitespace-pre-line text-muted-foreground">
                <bdi>{task.note}</bdi>
              </span>
            ) : null}
            <span className="flex flex-wrap items-start gap-x-3 gap-y-1 text-xs">
              <span className={cn("flex min-w-0 items-start gap-1", STATUS_TONE[optimistic ? "done" : task.status])}>
                {task.daysBefore == null ? (
                  <CalendarClock className="mt-px size-3.5 shrink-0" aria-hidden />
                ) : (
                  <BellRing className="mt-px size-3.5 shrink-0" aria-hidden />
                )}
                {/* Each segment opens with a "·" in the start margin, clipped away on the first segment of every line,
                    so a wrapped line starts flush under the one above with no stray dot. */}
                <span className="min-w-0 overflow-hidden">
                  <span className="-ms-3 flex flex-wrap gap-y-0.5">
                    <span className={SEGMENT}>{statusLabel}</span>
                    {schedule ? <span className={cn(SEGMENT, "text-muted-foreground")}>{schedule}</span> : null}
                  </span>
                </span>
              </span>
              <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                {task.forEveryone ? <Users className="size-3.5" aria-hidden /> : <User className="size-3.5" aria-hidden />}
                {whoLabel}
                {task.forEveryone && task.total > 1 ? (
                  <span
                    className={cn(
                      "rounded-full bg-muted px-1.5 tabular-nums",
                      task.doneCount >= task.total && "bg-primary/10 text-primary",
                    )}
                    title={t("travelersDone", { count: task.doneCount, total: task.total })}
                  >
                    {task.doneCount}/{task.total}
                  </span>
                ) : null}
              </span>
            </span>
          </span>
        </label>
        <Menu.Root>
          <Menu.Trigger
            className={buttonVariants({ variant: "ghost", size: "icon-sm" })}
            aria-label={tCommon("actionsFor", { name: task.title })}
          >
            <EllipsisVertical />
          </Menu.Trigger>
          <Menu.Portal>
            <Menu.Positioner className="z-50 outline-none" sideOffset={4} align="end">
              <Menu.Popup className="menu-popup min-w-48 sm:min-w-36">
                <Menu.Item className="menu-item" onClick={() => setEditing(true)}>
                  <Pencil className="size-3.5" />
                  {tCommon("edit")}
                </Menu.Item>
                <Menu.Item className="menu-item text-destructive" onClick={() => setConfirmingDelete(true)}>
                  <Trash2 className="size-3.5" />
                  {tCommon("delete")}
                </Menu.Item>
              </Menu.Popup>
            </Menu.Positioner>
          </Menu.Portal>
        </Menu.Root>
      </div>
      {error ? <p className="ps-8 text-xs text-destructive">{error}</p> : null}
      <FormDialog
        title={t("editTitle", { name: task.title })}
        description={t("editDescription")}
        icon={<Pencil />}
        open={editing}
        onOpenChange={setEditing}
      >
        <ActionForm action={updateTask.bind(null, tripId, task.id)} submitLabel={tCommon("save")}>
          <TaskFields members={members} userId={userId} task={task} />
        </ActionForm>
      </FormDialog>
      <DeleteDialog
        open={confirmingDelete}
        onOpenChange={setConfirmingDelete}
        message={t("confirmDelete", { name: task.title })}
        onConfirm={() => {
          setConfirmingDelete(false);
          setError(null);
          void deleteTask(tripId, task.id).then((result) => {
            if (result && "error" in result && result.error) setError(result.error);
          });
        }}
      />
    </li>
  );
}

function TaskFields({ members, userId, task }: { members: TaskMember[]; userId: string; task?: TaskView }) {
  const t = useT("todos");
  const who = task ? (task.forEveryone ? "everyone" : (task.assigneeId ?? "")) : "everyone";
  const [daysBefore, setDaysBefore] = useState(task ? (task.daysBefore == null ? "none" : String(task.daysBefore)) : "3");
  const noDueDate = daysBefore === "none";
  const early = new Set(task?.earlyReminders ?? []);
  // Keep a custom number from an older to-do selectable.
  const presets: number[] = [...DAYS_BEFORE_PRESETS];
  if (task?.daysBefore != null && !presets.includes(task.daysBefore)) {
    presets.push(task.daysBefore);
    presets.sort((a, b) => a - b);
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <Field label={t("fields.title")} className="sm:col-span-2">
        <Input name="title" defaultValue={task?.title ?? ""} placeholder={t("fields.titlePlaceholder")} maxLength={120} required />
      </Field>
      <Field label={t("fields.who")}>
        <Select name="who" defaultValue={who} required>
          <option value="everyone">{t("fields.everyone")}</option>
          {task && !task.forEveryone && !task.assigneeId ? (
            <option value="" disabled>
              {t("who.unassigned")}
            </option>
          ) : null}
          {members.map((member) => (
            <option key={member.id} value={member.id}>
              {member.id === userId ? `${isolateName(member.name)} (${t("who.you")})` : isolateName(member.name)}
            </option>
          ))}
        </Select>
      </Field>
      <Field label={t("fields.due")}>
        <Select name="daysBefore" value={daysBefore} onChange={(event) => setDaysBefore(event.target.value)}>
          <option value="none">{t("fields.none")}</option>
          {presets.map((days) => (
            <option key={days} value={days}>
              {days === 0 ? t("fields.onTheDay") : t("fields.daysBefore", { count: days })}
            </option>
          ))}
        </Select>
      </Field>
      <FieldGroup label={t("fields.alsoRemind")} className="sm:col-span-2">
        <div className={cn("flex flex-wrap gap-x-4 gap-y-2", noDueDate && "opacity-50")}>
          {EARLY_REMINDERS.map((days) => (
            <label key={days} className="inline-flex items-center gap-2 text-sm">
              <CheckBox name="early" value={days} defaultChecked={early.has(days)} disabled={noDueDate} />
              {t(`fields.early.${days === 7 ? "week" : days === 14 ? "twoWeeks" : "month"}`)}
            </label>
          ))}
        </div>
        <label className={cn("inline-flex items-center gap-2 text-sm", (noDueDate || daysBefore === "0") && "opacity-50")}>
          <CheckBox name="dayOne" defaultChecked={task?.dayOneNudge ?? true} disabled={noDueDate || daysBefore === "0"} />
          {t("fields.dayOne")}
        </label>
        {/* A disabled box isn't sent, so keep the setting for when the due date moves earlier again. */}
        {(noDueDate || daysBefore === "0") && (task?.dayOneNudge ?? true) ? <input type="hidden" name="dayOne" value="on" /> : null}
        <span className="text-xs text-muted-foreground">{noDueDate ? t("fields.alsoRemindNeedsDue") : t("fields.alsoRemindHint")}</span>
      </FieldGroup>
      <Field label={t("fields.note")} className="sm:col-span-2">
        <Textarea name="note" defaultValue={task?.note ?? ""} placeholder={t("fields.notePlaceholder")} maxLength={500} rows={2} />
      </Field>
    </div>
  );
}
