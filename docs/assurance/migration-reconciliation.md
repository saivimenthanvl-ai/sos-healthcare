# Migration Reconciliation & Schema Diff (Migrations 011 & 012)

**Document:** `docs/assurance/migration-reconciliation.md`  
**Date:** 2026-11-30  
**Status:** Pre-Deployment Validation Complete (BLOCKED pending explicit production approval)  

---

## 1. Line-by-Line Inspection & Safety Analysis

### Migration 011: `supabase/migrations/011_health_measurements_and_consent_hardening.sql`

```sql
-- 1. Explicit temperature unit and idempotency key on health_records
ALTER TABLE public.health_records
  ADD COLUMN IF NOT EXISTS temperature_unit TEXT DEFAULT 'FAHRENHEIT',
  ADD COLUMN IF NOT EXISTS idempotency_key TEXT;

CREATE UNIQUE INDEX IF NOT EXISTS idx_health_records_patient_idempotency
  ON public.health_records (patient_id, idempotency_key)
  WHERE idempotency_key IS NOT NULL;
```
- **Safety Assessment**: Completely non-destructive and additive. Adding `temperature_unit TEXT DEFAULT 'FAHRENHEIT'` preserves all existing 3 health records by backfilling `'FAHRENHEIT'` (matching the legacy clinical convention where values like `98.6` were recorded).
- **Idempotency Index**: Partial unique index on `(patient_id, idempotency_key)` allows multiple entries where `idempotency_key IS NULL` while guaranteeing deduplication for intentional network retry payloads.

```sql
-- 2. Audit-proof append-only consent event history
CREATE TABLE IF NOT EXISTS public.consent_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  consent_type TEXT NOT NULL,
  action TEXT NOT NULL,
  doctor_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.consent_events ENABLE ROW LEVEL SECURITY;
```
- **Safety Assessment**: Creates a brand new audit table. Cascading delete on `auth.users(id)` ensures GDPR compliance if the user is completely purged, while RLS strictly limits `SELECT` and `INSERT` to `auth.uid() = patient_id`.

```sql
-- 3 & 4. Tighten health_records and patient_profiles RLS for Doctors:
-- Requires ACTIVE unexpired consent
DROP POLICY IF EXISTS "Doctors view authorized health records" ON public.health_records;
CREATE POLICY "Doctors view authorized health records" ON public.health_records
  FOR SELECT TO authenticated
  USING (
    public.get_current_role() = 'DOCTOR'
    AND EXISTS (
      SELECT 1 FROM public.health_sharing_permissions p
      WHERE p.patient_id = health_records.patient_id
        AND p.doctor_id = auth.uid()
        AND p.status = 'ACTIVE'
        AND (p.expires_at IS NULL OR p.expires_at > now())
    )
  );
```
- **Safety Assessment**: Eliminates the vulnerability where an appointment alone could grant blanket access to clinical history. Strictly requires active, non-expired sharing consent in `public.health_sharing_permissions`.

```sql
-- 5. Security Advisor remediation:
-- Set immutable search_path on public.set_updated_at
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  new.updated_at = now();
  RETURN new;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.set_updated_at() FROM public, anon;
REVOKE EXECUTE ON FUNCTION public.prevent_profile_privilege_escalation() FROM public, anon;
REVOKE EXECUTE ON FUNCTION public.enforce_emergency_update_integrity() FROM public, anon;
REVOKE EXECUTE ON FUNCTION public.check_appointment_transition() FROM public, anon;
```
- **Safety Assessment**: Resolves Supabase Security Advisor warnings by locking the `search_path` to `public` (preventing search_path hijacking) and revoking direct execution permissions from untrusted callers (`anon` and `public`).

---

### Migration 012: `supabase/migrations/012_account_deletion_and_cookie_consent.sql`

