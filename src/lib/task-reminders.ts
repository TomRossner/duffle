import { notifyUsers } from "@/lib/notify";
import { prisma } from "@/lib/prisma";
import { MAX_DAYS_BEFORE, daysBetween, localDateAndHour, reminderDue, taskDueDate } from "@/lib/trip-tasks";

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Sends the to-do reminders that are due. A cron job on the server calls it every 15 minutes through
 * /api/cron/reminders. Each person gets one reminder per to-do and due date, with a bell notice and a
 * push alert, from 9:00 in their own time zone on the due day; it skips anyone who already did it.
 */
export async function sendDueTaskReminders(now = new Date()) {
  const tasks = await prisma.tripTask.findMany({
    where: {
      daysBefore: { not: null },
      trip: {
        // Time zones run up to 14 hours ahead of UTC, so allow a day either side.
        endDate: { gte: new Date(now.getTime() - DAY_MS) },
        startDate: { lte: new Date(now.getTime() + (MAX_DAYS_BEFORE + 1) * DAY_MS) },
      },
    },
    include: {
      checks: true,
      trip: {
        select: {
          id: true,
          name: true,
          startDate: true,
          endDate: true,
          members: {
            where: { status: "ACCEPTED" },
            select: { user: { select: { id: true, timeZone: true } } },
          },
        },
      },
    },
  });

  let sent = 0;
  for (const task of tasks) {
    const due = taskDueDate(task.trip.startDate, task.daysBefore!);
    const members = task.trip.members.map((member) => member.user);
    const people = task.forEveryone ? members : members.filter((member) => member.id === task.assigneeId);

    // People to remind, grouped by how many days until the trip starts for them.
    const byDaysLeft = new Map<number, string[]>();
    for (const person of people) {
      const check = task.checks.find((entry) => entry.userId === person.id);
      if (check?.doneAt) continue;
      if (check?.remindedFor && check.remindedFor.getTime() === due.getTime()) continue;
      if (!reminderDue({ due, tripEnd: task.trip.endDate, createdAt: task.createdAt, now, timeZone: person.timeZone })) {
        continue;
      }
      // Claim the reminder first, so overlapping runs never send it twice.
      const claimed = check
        ? await prisma.tripTaskCheck.updateMany({
            where: { id: check.id, remindedFor: check.remindedFor, doneAt: null },
            data: { remindedFor: due },
          })
        : await prisma.tripTaskCheck
            .create({ data: { taskId: task.id, userId: person.id, remindedFor: due } })
            .then(() => ({ count: 1 }))
            .catch(() => ({ count: 0 }));
      if (claimed.count === 0) continue;
      const daysLeft = Math.max(0, daysBetween(localDateAndHour(now, person.timeZone).date, task.trip.startDate));
      byDaysLeft.set(daysLeft, [...(byDaysLeft.get(daysLeft) ?? []), person.id]);
    }

    for (const [daysLeft, userIds] of byDaysLeft) {
      await notifyUsers(task.trip.id, userIds, {
        kind: "TASK_DUE",
        href: `/trips/${task.trip.id}/todos`,
        message: "taskDue",
        values: { item: task.title, trip: task.trip.name, count: daysLeft },
      });
      sent += userIds.length;
    }
  }
  return { sent };
}
