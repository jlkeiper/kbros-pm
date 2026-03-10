import { AppLayout } from "../components/layout/AppLayout";
import QueueBoard from "../components/queue/QueueBoard";
import {
  useQueue,
  useCreateQueueItem,
  useUpdateQueueItem,
} from "../hooks/useQueue";
import type { WorkQueueItem, TaskPriority } from "../lib/types";

export default function QueuePage() {
  const { items, loading, refetch } = useQueue();
  const { createQueueItem } = useCreateQueueItem();
  const { updateQueueItem } = useUpdateQueueItem();

  async function handleAdd(item: {
    title: string;
    description?: string;
    project_id?: string;
    assigned_to?: string;
    priority?: TaskPriority;
  }) {
    await createQueueItem({
      title: item.title,
      description: item.description ?? null,
      project_id: item.project_id ?? null,
      assigned_to: (item.assigned_to as WorkQueueItem["assigned_to"]) ?? "jeremy",
      status: "queued",
      priority: item.priority ?? "medium",
    });
    refetch();
  }

  async function handleUpdate(id: string, updates: Partial<WorkQueueItem>) {
    await updateQueueItem(id, updates);
    refetch();
  }

  if (loading) {
    return (
      <AppLayout pageTitle="Work Queue">
        <div className="flex items-center justify-center py-20">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-[#e94560] border-t-transparent" />
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout pageTitle="Work Queue">
      <QueueBoard items={items} onAdd={handleAdd} onUpdate={handleUpdate} />
    </AppLayout>
  );
}
