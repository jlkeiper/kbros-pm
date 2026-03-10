import { useCallback, useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import type { Task } from "../lib/types";

export function useTasks(projectId: string) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    const { data, error: err } = await supabase
      .from("tasks")
      .select("*")
      .eq("project_id", projectId)
      .order("created_at", { ascending: false });

    if (err) {
      setError(err.message);
    } else {
      setTasks(data as Task[]);
      setError(null);
    }
    setLoading(false);
  }, [projectId]);

  useEffect(() => {
    fetch();
  }, [fetch]);

  return { tasks, loading, error, refetch: fetch };
}

export function useCreateTask() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createTask = useCallback(
    async (task: Omit<Task, "id" | "created_at" | "updated_at">) => {
      setLoading(true);
      setError(null);
      const { data, error: err } = await supabase
        .from("tasks")
        .insert(task)
        .select()
        .single();

      setLoading(false);
      if (err) {
        setError(err.message);
        throw err;
      }
      return data as Task;
    },
    [],
  );

  return { createTask, loading, error };
}

export function useUpdateTask() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const updateTask = useCallback(
    async (id: string, updates: Partial<Omit<Task, "id" | "created_at">>) => {
      setLoading(true);
      setError(null);
      const { data, error: err } = await supabase
        .from("tasks")
        .update(updates)
        .eq("id", id)
        .select()
        .single();

      setLoading(false);
      if (err) {
        setError(err.message);
        throw err;
      }
      return data as Task;
    },
    [],
  );

  return { updateTask, loading, error };
}
