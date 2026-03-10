import { AppLayout } from "../components/layout/AppLayout";
import IdeaBoard from "../components/ideas/IdeaBoard";
import { useIdeas, useCreateIdea, useUpdateIdea } from "../hooks/useIdeas";
import type { IdeaStage } from "../lib/types";

export default function IdeasPage() {
  const { ideas, loading, refetch } = useIdeas();
  const { createIdea } = useCreateIdea();
  const { updateIdea } = useUpdateIdea();

  async function handleAdd(idea: {
    name: string;
    description?: string;
    category?: string;
    stage?: IdeaStage;
  }) {
    await createIdea({
      name: idea.name,
      description: idea.description ?? null,
      category: idea.category ?? null,
      stage: idea.stage ?? "raw",
      notes: null,
      source: null,
    });
    refetch();
  }

  async function handleUpdateStage(id: string, stage: IdeaStage) {
    await updateIdea(id, { stage });
    refetch();
  }

  if (loading) {
    return (
      <AppLayout pageTitle="Ideas Funnel">
        <div className="flex items-center justify-center py-20">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-amber-500 border-t-transparent" />
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout pageTitle="Ideas Funnel">
      <IdeaBoard
        ideas={ideas}
        onUpdateStage={handleUpdateStage}
        onAdd={handleAdd}
      />
    </AppLayout>
  );
}
