# Resend, Email OTP & Authentication Verification

**Document:** `docs/assurance/otp-resend-auth-verification.md`  
**Date:** 2026-11-30  
**Status:** Verification Complete  

---

## 1. Authentication Architecture

```
User Browser (Login UI)
       │
       ▼ (Calls supabase.auth.signInWithOtp({ email }))
Supabase Auth Server (kaqlhhswvbcuzcroysei)
       │
       ▼ (Generates 6-Digit Verification Token)
Email Dispatch Layer:
  - Mode A (Current Active): Supabase Auth Native Mail Service (supabase.co)
  - Mode B (Configured Target): Custom SMTP via Resend (smtp.resend.com) [BLOCKED on DNS domain verification]
       │
       ▼ (User Receives Code & Submits in UI)
supabase.auth.verifyOtp({ email, token, type: 'email' })
       │
       ▼ (Server Validates Cryptographic Token)
Session Issued (Secure HttpOnly Cookies) ──► Profile Loaded ──► Dashboard
```

---

## 2. Security & Rate-Limiting Guarantees

1. **Native Cryptographic Token Handling**: Plaintext OTP codes are never stored in application database tables, browser `localStorage`, or application logs.
2. **Brute Force & Flooding Protection**:
   - The UI enforces a 60-second cooldown timer between resend requests.
   - Supabase Auth applies exponential backoff on repeated failed verification attempts.
3. **Identity Verification vs. Authorization**:
   - Successful OTP verification proves email control, but does NOT grant elevated privileges.
   - User role is resolved strictly from `public.profiles.role_v2`. A newly verified email account always enters as a `PATIENT`.
4. **Google OAuth Flow**:
   - Handled via `supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo } })`.
   - Desktop and mobile browsers return to `/auth/callback`, which exchanges the authorization code for a session on the server side without exposing access tokens in URL fragments.
