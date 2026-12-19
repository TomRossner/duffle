"use server";

import { revalidatePath } from "next/cache";
import { getT } from "@/i18n/server";
import { auth } from "@/lib/auth";
import { notifyTrip, notifyUsers } from "@/lib/notify";
import { prisma } from "@/lib/prisma";
import { requireTrip } from "@/lib/trip-access";
import { isValidTimeZone, readDaysBefore, readEarlyReminders } from "@/lib/trip-tasks";

type ActionState = { error?: string; ok?: boolean } | null;

function revalidate(tripId: string) {
  revalidatePath(`/trips/${tripId}/todos`);
  revalidatePath(`/trips/${tripId}`);
}

/** Reads the form shared by add and edit. "who" is "everyone" or the id of a traveler on the trip. */
async function readTaskForm(tripId: string, formData: FormData) {
  const t = await getT("todos");
  const title = String(formData.get("title") ?? "").trim().slice(0, 120);
  const note = String(formData.get("note") ?? "").trim().slice(0, 500) || null;
  const who = String(formData.get("who") ?? "everyone");
  const daysBefore = readDaysBefore(formData.get("daysBefore"));
  if (!title) return { error: t("errors.title") };
  if (daysBefore === undefined) return { error: t("errors.daysBefore") };
  // Early nudges count back from the due date, so a to-do without one has none.
  const earlyReminders = daysBefore == null ? [] : readEarlyReminders(formData.getAll("early"));
  const dayOneNudge = formData.get("dayOne") === "on";
  const reminders = { daysBefore, earlyReminders, dayOneNudge };
  if (who === "everyone") return { data: { title, note, ...reminders, forEveryone: true, assigneeId: null } };
  const member = await prisma.tripMember.findFirst({ where: { tripId, userId: who, status: "ACCEPTED" } });
  if (!member) return { error: t("errors.who") };
  return { data: { title, note, ...reminders, forEveryone: false, assigneeId: member.userId } };
}

export async function createTask(tripId: string, _state: ActionState, formData: FormData) {
  const { user } = await requireTrip(tripId);
  const form = await readTaskForm(tripId, formData);
  if ("error" in form) return { error: form.error };
  const count = await prisma.tripTask.count({ where: { tripId } });
  await prisma.tripTask.create({ data: { tripId, ...form.data, createdById: user.id, sortOrder: count } });

  const href = `/trips/${tripId}/todos`;
  if (form.data.forEveryone) {
    await notifyTrip(tripId, user.id, {
      kind: "TASK",
      href,
      message: "taskAdded",
      values: { name: user.name ?? "", item: form.data.title },
    });
  } else if (form.data.assigneeId && form.data.assigneeId !== user.id) {
    await notifyUsers(tripId, [form.data.assigneeId], {
      kind: "TASK",
      href,
      message: "taskAssigned",
      values: { name: user.name ?? "", item: form.data.title },
    });
  }
  revalidate(tripId);
  return { ok: true };
}

export async function updateTask(tripId: string, taskId: string, _state: ActionState, formData: FormData) {
  const t = await getT("todos");
  const { user } = await requireTrip(tripId);
  const task = await prisma.tripTask.findFirst({ where: { id: taskId, tripId } });
  if (!task) return { error: t("errors.notFound") };
  const form = await readTaskForm(tripId, formData);
  if ("error" in form) return { error: form.error };
  await prisma.tripTask.update({ where: { id: task.id }, data: form.data });

  const newAssignee = form.data.assigneeId;
  if (!form.data.forEveryone && newAssignee && newAssignee !== task.assigneeId && newAssignee !== user.id) {
    await notifyUsers(tripId, [newAssignee], {
      kind: "TASK",
      href: `/trips/${tripId}/todos`,
      message: "taskAssigned",
      values: { name: user.name ?? "", item: form.data.title },
    });
  }
  revalidate(tripId);
  return { ok: true };
}

export async function deleteTask(tripId: string, taskId: string) {
  const t = await getT("todos");
  await requireTrip(tripId);
  const task = await prisma.tripTask.findFirst({ where: { id: taskId, tripId } });
  if (!task) return { error: t("errors.notFound") };
  await prisma.tripTask.delete({ where: { id: task.id } });
  revalidate(tripId);
  return { ok: true };
}

/** Ticks a to-do off (or back on) for the signed-in traveler. A one-person to-do only its assignee can tick. */
export async function setTaskDone(tripId: string, taskId: string, done: boolean) {
  const t = await getT("todos");
  const { user } = await requireTrip(tripId);
  const task = await prisma.tripTask.findFirst({ where: { id: taskId, tripId } });
  if (!task) return { error: t("errors.notFound") };
  if (!task.forEveryone && task.assigneeId !== user.id) return { error: t("errors.notYours") };
  await prisma.tripTaskCheck.upsert({
    where: { taskId_userId: { taskId: task.id, userId: user.id } },
    update: { doneAt: done ? new Date() : null },
    create: { taskId: task.id, userId: user.id, doneAt: done ? new Date() : null },
  });
  revalidate(tripId);
  return { ok: true };
}

/** Saves the browser's time zone on the account, so reminders arrive in the person's morning. */
export async function saveTimeZone(timeZone: string) {
  if (!isValidTimeZone(timeZone)) return { error: "Unknown time zone." };
  const session = await auth();
  if (!session?.user?.id) return { error: "Not signed in." };
  await prisma.user.update({ where: { id: session.user.id }, data: { timeZone } }).catch(() => undefined);
  return { ok: true };
}
