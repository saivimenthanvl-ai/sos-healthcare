# Clinical Authorization Matrix & Policy Contract

**Document:** `docs/assurance/authorization-matrix.md`  
**Date:** 2026-11-30  
**Status:** Architecture and Enforcement Verified  

---

## 1. Formal Clinical Authorization Contract

Access to protected health information (PHI) in SOS Healthcare is determined by an 11-dimension decision tuple:

$$\mathcal{D} = \langle \text{Subject}, \text{Role}, \text{Verification}, \text{OrgScope}, \text{Relationship}, \text{Consent}, \text{Category}, \text{Purpose}, \text{TimeWindow}, \text{Status}, \text{BreakGlass} \rangle$$

| Dimension | Rule & Verification Standard |
| :--- | :--- |
| **1. Authenticated Identity** | Derived exclusively from `auth.uid()` via cryptographic JWT verified by Supabase Auth. Client-supplied IDs in request payloads are discarded. |
| **2. Trusted Role** | Resolved server-side from `public.profiles.role_v2`. Any client-supplied claims or `raw_user_meta_data.role` are ignored. |
| **3. Doctor Verification** | Clinicians must have `doctor_profiles.verification_status = 'VERIFIED'`. Pending or self-registered doctors have zero clinical access. |
| **4. Hospital Scope** | Facility-scoped administrative actions are constrained to `doctor_profiles.hospital_id` or `hospitals.id`. |
| **5. Care Relationship** | A verifiable active clinical encounter must exist (confirmed appointment or registered care episode). |
| **6. Explicit Sharing Consent** | The patient must have granted affirmative consent (`public.health_sharing_permissions` or `patient_profiles.pre_arrival_sharing_consent`). |
| **7. Permitted Categories** | Scoped strictly to necessary clinical observation domains (e.g., vitals, allergies, medications). |
| **8. Authorized Purpose** | Legitimate medical evaluation, emergency triage, or active consultation. |
| **9. Effective Time Window** | Permissions enforce `starts_at <= now() < expires_at`. Expired consents immediately deny access. |
| **10. Status / Revocation** | Consents must have `status = 'ACTIVE'`. Transition to `'WITHDRAWN'` or `'REVOKED'` immediately revokes query access. |
| **11. Emergency Break-Glass** | Break-glass access requires explicit protocol invocation with mandatory immutable audit logging; never enabled as an unrestricted bypass. |

---

## 2. Multi-Role Permissions Matrix

| Resource Table | Anonymous | Patient (Owner) | Patient (Other) | Unverified Doctor | Authorized Doctor | Platform Admin |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| `public.profiles` | DENIED | SELECT, UPDATE | DENIED | DENIED | DENIED | SELECT (Non-PHI) |
| `public.patient_profiles` | DENIED | ALL | DENIED | DENIED | SELECT (If Consented) | DENIED |
| `public.health_records` | DENIED | ALL | DENIED | DENIED | SELECT (If Consented) | DENIED |
| `public.consent_events` | DENIED | SELECT, INSERT | DENIED | DENIED | DENIED | DENIED |
| `public.appointments` | DENIED | SELECT, INSERT | DENIED | DENIED | SELECT, UPDATE (Assigned) | SELECT (Audit) |
| `public.appointment_requests`| DENIED | SELECT, INSERT, DELETE | DENIED | DENIED | SELECT, UPDATE (Targeted) | SELECT (Audit) |
| `public.admin_inquiries` | INSERT (NEW) | SELECT (Own) | DENIED | DENIED | DENIED | SELECT, UPDATE |
| `public.device_connections` | DENIED | SELECT, INSERT, UPDATE, DELETE | DENIED | DENIED | DENIED | DENIED |
| `public.account_deletion_requests` | DENIED | SELECT, INSERT | DENIED | DENIED | DENIED | SELECT |
