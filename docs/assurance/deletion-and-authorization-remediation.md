# Security remediation: deletion request and doctor authorization

This change deliberately **does not claim to implement complete account deletion**.

## Immediate safety changes
- The deletion endpoint no longer erases partial health data, marks an incomplete process COMPLETED, silently ignores Auth deletion errors, or claims global session invalidation.
- It records a durable **REQUESTED** row only and returns HTTP 202 with `success: false`; if persistence fails, it returns HTTP 503 with no destructive changes.
- Repeated requests return the existing pending request.
- Doctor access now requires the authenticated doctor's own identity, an approved DOCTOR profile and active patient-specific sharing consent. An appointment alone does not authorize access.
- No production database changes were made.

## Remaining release blockers
- `account_deletion_requests.user_id` currently has `ON DELETE CASCADE` to `auth.users`. A future migration must create a retention-safe receipt with no identifying linkage after deletion.
- Build a staged, idempotent deletion orchestration with a recent reauthentication proof, server-side revocation, approved retention matrix, user-owned storage cleanup, external provider token revocation, and verified Auth identity deletion. Never clear clinical rows before these dependencies are proven safe.
- Confirm and test existing session-token invalidation versus JWT expiration; `signOut` alone does not invalidate issued access JWTs.
- Add real authenticated patient/doctor integration tests, staged deletion tests and independent clinical adjudication. No simulated evidence may be reported as an independent review.
- Review the `public.spatial_ref_sys` exposure separately. It is a public PostGIS reference table; do not blindly apply RLS.
- Verify the dashboard accounts for HTTP 202 pending status; it must not display “Account deleted.”

This work should be reviewed and tested in staging before merging or releasing. 
