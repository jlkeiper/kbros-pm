ALTER TABLE projects ADD COLUMN IF NOT EXISTS highlights text[] DEFAULT '{}';
ALTER TABLE projects ADD COLUMN IF NOT EXISTS target_date date;
