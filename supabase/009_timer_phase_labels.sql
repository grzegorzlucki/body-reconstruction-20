-- Run once on an existing installation, or after 008 on a fresh project.
-- Empty labels use translated UI defaults. Existing owner RLS is unchanged.
BEGIN;
ALTER TABLE public.timer_settings
  ADD COLUMN IF NOT EXISTS move1_label text NOT NULL DEFAULT '' CHECK (length(move1_label) <= 60),
  ADD COLUMN IF NOT EXISTS hold_label text NOT NULL DEFAULT '' CHECK (length(hold_label) <= 60),
  ADD COLUMN IF NOT EXISTS move2_label text NOT NULL DEFAULT '' CHECK (length(move2_label) <= 60);
COMMIT;
NOTIFY pgrst, 'reload schema';
