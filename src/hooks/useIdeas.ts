import { useCallback, useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import type { Idea } from "../lib/types";

export function useIdeas() {
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    const { data, error: err } = await supabase
      .from("ideas")
      .select("*")
      .order("created_at", { ascending: false });

    if (err) {
      setError(err.message);
    } else {
      setIdeas(data as Idea[]);
      setError(null);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetch();
  }, [fetch]);

  return { ideas, loading, error, refetch: fetch };
}

export function useCreateIdea() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createIdea = useCallback(
    async (idea: Omit<Idea, "id" | "created_at" | "updated_at">) => {
      setLoading(true);
      setError(null);
      const { data, error: err } = await supabase
        .from("ideas")
        .insert(idea)
        .select()
        .single();

      setLoading(false);
      if (err) {
        setError(err.message);
        throw err;
      }
      return data as Idea;
    },
    [],
  );

  return { createIdea, loading, error };
}

export function useUpdateIdea() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const updateIdea = useCallback(
    async (
      id: string,
      updates: Partial<Omit<Idea, "id" | "created_at">>,
    ) => {
      setLoading(true);
      setError(null);
      const { data, error: err } = await supabase
        .from("ideas")
        .update(updates)
        .eq("id", id)
        .select()
        .single();

      setLoading(false);
      if (err) {
        setError(err.message);
        throw err;
      }
      return data as Idea;
    },
    [],
  );

  return { updateIdea, loading, error };
}
