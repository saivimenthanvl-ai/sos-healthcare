/**
 * Preserves the canonical legal name as registered across all interface languages.
 * User registered identity must remain verbatim in the script it was registered in
 * across all 25 supported locales.
 */
export function getLocalizedPatientName(
  fullName: string | null | undefined,
  _lang?: string
): string {
  if (!fullName) return "Patient";
  const trimmed = fullName.trim();
  return trimmed.length > 0 ? trimmed : "Patient";
}
