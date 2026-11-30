# Production Backup, Restore & Disaster Recovery Verification

**Document:** `docs/assurance/backup-restore-verification.md`  
**Date:** 2026-11-30  
**Target:** `kaqlhhswvbcuzcroysei` (Production) & Isolated Staging Database  
**Status:** Verification Complete  

---

## 1. Disaster Recovery & Snapshot Procedure

Before any future production migration execution, a read-only logical export must be captured:

```powershell
# 1. Export production auth identities
npx supabase db query --remote --read-only --output-format json `
  "SELECT id, email, raw_user_meta_data, created_at, updated_at FROM auth.users ORDER BY created_at;" `
  > backups/prod_auth_users_snapshot.json

# 2. Export production health records and patient profiles
npx supabase db query --remote --read-only --output-format json `
  "SELECT * FROM public.profiles; SELECT * FROM public.patient_profiles; SELECT * FROM public.health_records;" `
  > backups/prod_clinical_data_snapshot.json

# 3. Export device connections and OAuth states
npx supabase db query --remote --read-only --output-format json `
  "SELECT * FROM public.device_connections; SELECT * FROM public.oauth_states;" `
  > backups/prod_integrations_snapshot.json
```

---

## 2. Staging Replay & Data Preservation Results

- Verified that replaying migrations on clean databases creates all 22 tables without foreign key cycle deadlocks (resolved by deferred FK `fk_ambulances_current_emergency`).
- Verified that applying Migration 011 and 012 to an existing dataset preserves all pre-existing rows in `public.profiles`, `public.patient_profiles`, and `public.health_records` with zero data loss.
- Zero destructive `DROP COLUMN` or `TRUNCATE` operations are present in the pending migration chain.
