# Hospital & Clinician Data Integrity, Health Records & Temperature Contract

**Document:** `docs/assurance/hospital-doctor-data-integrity.md`  
**Date:** 2026-11-30  
**Status:** Functional and Integrity Verification PASS  

---

## 1. Zero Hardcoded Data Guarantee

In compliance with Phase 8 instructions, the entire application codebase was audited to eliminate mock identities and synthetic clinical readings:
1. **Verified Doctors (`/api/doctors`)**:
   - Strictly queries `public.doctor_profiles` joined with `public.profiles` where `verification_status = 'VERIFIED'`.
   - When no verified doctors exist in the cloud database (current count: 0), the endpoint returns `{ doctors: [] }` rather than fabricating specialists.
   - The appointments user interface displays an informative unavailable notice, disabling booking requests until real clinicians are onboarded.
2. **Clinical Measurements (`/api/profile/health`)**:
   - Never populates dashboards with simulated vitals.
   - Distinct separation between **Operation 1 (PUT: Update Current Health Profile)** and **Operation 2 (POST: Record New Historical Reading)**.
   - Rejects client-supplied `userId` to prevent identity spoofing; user identity is derived strictly from the verified session.

---

## 2. Temperature Unit Contract & Historical Data Interpretation

### Legacy Historical Records
- In production, legacy records in `public.health_records` contain body temperature values such as `98.6`.
- **Contract Rule**: All legacy un-annotated values are strictly interpreted as **Fahrenheit (`FAHRENHEIT`)**. Under no circumstances are existing values silently converted as though they were recorded in Celsius.
- Migration 011 provides `temperature_unit TEXT DEFAULT 'FAHRENHEIT'` to preserve existing clinical integrity.

### Dual Unit Support (Fahrenheit & Celsius)
The `/api/profile/health` endpoint enforces physiological bounds checking based on the explicit unit:
- **Fahrenheit (`FAHRENHEIT`)**: Permitted range: `80.0°F` to `115.0°F`.
- **Celsius (`CELSIUS`)**: Permitted range: `25.0°C` to `45.0°C`.
- Requests outside these valid human physiological thresholds are rejected with HTTP 422 Unprocessable Entity.

---

## 3. Idempotency & Network Retry Safety

- Health record inserts via `POST /api/profile/health` accept an optional `idempotencyKey` string.
- When an identical `idempotencyKey` is provided by the same authenticated patient (e.g. following mobile network jitter or reconnection), the endpoint performs an idempotent lookup via `idx_health_records_patient_idempotency` and returns the existing record with HTTP 200 rather than creating duplicate vital events.
- Legitimate identical readings taken at distinct timestamps without an idempotency key are safely accepted.
