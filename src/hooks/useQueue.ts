import { useCallback, useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import type { WorkQueueItem } from "../lib/types";

export function useQueue() {
  const [items, setItems] = useState<WorkQueueItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    const { data, error: err } = await supabase
      .from("work_queue")
      .select("*")
      .order("created_at", { ascending: false });

    if (err) {
      setError(err.message);
    } else {
      setItems(data as WorkQueueItem[]);
      setError(null);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetch();
  }, [fetch]);

  return { items, loading, error, refetch: fetch };
}

export function useCreateQueueItem() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createQueueItem = useCallback(
    async (item: Omit<WorkQueueItem, "id" | "created_at" | "updated_at">) => {
      setLoading(true);
      setError(null);
      const { data, error: err } = await supabase
        .from("work_queue")
        .insert(item)
        .select()
        .single();

      setLoading(false);
      if (err) {
        setError(err.message);
        throw err;
      }
      return data as WorkQueueItem;
    },
    [],
  );

  return { createQueueItem, loading, error };
}

export function useUpdateQueueItem() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const updateQueueItem = useCallback(
    async (
      id: string,
      updates: Partial<Omit<WorkQueueItem, "id" | "created_at">>,
    ) => {
      setLoading(true);
      setError(null);
      const { data, error: err } = await supabase
        .from("work_queue")
        .update(updates)
        .eq("id", id)
        .select()
        .single();

      setLoading(false);
      if (err) {
        setError(err.message);
        throw err;
      }
      return data as WorkQueueItem;
    },
    [],
  );

  return { updateQueueItem, loading, error };
}
