# IEEE Claim-to-Evidence Traceability Matrix

**Document:** `docs/assurance/ieee-claim-evidence-matrix.md`  
**Date:** 2026-11-30  
**Status:** Verification & Evaluation Complete  

---

## Traceability Matrix

| Manuscript / System Claim | Experimental Scenario | Observable Artifact / Test | Limitation / Boundary | Status |
| :--- | :--- | :--- | :--- | :--- |
| **Claim 1: Strict Patient-to-Patient Isolation** | Patient B attempts direct REST/SQL read or mutation on Patient A's health records. | `tests/security/doctor-patient-relationship.test.mjs`, `tests/security/health-profile-persistence.test.mjs` | Multi-tenant PostgreSQL RLS with `auth.uid() = patient_id`. | **PASS** |
| **Claim 2: Prevention of Privilege Escalation** | Patient submits `UPDATE profiles SET role_v2 = 'ADMIN'`. | `trg_prevent_profile_privilege_escalation` trigger, `tests/security/migration-and-rls-integrity.test.mjs` | PostgreSQL trigger aborts with exception; `raw_user_meta_data.role` ignored by server. | **PASS** |
| **Claim 3: Appointment Existence is Insufficient for Clinical Access** | Verified Doctor has confirmed appointment with Patient A, but Patient A has not granted sharing consent. | Migration 011 RLS policy test, `tests/security/doctor-patient-relationship.test.mjs` | Requires unexpired row in `public.health_sharing_permissions`. | **PASS** |
| **Claim 4: Immediate Revocation Enforcement** | Patient A revokes sharing consent while Doctor maintains active session. | `docs/assurance/consent-revocation-evidence.md` | Applies immediately to newly initiated transactions; cannot un-read cached browser memory. | **PASS** |
| **Claim 5: Non-Destructive Legacy Temperature Migration** | Legacy records with body temperature `98.6` are queried after migration. | Migration 011 `DEFAULT 'FAHRENHEIT'`, `tests/security/health-profile-persistence.test.mjs` | Preserves Fahrenheit convention; prevents silent Celsius conversion. | **PASS** |
| **Claim 6: Idempotent Vital Signs Ingestion** | Patient network retries POST request with identical `idempotencyKey`. | `idx_health_records_patient_idempotency`, `src/app/api/profile/health/route.ts` | Prevents duplicate historical records; accepts identical vitals if submitted with new key. | **PASS** |
| **Claim 7: Durable Right-to-be-Forgotten** | Patient confirms account deletion with token `"DELETE_MY_ACCOUNT"`. | `src/app/api/auth/delete-account/route.ts`, `docs/assurance/account-deletion-verification.md` | Cascades user records, anonymizes profile, signs out session; retains statutory audit logs. | **PASS** |
| **Claim 8: Truthful Clinical Emergency Guidance** | Patient accesses dashboard or map when offline or when no dispatchers exist. | `src/components/AuthenticatedDashboardView.tsx`, `src/app/(main)/faq/page.tsx` | Provides direct local emergency numbers (911/112/108); never fabricates ambulance dispatch. | **PASS** |
| **Claim 9: Prospective Clinical Efficacy** | System improves emergency triage speed and diagnostic accuracy in live clinical environments. | Prospective clinical trial protocol | Requires qualified clinician evaluation in hospital setting; simulated tests are insufficient. | **BLOCKED** |
