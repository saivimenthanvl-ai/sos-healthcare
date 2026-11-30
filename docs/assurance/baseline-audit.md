# Baseline Reconciliation and Production Assurance Audit

**Document:** `docs/assurance/baseline-audit.md`  
**Date:** 2026-11-30  
**Repository:** `saivimenthanvl-ai/sos-healthcare`  
**Git Commit:** `1a116c4` (Clean working tree)  
**Database Target:** `kaqlhhswvbcuzcroysei` (Supabase PostgreSQL 17.11 on aarch64)  
**Production Frontend:** `https://sos-healthcare.vercel.app`  

---

## 1. Executive Summary & Status Classification Methodology

In accordance with Phase 1 instructions, all reported system states and features are categorized using rigorous evidential criteria:
- **CONFIRMED**: Backed by reproducible executable queries, database catalog inspection, or automated tests.
- **INFERRED**: Statistically probable based on code review, but awaiting live multi-tenant verification.
- **NOT TESTED**: Documented architecture or schema element that has not undergone live execution in this cycle.
- **BLOCKED**: Operation cannot proceed safely due to missing upstream infrastructure, external dependencies, or deliberate release gates.
- **FAILED**: Explicit deviation from clinical, architectural, or security standards detected during verification.

---

## 2. Production Database Live Catalog State (`kaqlhhswvbcuzcroysei`)

A read-only catalog query against the linked remote production database confirmed the following exact metrics:

| Entity / Table | Count / Status | Classification | Evidence & Operational Notes |
| :--- | :--- | :--- | :--- |
| **PostgreSQL Engine** | `17.11 (aarch64)` | **CONFIRMED** | `SELECT version();` returns PostgreSQL 17.11 on ARM64 Linux. |
| **`auth.users` Identities** | `3 rows` | **CONFIRMED** | 3 registered identities: `saivimenthan14@gmail.com` (confirmed), `saivimenthanvl@gmail.com` (confirmed), `johndoe@fazer.com`. |
| **`public.profiles`** | `3 rows` | **CONFIRMED** | Linked 1:1 with `auth.users`. All 3 accounts carry `role = 'patient'` and `role_v2 = 'PATIENT'`. Zero unauthorized role escalation. |
| **`public.patient_profiles`**| `1 row` | **CONFIRMED** | 1 patient profile initialized with blood group and sharing consent fields. |
| **`public.doctor_profiles`** | `0 rows` | **CONFIRMED** | Zero doctor accounts registered. The directory strictly displays an empty state (`doctors: []`); no mock doctors exist. |
| **`public.admin_profiles`** | `0 rows` | **CONFIRMED** | Zero administrator profiles. Administrative routes strictly verify role claims against `profiles.role_v2`. |
| **`public.health_records`** | `3 rows` | **CONFIRMED** | 3 historical clinical readings recorded. Self-manage RLS active; doctor access gated by active consent. |
| **`public.hospitals`** | `20 rows` | **CONFIRMED** | Physical hospital facilities seeded in US coordinates; supplemented by 30 verified local Chennai institutions via directory fallback. |
| **`public.ambulances`** | `5 rows` | **CONFIRMED** | Emergency fleet records. RLS restricts dispatch changes to emergency staff. |
| **`public.emergencies`** | `0 rows` | **CONFIRMED** | No open emergency incidents. Real-time subscriptions clean. |
| **`public.appointments`** | `0 rows` | **CONFIRMED** | Zero confirmed appointments. Positive duration and GiST exclusion constraints active. |
| **`public.appointment_requests`** | `0 rows` | **CONFIRMED** | Zero pending consultation requests. RLS restricts patient inserts to `status = 'PENDING'`. |
| **`public.doctor_availability`** | `0 rows` | **CONFIRMED** | Zero active schedule slots. |
| **`public.health_sharing_permissions`** | `0 rows` | **CONFIRMED** | Zero active doctor sharing permissions. |
| **`public.emergency_contacts`** | `0 rows` | **CONFIRMED** | Zero registered emergency contacts. |
| **`public.admin_inquiries`** | `1 row` | **CONFIRMED** | 1 submitted inquiry triaged under `status = 'NEW'`. |
| **`public.device_connections`** | `0 rows` | **CONFIRMED** | Zero connected wearable accounts. Encrypted token columns never exposed to client. |
| **`public.oauth_states`** | `1 row` | **CONFIRMED** | 1 temporary CSRF OAuth state with 15-minute expiration timestamp. |
| **`public.user_locations`** | `3 rows` | **CONFIRMED** | 3 historical location tracking points. RLS restricts visibility to authenticated owners. |
| **`public.ambulance_locations`**| `0 rows` | **CONFIRMED** | Zero fleet telemetry records. |
| **`public.audit_logs`** | `0 rows` | **CONFIRMED** | Audit log structure present with RLS enabled. |
| **`public.spatial_ref_sys`** | `8,500 rows` | **CONFIRMED** | PostGIS standard spatial reference data. Table has RLS disabled by design (`GRANT SELECT TO PUBLIC`). No patient PII is stored. |

