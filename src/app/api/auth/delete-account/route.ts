import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/authorization";
import { getSupabaseServerClient } from "@/lib/supabase-server";

/**
 * Request account deletion without claiming that erasure has occurred.
 *
 * Full automated erasure is intentionally disabled until the workflow has:
 * - independently verified recent reauthentication;
 * - a durable audit receipt not tied to auth.users ON DELETE CASCADE;
 * - retention, object-storage and OAuth-token cleanup;
 * - resumable, verified auth deletion and session revocation.
 *
 * Never perform partial destructive cleanup or return a fake success response.
 */
export async function POST(request: Request) {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  if (!body || body.confirmation !== "DELETE_MY_ACCOUNT") {
    return NextResponse.json(
      { error: "Explicit confirmation is required." },
      { status: 400 }
    );
  }

  try {
    const supabase = await getSupabaseServerClient();

    const { data: existing, error: lookupError } = await supabase
      .from("account_deletion_requests")
      .select("id, status")
      .eq("user_id", user.id)
      .in("status", ["REQUESTED", "PROCESSING"])
      .order("requested_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (lookupError) throw lookupError;

    if (existing) {
      return NextResponse.json({
        success: false,
        requestAccepted: true,
        status: existing.status,
        deletionRequestId: existing.id,
        message: "An account deletion request is already pending review. Your account has not been deleted.",
      }, { status: 202 });
    }

    const { data, error } = await supabase
      .from("account_deletion_requests")
      .insert({
        user_id: user.id,
        status: "REQUESTED",
        retention_exceptions: [],
      })
      .select("id, status")
      .single();

    if (error || !data) throw error ?? new Error("Deletion request was not persisted");

    return NextResponse.json({
      success: false,
      requestAccepted: true,
      status: data.status,
      deletionRequestId: data.id,
      message: "Your account deletion request was recorded. Your account and medical records have not been deleted. A verified deletion process is required.",
    }, { status: 202 });
  } catch {
    return NextResponse.json({
      success: false,
      error: "Unable to record the account deletion request. No account data was deleted.",
    }, { status: 503 });
  }
}
