export type ProjectStatus =
  | "IN_PROGRESS"
  | "PLANNING"
  | "PAUSED"
  | "BLOCKED"
  | "DEPLOYED"
  | "TOOL"
  | "ARCHIVED";

export type ProjectPriority = "high" | "medium" | "low";

export type TaskStatus = "open" | "in_progress" | "done" | "cancelled";

export type TaskPriority = "high" | "medium" | "low";

export type BlockerSeverity = "high" | "medium" | "low";

export type QueueStatus = "queued" | "in_progress" | "done" | "cancelled";

export type IdeaStage =
  | "raw"
  | "scouted"
  | "viable"
  | "planned"
  | "building"
  | "deployed";

export interface Project {
  id: string;
  name: string;
  description: string | null;
  domain: string | null;
  repo: string | null;
  status: ProjectStatus;
  priority: ProjectPriority;
  primary_dev: string | null;
  stale: boolean;
  last_activity: string | null;
  highlights: string[] | null;
  target_date: string | null;
  created_at: string;
  updated_at: string;
}

export interface Task {
  id: string;
  project_id: string | null;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  assigned_to: string | null;
  created_at: string;
  updated_at: string;
}

export interface Blocker {
  id: string;
  project_id: string | null;
  description: string;
  severity: BlockerSeverity;
  resolved_at: string | null;
  created_at: string;
}

export interface SiteHealth {
  id: string;
  project_id: string | null;
  url: string;
  status_code: number | null;
  checked_at: string;
}

export interface VeraReport {
  id: string;
  run_type: "full" | "pulse";
  summary: string | null;
  alerts: unknown[];
  raw: unknown;
  created_at: string;
}

export interface WorkQueueItem {
  id: string;
  title: string;
  description: string | null;
  project_id: string | null;
  assigned_to: "vera" | "jeremy" | "aj";
  status: QueueStatus;
  priority: TaskPriority;
  created_at: string;
  updated_at: string;
}

export interface Idea {
  id: string;
  name: string;
  description: string | null;
  stage: IdeaStage;
  category: string | null;
  notes: string | null;
  source: string | null;
  created_at: string;
  updated_at: string;
}
