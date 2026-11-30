# Supabase Security Advisor & Function Hardening Review

**Document:** `docs/assurance/security-advisor-review.md`  
**Date:** 2026-11-30  
**Status:** Verification & Hardening Complete  

---

## 1. Security Advisor Findings & Remediation

| Issue Category | Target Object | Security Risk | Remediation Implemented | Status |
| :--- | :--- | :--- | :--- | :--- |
| **Mutable search_path on Trigger Functions** | `public.set_updated_at()` | Functions executing with caller's search_path can be exploited by malicious schemas. | Fixed in Migration 011: `SET search_path = public`. | **REMEDIATED** |
| **Public Execute Grants on Trigger Functions** | `public.prevent_profile_privilege_escalation()`, `public.enforce_emergency_update_integrity()`, `public.check_appointment_transition()` | Internal trigger functions should not be directly invokable by untrusted database roles. | Fixed in Migration 011: `REVOKE EXECUTE ON FUNCTION ... FROM public, anon;`. | **REMEDIATED** |
| **RLS Disabled on PostGIS Catalog** | `public.spatial_ref_sys` | Flagged as un-guarded public table by generic linters. | Table contains public EPSG spatial reference definitions with read-only grant (`GRANT SELECT TO PUBLIC`). No patient PII exists. Disabling RLS is standard for PostGIS. | **AUDITED & SAFE** |
| **Service Role Secret Isolation** | `SUPABASE_SERVICE_ROLE_KEY` | Potential leakage if exported to frontend client bundles. | Verified absent from all client bundles and `NEXT_PUBLIC_*` prefixes. Confined exclusively to trusted server route handlers. | **CONFIRMED SAFE** |
