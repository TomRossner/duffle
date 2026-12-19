import { TodoBoard } from "@/components/todo-list";
import { getLocale } from "@/i18n/server";
import { loadTaskViews } from "@/lib/task-views";
import { requireTrip } from "@/lib/trip-access";

export default async function TodosPage({ params }: { params: Promise<{ tripId: string }> }) {
  const { tripId } = await params;
  const { user } = await requireTrip(tripId);
  const locale = await getLocale();
  const { tasks, members } = await loadTaskViews(tripId, user.id, locale);
  return <TodoBoard tripId={tripId} userId={user.id} tasks={tasks} members={members} />;
}
