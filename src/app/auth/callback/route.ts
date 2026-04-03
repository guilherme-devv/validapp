import { NextRequest, NextResponse } from "next/server";

export function GET(req: NextRequest) {
  // Pega o locale detectado pelo next-intl via cookie
  const locale = req.cookies.get("NEXT_LOCALE")?.value ?? "en";
  return NextResponse.redirect(new URL(`/${locale}/dev`, req.url));
}
