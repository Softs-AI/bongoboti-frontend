import { NextRequest, NextResponse } from "next/server";

/**
 * 301 redirect `?page=1` → clean URL without page.
 * Fixes Google Search Console: "Alternative page with proper canonical tag"
 * for /brand/.../?page=1, /category/.../?page=1, /products?page=1, etc.
 */
export function middleware(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;
  const page = searchParams.get("page");

  if (page !== "1") {
    return NextResponse.next();
  }

  const clean = request.nextUrl.clone();
  clean.searchParams.delete("page");

  // Drop empty search string so we get /products not /products?
  const qs = clean.searchParams.toString();
  clean.search = qs ? `?${qs}` : "";

  return NextResponse.redirect(clean, 301);
}

export const config = {
  matcher: [
    "/products",
    "/brand/:path*",
    "/category/:path*",
    "/origin/:path*",
    "/main-category/:path*",
    "/combo",
    "/offers",
    "/best-seller",
    "/new-arrival",
    "/reviews",
  ],
};
