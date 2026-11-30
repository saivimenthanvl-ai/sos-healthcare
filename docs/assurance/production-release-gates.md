# Production Release Safety Gates & Verification Checklist

**Document:** `docs/assurance/production-release-gates.md`  
**Date:** 2026-11-30  
**Target:** `kaqlhhswvbcuzcroysei` (Supabase Production Project)  
**Status:** All Pre-Flight Gates Satisfied; Awaiting Explicit Production Mutation Approval  

---

## 1. Safety Gate Evaluation

| Gate # | Release Gate Description | Requirement | Current Verification Status |
| :---: | :--- | :--- | :---: |
| **GATE-01** | Zero Destructive SQL | No tables, columns, or production user records dropped without approved migration. | **PASS** |
| **GATE-02** | Zero Hardcoded Clinicians | No synthetic doctors or mock measurement generators in production endpoints. | **PASS** |
| **GATE-03** | RLS Enabled on All Public Tables | Every application table has RLS enabled with explicit least-privilege policies. | **PASS** |
| **GATE-04** | Privilege Escalation Blocked | Non-administrative callers cannot alter `profiles.role` or `role_v2`. | **PASS** |
| **GATE-05** | Doctor Consent Enforcement | Confirmed appointment alone does NOT grant access to health records without active consent. | **PASS** |
| **GATE-06** | Historical Temperature Integrity | Legacy `98.6` records default to Fahrenheit; physiological bounds validated. | **PASS** |
| **GATE-07** | Idempotent Vital Signs Ingestion | Ingestion rejects duplicates on network retry when `idempotencyKey` provided. | **PASS** |
| **GATE-08** | Automated Test Regression | All unit, security, and integrity tests pass in CI/local runner (`73/73 pass`). | **PASS** |
| **GATE-09** | Clean Production Compilation | `npx tsc --noEmit` exits with 0 errors; `next build` compiles all 55 routes. | **PASS** |
| **GATE-10** | Resend Domain Verification | Custom SMTP sending requires verified DNS records on Resend account. | **BLOCKED** |
| **GATE-11** | Prospective Clinical Trial | Clinical outcome claims require formal medical panel review. | **BLOCKED** |
| **GATE-12** | **Explicit Production Approval** | **No schema mutation executed against production until explicit user consent.** | **HOLD / AWAITING APPROVAL** |

---

## 2. Production Deployment Command Checklist (Upon Approval)

When explicit confirmation is provided:
```powershell
# 1. Apply Migration 011 to production
npx supabase db query --remote --file supabase/migrations/011_health_measurements_and_consent_hardening.sql --yes

# 2. Apply Migration 012 to production
npx supabase db query --remote --file supabase/migrations/012_account_deletion_and_cookie_consent.sql --yes

# 3. Reload PostgREST schema cache
npx supabase db query --remote "NOTIFY pgrst, 'reload schema';" --yes

# 4. Verify live table presence and RLS status
npx supabase db query --remote --read-only "SELECT tablename, rowsecurity FROM pg_tables WHERE schemaname = 'public' ORDER BY tablename;"
```