```sql
-- 1. Account Deletion Requests tracking table
CREATE TABLE IF NOT EXISTS public.account_deletion_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'REQUESTED' CHECK (status IN ('REQUESTED', 'PROCESSING', 'COMPLETED', 'FAILED', 'REJECTED')),
  requested_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  completed_at TIMESTAMPTZ,
  retention_exceptions JSONB DEFAULT '[]'::jsonb,
  metadata JSONB DEFAULT '{}'::jsonb
);

CREATE INDEX IF NOT EXISTS idx_account_deletion_requests_user ON public.account_deletion_requests(user_id, status);
ALTER TABLE public.account_deletion_requests ENABLE ROW LEVEL SECURITY;
```
- **Safety Assessment**: Establishes an immutable record of deletion events for regulatory auditing. Enforces RLS so users see and create only their own deletion logs.

```sql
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
```
- **Safety Assessment**: Provides a durable cloud synchronization layer for cookie consent preferences, ensuring user privacy selections follow them across sessions while separating essential cookies from optional tracking.

---

## 2. Expected Schema Diff Summary

```diff
--- PRODUCTION CURRENT SCHEMA (001 - 010)
+++ PENDING PRODUCTION SCHEMA (001 - 012)

 Table: public.health_records
+  + temperature_unit text DEFAULT 'FAHRENHEIT'
+  + idempotency_key text
+  + Unique index idx_health_records_patient_idempotency (patient_id, idempotency_key) WHERE idempotency_key IS NOT NULL

 New Table: public.consent_events
+  + id uuid PRIMARY KEY
+  + patient_id uuid REFERENCES auth.users(id)
+  + consent_type text
+  + action text
+  + doctor_id uuid REFERENCES auth.users(id)
+  + metadata jsonb
+  + created_at timestamptz
+  + RLS ENABLED (SELECT, INSERT for authenticated owner)

 New Table: public.account_deletion_requests
+  + id uuid PRIMARY KEY
+  + user_id uuid REFERENCES auth.users(id)
+  + status text CHECK (status IN ('REQUESTED', 'PROCESSING', 'COMPLETED', 'FAILED', 'REJECTED'))
+  + requested_at timestamptz
+  + completed_at timestamptz
+  + retention_exceptions jsonb
+  + metadata jsonb
+  + RLS ENABLED (SELECT, INSERT for authenticated owner)

 New Table: public.cookie_consent_preferences
+  + user_id uuid PRIMARY KEY REFERENCES auth.users(id)
+  + essential_consent boolean DEFAULT true
+  + analytics_consent boolean DEFAULT false
+  + personalization_consent boolean DEFAULT false
+  + consent_version text DEFAULT '1.0'
+  + ip_hash text
+  + user_agent_hash text
+  + updated_at timestamptz
+  + RLS ENABLED (SELECT, ALL for authenticated owner)

 RLS Changes on public.health_records & public.patient_profiles
-  - Permissive appointment-only doctor view policy
+  - Strict policy requiring ACTIVE, unexpired health_sharing_permissions record
```

---

## 3. Forward Recovery & Rollback Procedure

### Rollback DDL (If Reversal is Ever Required)
```sql
-- Rollback Migration 012
DROP TABLE IF EXISTS public.cookie_consent_preferences CASCADE;
DROP TABLE IF EXISTS public.account_deletion_requests CASCADE;

-- Rollback Migration 011
DROP TABLE IF EXISTS public.consent_events CASCADE;
DROP INDEX IF EXISTS public.idx_health_records_patient_idempotency;
ALTER TABLE public.health_records DROP COLUMN IF EXISTS idempotency_key;
ALTER TABLE public.health_records DROP COLUMN IF EXISTS temperature_unit;

-- Restore original Doctor policies from Migration 010
CREATE POLICY "Doctors view authorized health records" ON public.health_records
  FOR SELECT TO authenticated
  USING (
    get_current_role() = 'DOCTOR'
    AND (
      EXISTS (
        SELECT 1 FROM appointments a
        WHERE a.patient_id = health_records.patient_id
          AND a.doctor_id = auth.uid()
          AND a.status IN ('PENDING', 'CONFIRMED')
      )
      OR EXISTS (
        SELECT 1 FROM health_sharing_permissions p
        WHERE p.patient_id = health_records.patient_id
          AND p.doctor_id = auth.uid()
          AND p.status = 'ACTIVE'
          AND (p.expires_at IS NULL OR p.expires_at > now())
      )
    )
  );
```
