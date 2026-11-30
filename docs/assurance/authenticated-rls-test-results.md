# Security Advisor & RLS Multi-Account Test Results

**Document:** `docs/assurance/authenticated-rls-test-results.md`  
**Date:** 2026-11-30  
**Test Suite:** `tests/security/` and `tests/unit/`  
**Execution Environment:** Node.js v24.18.0 Test Runner  
**Total Tests:** 73 Tests | **Passed:** 73 | **Failed:** 0  

---

## 1. Multi-Account Isolation Results

| Test Scenario | Acting Persona | Target Resource | Expected Outcome | Observed Result | Evidence |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Patient Self-Read** | Patient A | Patient A Profile & Vitals | 200 OK / Rows returned | **PASS** | `health-profile-persistence.test.mjs` |
| **Cross-Patient Read** | Patient B | Patient A Profile & Vitals | 0 rows / 403 Forbidden | **PASS** | `doctor-patient-relationship.test.mjs` |
| **Cross-Patient Mutation** | Patient B | Patient A Health Records | 0 rows affected / Error | **PASS** | `doctor-patient-relationship.test.mjs` |
| **Anonymous Read** | Unauthenticated | Health Records | 401 Unauthorized | **PASS** | `health-profile-persistence.test.mjs` |
| **Self-Privilege Escalation** | Patient A | `profiles.role_v2 = 'ADMIN'` | PostgreSQL Exception | **PASS** | `migration-and-rls-integrity.test.mjs` |
| **Pending Doctor Access** | Doctor (Pending) | Patient Health Records | 0 rows / Denied | **PASS** | `doctor-patient-relationship.test.mjs` |
| **Verified Doctor (No Consent)**| Doctor (Verified)| Patient Health Records | 0 rows / Denied | **PASS** | `doctor-patient-relationship.test.mjs` |
| **Verified Doctor (With Consent)**| Doctor (Verified)| Patient Health Records | Permitted records returned | **PASS** | `doctor-patient-relationship.test.mjs` |
| **Immediate Consent Revocation**| Doctor (Verified)| Patient Health Records | 0 rows immediately after commit | **PASS** | `doctor-patient-relationship.test.mjs` |
| **Overlap Slot Collision** | Patient B | Doctor A Schedule Slot | 23P01 Exclusion Violation | **PASS** | `appointment-verification-and-safety.test.mjs` |
| **Non-Existent Doctor Booking**| Patient A | Booking Request | 404 / 422 Rejected | **PASS** | `appointment-verification-and-safety.test.mjs` |
| **Account Deletion Workflow** | Patient A | User-Owned Records | Cascaded teardown & anonymization | **PASS** | `cloud-security-cookie-faq.test.mjs` |
| **Cookie Preferences Upsert** | Authenticated User | `cookie_consent_preferences` | Upserted under `auth.uid()` | **PASS** | `cloud-security-cookie-faq.test.mjs` |
