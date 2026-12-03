import { createHmac } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/utils/supabase/admin";
import { createPublicClient } from "@/utils/supabase/server";

const UUID_RE = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;

// Crawlers that render pages run the script that calls this route, and they
// say who they are. A missing user agent is treated the same way.
const BOT_RE =
  /bot|crawl|spider|slurp|headless|lighthouse|pagespeed|preview|monitor/i;

// The owner's Supabase session cookie (sb-<ref>-auth-token, sometimes chunked).
const OWNER_COOKIE_RE = /^sb-.+-auth-token/;

/**
 * Who is reading, as a keyed hash that changes every day and differs per post,
 * or null when the read shouldn't count: a development server, a crawler, or
 * the owner looking at their own writing. The address never leaves this
 * function, and the hash can't be turned back into one without the key.
 */
function countedVisitor(request: NextRequest, postId: string): string | null {
  if (process.env.NODE_ENV !== "production") return null;

  const userAgent = request.headers.get("user-agent") ?? "";
  if (!userAgent || BOT_RE.test(userAgent)) return null;

  const isOwner = request.cookies
    .getAll()
    .some((cookie) => OWNER_COOKIE_RE.test(cookie.name));
  if (isOwner) return null;

  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) {
    // fail loudly: without the key no read can be recorded at all
    throw new Error("SUPABASE_SERVICE_ROLE_KEY is not set");
  }

  const address =
    request.headers.get("x-real-ip") ??
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "";
  const day = new Date().toISOString().slice(0, 10);

  return createHmac("sha256", key)
    .update([day, postId, address, userAgent].join("\n"))
    .digest("hex");
}

/**
 * Reports a read and answers with the post's current count. A visitor counts
 * once per post per day (see supabase/migrations/20261203_post_reads.sql);
 * everyone else just gets the number.
 */
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  if (!UUID_RE.test(id)) {
    return NextResponse.json({ error: "Invalid post id" }, { status: 400 });
  }

  try {
    const visitor = countedVisitor(request, id);
    let viewCount: number | null;

    if (visitor) {
      const { data, error } = await createAdminClient().rpc(
        "record_post_read",
        { p_post_id: id, p_visitor: visitor }
      );
      if (error) throw error;
      viewCount = data;
    } else {
      const { data, error } = await createPublicClient()
        .from("posts")
        .select("view_count")
        .eq("id", id)
        .maybeSingle();
      if (error) throw error;
      viewCount = data ? (data.view_count ?? 0) : null;
    }

    // a draft or an id that doesn't exist
    if (viewCount === null) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }

    return NextResponse.json({ view_count: viewCount });
  } catch (error) {
    console.error("Error recording post read:", error);
    return NextResponse.json(
      { error: "Failed to record read" },
      { status: 500 }
    );
  }
}
