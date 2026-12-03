import { type NextRequest } from "next/server";
import { updateSession } from "@/utils/supabase/middleware";

export async function proxy(request: NextRequest) {
  return updateSession(request);
}

export const config = {
  // Only the auth-gated surfaces need the Supabase session refresh; public
  // pages, RSC prefetches, and the 5s now-playing polls skip this hop entirely.
  matcher: [
    "/dashboard/:path*",
    "/write/:path*",
    "/api/auth/:path*",
    "/api/dashboard/:path*",
    "/api/upload/:path*",
    "/api/write/:path*",
    "/music/manage/:path*",
    "/post/:id/preview",
  ],
};
