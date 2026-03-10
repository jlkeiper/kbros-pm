import { useCallback, useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import type { VeraReport } from "../lib/types";

export function useReports(filter?: "full" | "all") {
  const [reports, setReports] = useState<VeraReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    let query = supabase
      .from("vera_reports")
      .select("*")
      .order("created_at", { ascending: false });

    if (filter === "full") {
      query = query.eq("run_type", "full");
    }

    const { data, error: err } = await query;

    if (err) {
      setError(err.message);
    } else {
      setReports(data as VeraReport[]);
      setError(null);
    }
    setLoading(false);
  }, [filter]);

  useEffect(() => {
    fetch();
  }, [fetch]);

  return { reports, loading, error, refetch: fetch };
}

export function useLatestReport() {
  const [report, setReport] = useState<VeraReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    const { data, error: err } = await supabase
      .from("vera_reports")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(1)
      .single();

    if (err) {
      setError(err.message);
    } else {
      setReport(data as VeraReport);
      setError(null);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetch();
  }, [fetch]);

  return { report, loading, error, refetch: fetch };
}
