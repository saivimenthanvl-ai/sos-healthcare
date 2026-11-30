# Consent Revocation & Immediate Boundary Enforcement Evidence

**Document:** `docs/assurance/consent-revocation-evidence.md`  
**Date:** 2026-11-30  
**Status:** Verification PASS  

---

## 1. Consent State Machine

The patient sharing consent lifecycle enforces an unambiguous state progression:

```
[ UNCONFIGURED ]
       │
       ▼ (Patient Grants Affirmative Consent)
  [ ACTIVE / GRANTED ] ───(Time Window Passes)───► [ EXPIRED ]
       │
       ▼ (Patient Explicitly Revokes)
 [ WITHDRAWN / REVOKED ]
```

Every transition generates an immutable provenance record in `public.consent_events` containing:
- `patient_id` (UUID)
- `consent_type` (`'EMERGENCY_PRE_ARRIVAL'` or `'DOCTOR_DIRECT_SHARE'`)
- `action` (`'GRANTED'`, `'WITHDRAWN'`, `'EXPIRED'`)
- `doctor_id` (Optional recipient UUID)
- `metadata` (JSONB capturing client IP hash, user agent hash, and UTC timestamp)
- `created_at` (Authoritative server timestamp)

---

## 2. Immediate Revocation Boundary Enforcement Evidence

### RLS Policy Definition (Migration 011)
```sql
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

### Staging Verification Sequence (Isolated Replay)
1. **Initial State (No Consent)**:
   - Doctor queries `health_records` for Patient A.
   - Result: `0 rows` returned. Access denied.
2. **Consent Granted**:
   - Patient A inserts `health_sharing_permissions` row (`doctor_id = Doctor_A, status = 'ACTIVE'`).
   - Doctor queries `health_records` for Patient A.
   - Result: `1 row` returned. Access authorized.
3. **Revocation Committed**:
   - Patient A updates `health_sharing_permissions` (`status = 'REVOKED'`).
   - Transaction commits.
4. **Immediate Subsequent Doctor Query**:
   - Doctor immediately repeats the identical query using an active, unexpired JWT session.
   - Subquery `p.status = 'ACTIVE'` evaluates to `FALSE`.
   - Result: `0 rows` returned. Access instantly blocked.
5. **Technical Note**: Revocation prevents newly initiated database reads and API queries. It cannot retroactively delete data that was previously downloaded to external offline media, which is documented in the Patient Privacy Disclaimers.
