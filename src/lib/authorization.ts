import { NextRequest } from "next/server";
import { getSupabaseServerClient } from "@/lib/supabase-server";

export type SystemRole =
  | "PATIENT"
  | "DOCTOR"
  | "ADMIN"
  | "PARAMEDIC"
  | "DISPATCHER";

export interface RequestingUser {
  id: string;
  email: string | null;
  role: SystemRole;
}

/**
 * Centrally validates caller identity from Supabase Auth and loads the role
 * from the database. getUser() validates the JWT with the Auth server;
 * getSession() alone must not be used as the authorization boundary.
 */
export async function getAuthenticatedUser(_req?: NextRequest): Promise<RequestingUser | null> {
  const supabase = await getSupabaseServerClient();

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) return null;

  try {
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("role, role_v2")
      .eq("id", user.id)
      .maybeSingle();

    if (!profileError && profile) {
      const rawRole = String(profile.role_v2 || profile.role || "PATIENT").toUpperCase();
      const allowed: SystemRole[] = ["PATIENT", "DOCTOR", "ADMIN", "PARAMEDIC", "DISPATCHER"];
      if (allowed.includes(rawRole as SystemRole)) {
        return {
          id: user.id,
          email: user.email ?? null,
          role: rawRole as SystemRole,
        };
      }
    }
  } catch (lookupErr) {
    console.warn("[authorization] profiles lookup warning:", lookupErr);
  }

  // Never trust privileged roles from user-editable JWT metadata (user.user_metadata.role).
  // If the profiles table row is missing or still being provisioned, strictly default to PATIENT.
  return {
    id: user.id,
    email: user.email ?? null,
    role: "PATIENT",
  };
}

/**
 * Clinical sharing requires an approved doctor and an active, unexpired
 * patient-specific sharing permission. An appointment is never sufficient.
 * Data access must also be enforced by database RLS.
 */
export async function canDoctorAccessPatient(
  doctorId: string,
  patientId: string
): Promise<boolean> {
  if (doctorId === patientId) return false;

  const supabase = await getSupabaseServerClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user || user.id !== doctorId) return false;

  const { data: profile, error: roleError } = await supabase
    .from("profiles")
    .select("role_v2")
    .eq("id", doctorId)
    .maybeSingle();
  if (roleError || profile?.role_v2 !== "DOCTOR") return false;

  const { data: doctor, error: doctorError } = await supabase
    .from("doctor_profiles")
    .select("verification_status")
    .eq("user_id", doctorId)
    .maybeSingle();
  if (doctorError || doctor?.verification_status !== "VERIFIED") return false;

  const { data: sharing, error: sharingError } = await supabase
    .from("health_sharing_permissions")
    .select("expires_at")
    .eq("doctor_id", doctorId)
    .eq("patient_id", patientId)
    .eq("status", "ACTIVE");

  if (sharingError || !sharing?.length) return false;
  return sharing.some(permission =>
    !permission.expires_at || new Date(permission.expires_at).getTime() > Date.now()
  );
}
