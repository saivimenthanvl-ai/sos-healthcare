# Healthcare Data Retention & Deletion Lifecycle Matrix

**Document:** `docs/assurance/data-retention-matrix.md`  
**Date:** 2026-11-30  
**Status:** Policy & Compliance Document  

---

## 1. Statutory Retention vs. Patient Deletion Matrix

Under HIPAA (45 CFR § 164.316(b)(2)), GDPR (Article 17(3)(b)), and Indian Digital Personal Data Protection (DPDP) Act, clinical records and audit logs are governed by statutory retention obligations that take precedence over unconditional erasure requests:

| Data Category | Table Name | Action on Deletion Request | Statutory Legal Justification |
| :--- | :--- | :--- | :--- |
| **Authentication Identity** | `auth.users` | Anonymized / Disabled / Purged | Terminate active credentials and invalidate all sessions. |
| **Common Profile** | `public.profiles` | Anonymized (`"Deleted Patient"`, `phone=null`, `avatar=null`) | Preserve foreign-key consistency while scrubbing all PII. |
| **Patient Profile** | `public.patient_profiles` | **PURGED** | Scrubbed completely from database. |
| **Clinical Records** | `public.health_records` | **PURGED** (or archived to cold audit vault if care episode active) | Scrubbed from production operational database. |
| **Consultation Requests** | `public.appointment_requests` | **PURGED** | Deleted upon account deletion. |
| **Emergency Contacts** | `public.emergency_contacts` | **PURGED** | Immediate removal of third-party personal numbers. |
| **Connected Devices** | `public.device_connections` | **PURGED** | Revoke OAuth access & refresh tokens from external vendors. |
| **OAuth CSRF Nonces** | `public.oauth_states` | **PURGED** | Deleted on account deletion. |
| **Consent Event History** | `public.consent_events` | **PURGED** | Cascaded with patient account. |
| **Security & Inquiry Logs** | `public.admin_inquiries` | **RETAINED (De-identified)** | Retained for 7 years under statutory healthcare dispute and fraud prevention audit compliance. |
| **Deletion Audit Trail** | `public.account_deletion_requests` | **RETAINED** | Non-PII audit record documenting exact deletion timestamp and receipt ID. |
| **Database Backups** | Encrypted Snapshot Backups | **AGING EXPIRATION** | Retained in write-once immutable storage until normal rolling backup expiry (typically 30 days). |

---

## 2. Retention Disclaimers & Truthful Communications

1. The patient interface explicitly warns users that past security audit logs are retained under regulatory compliance without PII.
2. The platform never makes the legally false or technically impossible claim that data is instantly removed from cold database backups. Backups age out according to standard rolling retention schedules.
