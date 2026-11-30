-- Migration 012: Account deletion requests audit and authenticated cookie consent preferences
-- Non-destructive, additive, strictly scoped with PostgreSQL Row-Level Security.

-- 1. Account Deletion Requests tracking table
CREATE TABLE IF NOT EXISTS public.account_deletion_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'REQUESTED' CHECK (status IN ('REQUESTED', 'PROCESSING', 'COMPLETED', 'FAILED', 'REJECTED')),
  requested_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  completed_at TIMESTAMPTZ,
  retention_exceptions JSONB DEFAULT '[]'::jsonb, -- Notes legal/audit logs retained under compliance
  metadata JSONB DEFAULT '{}'::jsonb
);

CREATE INDEX IF NOT EXISTS idx_account_deletion_requests_user ON public.account_deletion_requests(user_id, status);

ALTER TABLE public.account_deletion_requests ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users view own deletion requests" ON public.account_deletion_requests;
CREATE POLICY "Users view own deletion requests" ON public.account_deletion_requests
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users submit own deletion requests" ON public.account_deletion_requests;
CREATE POLICY "Users submit own deletion requests" ON public.account_deletion_requests
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- 2. Authenticated Cookie Consent Preferences table
CREATE TABLE IF NOT EXISTS public.cookie_consent_preferences (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  essential_consent BOOLEAN NOT NULL DEFAULT true,
  analytics_consent BOOLEAN NOT NULL DEFAULT false,
  personalization_consent BOOLEAN NOT NULL DEFAULT false,
  consent_version TEXT NOT NULL DEFAULT '1.0',
  ip_hash TEXT,
  user_agent_hash TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.cookie_consent_preferences ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users view own cookie preferences" ON public.cookie_consent_preferences;
CREATE POLICY "Users view own cookie preferences" ON public.cookie_consent_preferences
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users upsert own cookie preferences" ON public.cookie_consent_preferences;
CREATE POLICY "Users upsert own cookie preferences" ON public.cookie_consent_preferences
  FOR ALL TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Revoke execute on public/anon
REVOKE ALL ON public.account_deletion_requests FROM anon, public;
REVOKE ALL ON public.cookie_consent_preferences FROM anon, public;
GRANT SELECT, INSERT, UPDATE ON public.account_deletion_requests TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.cookie_consent_preferences TO authenticated;
