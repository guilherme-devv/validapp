import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";

export async function GET(req: NextRequest) {
  const locale = req.cookies.get("NEXT_LOCALE")?.value ?? "en";
  const { userId } = await auth();
  if (!userId) return NextResponse.redirect(new URL(`/${locale}/login`, req.url));
  return NextResponse.redirect(new URL(`/${locale}/dev`, req.url));
}