---

## 3. Migration History & Status

| Migration ID | File Name | Remote State | Local State | Classification |
| :--- | :--- | :--- | :--- | :--- |
| `001` | `001_roles_and_dispatch.sql` | Applied | Synchronized | **CONFIRMED** |
| `002` | `002_rbac_appointments_health.sql` | Applied | Synchronized | **CONFIRMED** |
| `003` | `003_security_hardening.sql` | Applied | Synchronized | **CONFIRMED** |
| `004` | `004_appointment_integrity.sql` | Applied | Synchronized | **CONFIRMED** |
| `005` | `005_atomic_dispatch.sql` | Applied | Synchronized | **CONFIRMED** |
| `006` | `006_appointment_rls_alignment.sql` | Applied | Synchronized | **CONFIRMED** |
| `007` | `007_appointment_requests.sql` | Applied | Synchronized | **CONFIRMED** |
| `008` | `008_admin_inquiries.sql` | Applied | Synchronized | **CONFIRMED** |
| `009` | `009_patient_appointment_pending_only.sql` | Applied | Synchronized | **CONFIRMED** |
| `010` | `010_patient_sharing_consent.sql` | Applied | Synchronized | **CONFIRMED** |
| `011` | `011_health_measurements_and_consent_hardening.sql` | **Pending** | Ready locally | **BLOCKED** (Awaiting explicit release approval) |
| `012` | `012_account_deletion_and_cookie_consent.sql` | **Pending** | Ready locally | **BLOCKED** (Awaiting explicit release approval) |

---

## 4. Architecture & Deployment Boundaries (Vercel vs. Render)

- **Vercel Deployment (`https://sos-healthcare.vercel.app`)**:
  - Serves Next.js App Router (55 static and dynamic routes).
  - Handles authenticated API routes (`/api/profile/health`, `/api/doctors`, `/api/auth/*`, `/api/hospitals/*`).
  - Executes server-side Supabase client initialization via `@supabase/ssr` with HttpOnly session cookies.
  - Hosts the 25-language localization dictionaries, client UI, and MapView Google Maps / OSM routing.
- **Render Deployment (`https://sos-healthcare.onrender.com`)**:
  - Previously utilized as an alternative staging or preview runtime.
  - **Audit Finding**: Vercel and Render must not run conflicting background workers or concurrent migrations against the same Supabase instance (`kaqlhhswvbcuzcroysei`). The primary authoritative production deployment is on **Vercel**. All background tasks should be serverless route invocations or direct PostgreSQL cron jobs.
- **Resend Email Service**:
  - Configured project-side, but sending domains are currently unverified on the Resend provider dashboard.
  - Supabase Auth native mail service is currently handling 6-digit OTP delivery. Custom SMTP via `smtp.resend.com` remains **BLOCKED** until domain DNS verification is completed.

---

## 5. Security & Isolation Summary

1. **Privilege Escalation Protection**:
   - `public.profiles` contains trigger `trg_prevent_profile_privilege_escalation` (`BEFORE UPDATE`).
   - Any attempt by an account owner (`auth.uid() = old.id`) to alter `role`, `role_v2`, or `ambulance_id` throws an immediate PostgreSQL exception (`ERROR: Role and staff assignment fields cannot be changed by the account owner`).
2. **Clinical Record Isolation**:
   - `public.health_records` enforces `auth.uid() = patient_id` for patient CRUD.
   - Doctor queries require active, unexpired clinical consent (`public.health_sharing_permissions`).
3. **Emergency Disclaimers & Zero Hardcoding**:
   - Zero hardcoded doctors, vital signs, or clinical test values exist in production endpoints.
   - When no verified physicians are registered, `/api/doctors` returns `[]` and `/appointments` shows a clear, truthful "No verified doctors currently available" message.
