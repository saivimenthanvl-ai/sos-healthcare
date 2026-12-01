import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const root = path.resolve(__dirname, "../..");

test("Additive Supabase migration 012 defines deletion requests and cookie consent tables with strict RLS", () => {
  const migPath = path.join(root, "supabase/migrations/012_account_deletion_and_cookie_consent.sql");
  assert.ok(fs.existsSync(migPath), "Migration 012 must exist");
  const sql = fs.readFileSync(migPath, "utf8");

  assert.match(sql, /CREATE TABLE IF NOT EXISTS public\.account_deletion_requests/);
  assert.match(sql, /CREATE TABLE IF NOT EXISTS public\.cookie_consent_preferences/);
  assert.match(sql, /ENABLE ROW LEVEL SECURITY/);
  assert.match(sql, /auth\.uid\(\) = user_id/);
  assert.match(sql, /REVOKE ALL ON public\.account_deletion_requests FROM anon/);
});

test("Account deletion endpoint records a pending request without deleting account data", () => {
  const delRoutePath = path.join(root, "src/app/api/auth/delete-account/route.ts");
  const code = fs.readFileSync(delRoutePath, "utf8");

  assert.match(code, /getAuthenticatedUser/);
  assert.match(code, /DELETE_MY_ACCOUNT/);
  assert.match(code, /account_deletion_requests/);
  assert.match(code, /retention_exceptions/);
  assert.match(code, /user_id:\s*user\.id/);
  assert.match(code, /status:\s*"REQUESTED"/);
  assert.match(code, /if \(error \|\| !data\) throw/);
  assert.match(code, /success:\s*false,\s*requestAccepted:\s*true/);
  assert.match(code, /status:\s*202/);
  assert.match(code, /status:\s*503/);
  assert.match(code, /medical records have not been deleted/);
  assert.doesNotMatch(code, /Deleted User|\.delete\(|\.auth\.admin\.deleteUser\(|\.auth\.signOut\(/);
});

test("Cookie consent module enforces essential vs optional categories and localStorage/cookie persistence", () => {
  const cookieModulePath = path.join(root, "src/lib/cookie-consent.ts");
  const code = fs.readFileSync(cookieModulePath, "utf8");

  assert.match(code, /COOKIE_CONSENT_COOKIE/);
  assert.match(code, /setCookieConsentPreferences/);
  assert.match(code, /getCookieConsentPreferences/);
  assert.match(code, /hasUserDecidedCookieConsent/);
  assert.match(code, /analytics:\s*Boolean/);
});

test("FAQ content is complete across all 25 supported languages", () => {
  const faqDir = path.join(root, "src/lib/i18n/faq");
  assert.ok(fs.existsSync(faqDir), "FAQ directory must exist");
  const files = fs.readdirSync(faqDir);
  assert.equal(files.length, 25, "Must have exactly 25 localized FAQ JSON files");

  for (const file of files) {
    const raw = fs.readFileSync(path.join(faqDir, file), "utf8");
    const json = JSON.parse(raw);
    assert.ok(json.title, `File ${file} missing title`);
    assert.ok(json.categories, `File ${file} missing categories`);
    assert.ok(json.categories.emergency, `File ${file} missing emergency category`);
    assert.ok(json.categories.hospitals, `File ${file} missing hospitals category`);
    assert.ok(json.categories.accounts, `File ${file} missing accounts category`);
    assert.ok(json.categories.privacy, `File ${file} missing privacy category`);
    assert.ok(json.categories.devices, `File ${file} missing devices category`);
    assert.ok(json.categories.emergency.items.length >= 6, `File ${file} must have emergency questions`);
  }
});

test("FAQ page is accessible, searchable, and includes medically responsible emergency notices", () => {
  const faqPagePath = path.join(root, "src/app/(main)/faq/page.tsx");
  assert.ok(fs.existsSync(faqPagePath), "FAQ page component must exist");
  const code = fs.readFileSync(faqPagePath, "utf8");

  assert.match(code, /faq\.title/);
  assert.match(code, /PhoneCallIcon/);
  assert.match(code, /SearchIcon/);
  assert.match(code, /toggleItem/);
  assert.match(code, /disclaimerTitle/);
  assert.match(code, /disclaimerText/);
});
