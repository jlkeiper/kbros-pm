import { useCallback, useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import type { Project } from "../lib/types";

export function useProjects() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    const { data, error: err } = await supabase
      .from("projects")
      .select("*")
      .order("updated_at", { ascending: false });

    if (err) {
      setError(err.message);
    } else {
      setProjects(data as Project[]);
      setError(null);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetch();
  }, [fetch]);

  // Realtime subscription
  useEffect(() => {
    const channel = supabase
      .channel("projects-realtime")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "projects" },
        (payload) => {
          setProjects((prev) => [payload.new as Project, ...prev]);
        },
      )
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "projects" },
        (payload) => {
          setProjects((prev) =>
            prev.map((p) =>
              p.id === (payload.new as Project).id
                ? (payload.new as Project)
                : p,
            ),
          );
        },
      )
      .on(
        "postgres_changes",
        { event: "DELETE", schema: "public", table: "projects" },
        (payload) => {
          setProjects((prev) =>
            prev.filter((p) => p.id !== (payload.old as { id: string }).id),
          );
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  return { projects, loading, error, refetch: fetch };
}

export function useProject(id: string) {
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    const { data, error: err } = await supabase
      .from("projects")
      .select("*")
      .eq("id", id)
      .single();

    if (err) {
      setError(err.message);
    } else {
      setProject(data as Project);
      setError(null);
    }
    setLoading(false);
  }, [id]);

  useEffect(() => {
    fetch();
  }, [fetch]);

  return { project, loading, error, refetch: fetch };
}

export function useCreateProject() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createProject = useCallback(
    async (project: Omit<Project, "id" | "created_at" | "updated_at">) => {
      setLoading(true);
      setError(null);
      const { data, error: err } = await supabase
        .from("projects")
        .insert(project)
        .select()
        .single();

      setLoading(false);
      if (err) {
        setError(err.message);
        throw err;
      }
      return data as Project;
    },
    [],
  );

  return { createProject, loading, error };
}

export function useUpdateProject() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const updateProject = useCallback(
    async (id: string, updates: Partial<Omit<Project, "id" | "created_at">>) => {
      setLoading(true);
      setError(null);
      const { data, error: err } = await supabase
        .from("projects")
        .update(updates)
        .eq("id", id)
        .select()
        .single();

      setLoading(false);
      if (err) {
        setError(err.message);
        throw err;
      }
      return data as Project;
    },
    [],
  );

  return { updateProject, loading, error };
}
