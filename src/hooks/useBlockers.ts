import { useCallback, useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import type { Blocker } from "../lib/types";

export function useBlockers(projectId: string) {
  const [blockers, setBlockers] = useState<Blocker[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    const { data, error: err } = await supabase
      .from("blockers")
      .select("*")
      .eq("project_id", projectId)
      .order("created_at", { ascending: false });

    if (err) {
      setError(err.message);
    } else {
      setBlockers(data as Blocker[]);
      setError(null);
    }
    setLoading(false);
  }, [projectId]);

  useEffect(() => {
    fetch();
  }, [fetch]);

  return { blockers, loading, error, refetch: fetch };
}

export function useAllBlockers() {
  const [blockers, setBlockers] = useState<Blocker[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    const { data, error: err } = await supabase
      .from("blockers")
      .select("*")
      .is("resolved_at", null)
      .order("created_at", { ascending: false });

    if (err) {
      setError(err.message);
    } else {
      setBlockers(data as Blocker[]);
      setError(null);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetch();
  }, [fetch]);

  return { blockers, loading, error, refetch: fetch };
}

export function useCreateBlocker() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createBlocker = useCallback(
    async (blocker: Omit<Blocker, "id" | "created_at" | "resolved_at">) => {
      setLoading(true);
      setError(null);
      const { data, error: err } = await supabase
        .from("blockers")
        .insert(blocker)
        .select()
        .single();

      setLoading(false);
      if (err) {
        setError(err.message);
        throw err;
      }
      return data as Blocker;
    },
    [],
  );

  return { createBlocker, loading, error };
}

export function useResolveBlocker() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const resolveBlocker = useCallback(async (id: string) => {
    setLoading(true);
    setError(null);
    const { data, error: err } = await supabase
      .from("blockers")
      .update({ resolved_at: new Date().toISOString() })
      .eq("id", id)
      .select()
      .single();

    setLoading(false);
    if (err) {
      setError(err.message);
      throw err;
    }
    return data as Blocker;
  }, []);

  return { resolveBlocker, loading, error };
}
