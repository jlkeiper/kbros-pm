-- ============================================================
-- TABLE: intelligence
-- Agent research outputs, reports, audits, analysis
-- KBros Command — kbros-pm Supabase project
-- ============================================================
CREATE TABLE IF NOT EXISTS public.intelligence (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  agent_name    TEXT NOT NULL,
  title         TEXT NOT NULL,
  summary       TEXT,
  content       TEXT,
  tags          TEXT[] NOT NULL DEFAULT '{}',
  project_id    TEXT REFERENCES public.projects(id) ON DELETE SET NULL,
  output_type   TEXT NOT NULL DEFAULT 'report'
                CHECK (output_type IN (
                  'keyword_research','competitor_analysis','product_opportunity',
                  'seo_audit','ad_brief','content_draft','financial_analysis',
                  'health_check','report','other'
                )),
  status        TEXT NOT NULL DEFAULT 'new'
                CHECK (status IN ('new','reviewed','acted_on','archived')),
  source_url    TEXT,
  metadata      JSONB,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for common query patterns
CREATE INDEX IF NOT EXISTS idx_intelligence_agent
  ON public.intelligence (agent_name, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_intelligence_project
  ON public.intelligence (project_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_intelligence_tags
  ON public.intelligence USING gin(tags);
CREATE INDEX IF NOT EXISTS idx_intelligence_status
  ON public.intelligence (status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_intelligence_created
  ON public.intelligence (created_at DESC);

-- Full-text search on title + summary + content
CREATE INDEX IF NOT EXISTS idx_intelligence_fts ON public.intelligence
  USING gin(
    to_tsvector('english',
      coalesce(title,'') || ' ' ||
      coalesce(summary,'') || ' ' ||
      coalesce(content,'')
    )
  );

-- Auto-update updated_at on row changes
CREATE OR REPLACE FUNCTION public.set_intelligence_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_intelligence_updated_at ON public.intelligence;
CREATE TRIGGER trg_intelligence_updated_at
  BEFORE UPDATE ON public.intelligence
  FOR EACH ROW EXECUTE FUNCTION public.set_intelligence_updated_at();

-- RLS (service role key bypasses for agent writes; read is open)
ALTER TABLE public.intelligence ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "intelligence_select_all"     ON public.intelligence;
DROP POLICY IF EXISTS "intelligence_insert_service" ON public.intelligence;
DROP POLICY IF EXISTS "intelligence_update_service" ON public.intelligence;

CREATE POLICY "intelligence_select_all"
  ON public.intelligence FOR SELECT USING (true);
CREATE POLICY "intelligence_insert_service"
  ON public.intelligence FOR INSERT WITH CHECK (true);
CREATE POLICY "intelligence_update_service"
  ON public.intelligence FOR UPDATE USING (true);
