import { useCallback, useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import type { SiteHealth } from "../lib/types";

export function useSiteHealth(projectId: string) {
  const [healthChecks, setHealthChecks] = useState<SiteHealth[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    const { data, error: err } = await supabase
      .from("site_health")
      .select("*")
      .eq("project_id", projectId)
      .order("checked_at", { ascending: false });

    if (err) {
      setError(err.message);
    } else {
      setHealthChecks(data as SiteHealth[]);
      setError(null);
    }
    setLoading(false);
  }, [projectId]);

  useEffect(() => {
    fetch();
  }, [fetch]);

  return { healthChecks, loading, error, refetch: fetch };
}

export function useLatestHealth(projectId: string) {
  const [healthChecks, setHealthChecks] = useState<SiteHealth[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    // Fetch all checks ordered by recency, then deduplicate by URL client-side
    // to get the latest check per unique URL for this project
    const { data, error: err } = await supabase
      .from("site_health")
      .select("*")
      .eq("project_id", projectId)
      .order("checked_at", { ascending: false });

    if (err) {
      setError(err.message);
    } else {
      const rows = data as SiteHealth[];
      const seen = new Set<string>();
      const latest: SiteHealth[] = [];
      for (const row of rows) {
        if (!seen.has(row.url)) {
          seen.add(row.url);
          latest.push(row);
        }
      }
      setHealthChecks(latest);
      setError(null);
    }
    setLoading(false);
  }, [projectId]);

  useEffect(() => {
    fetch();
  }, [fetch]);

  return { healthChecks, loading, error, refetch: fetch };
}
