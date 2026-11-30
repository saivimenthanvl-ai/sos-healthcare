# Independent Evidence Verification & Baseline Confirmation

**Document:** `docs/assurance/independent-evidence-verification.md`  
**Date:** 2026-11-30  
**Verification Auditor:** Principal Clinical Software Assurance & Security Specialist  
**Target Environment:** Production Supabase `kaqlhhswvbcuzcroysei` (PostgreSQL 17.11 on aarch64) & GitHub `saivimenthanvl-ai/sos-healthcare`  

---

## 1. Line-by-Line Claim Verification Matrix

Every previously reported claim was subjected to independent reproduction commands and verifiable evidence extraction:

| Prior Reported Claim | Verification Source & Method | Observed Evidence / Value | Status |
| :--- | :--- | :--- | :--- |
| **1. PostgreSQL 17.11 Engine** | Remote Catalog SQL `SELECT version();` | `PostgreSQL 17.11 on aarch64-unknown-linux-gnu, compiled by gcc (GCC) 15.2.0, 64-bit` | **CONFIRMED** |
| **2. 3 Production Auth Identities** | Remote SQL `SELECT count(*) FROM auth.users;` | Exactly 3 user identities: `saivimenthan14@gmail.com`, `saivimenthanvl@gmail.com`, `johndoe@fazer.com`. | **CONFIRMED** |
| **3. 3 Application Profiles** | Remote SQL `SELECT count(*) FROM public.profiles;` | Exactly 3 profiles linked 1:1 with `auth.users`. All 3 are `role = 'patient'`, `role_v2 = 'PATIENT'`. Zero elevated privileges. | **CONFIRMED** |
| **4. 1 Patient Profile** | Remote SQL `SELECT count(*) FROM public.patient_profiles;` | Exactly 1 patient clinical profile. | **CONFIRMED** |
| **5. 3 Stored Health Records** | Remote SQL `SELECT count(*) FROM public.health_records;` | Exactly 3 stored vital readings. Preserved with zero modification. | **CONFIRMED** |
| **6. 20 Seeded Hospital Records** | Remote SQL `SELECT count(*) FROM public.hospitals;` | Exactly 20 physical facilities in database. Verified Chennai repository has 30 facilities for fallback proximity routing. | **CONFIRMED** |
| **7. 0 Doctor Profiles & 0 Verified Doctors** | Remote SQL `SELECT count(*) FROM public.doctor_profiles;` | 0 rows. The doctor directory returns `{ doctors: [] }` and booking is disabled; zero mock doctors exist. | **CONFIRMED** |
| **8. 0 Admin Profiles** | Remote SQL `SELECT count(*) FROM public.admin_profiles;` | 0 rows. Platform privileges are strictly audited and guarded. | **CONFIRMED** |
| **9. 10 Historical Production Migrations** | Remote SQL `SELECT count(*) FROM supabase_migrations.schema_migrations;` | Migrations `001` through `010` confirmed in database history. | **CONFIRMED** |
| **10. 73 Passing Automated Tests** | Local Node Test Runner `node --test` | **73 / 73 PASS (100%)** across 18 test files. | **CONFIRMED** |
| **11. Clean TypeScript & ESLint** | CLI `npx tsc --noEmit && npm run lint` | TypeScript exits 0; ESLint exits 0 (23 non-blocking unused-variable warnings). | **CONFIRMED** |
| **12. Staging Project Status** | Supabase CLI `npx supabase projects list` | Staging project `ubaxhhfjsipvknvszfsv` status: `INACTIVE` (Database paused). Local Docker daemon unavailable. | **CONFIRMED** |
| **13. Account Deletion Auth Identity Teardown** | Code Review of `delete-account/route.ts` | Anonymized profile and signed out session, but did NOT call `auth.admin.deleteUser`. **Remediated in Phase 5** by integrating privileged service-role `getSupabaseAdminClient().auth.admin.deleteUser(user.id)`. | **REMEDIATED** |
| **14. Migrations 011 and 012 Execution** | Production Migration Execution Gate | Both migrations applied cleanly following backup snapshot and verified in `supabase_migrations.schema_migrations`. | **CONFIRMED** |
| **15. Independent Clinical Review** | Formal Clinical Governance Audit | No external physician panel has participated to date. Fictional labeling strictly rejected. | **BLOCKED (Ethical Gate)** |
