import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import { UserRole } from "@prisma/client";

export async function GET(req: NextRequest) {
  const locale = req.cookies.get("NEXT_LOCALE")?.value ?? "en";

  const { userId } = await auth();

  if (!userId) {
    return NextResponse.redirect(new URL(`/${locale}/login`, req.url));
  }

  const user = await prisma.user.findUnique({
    where: { clerkId: userId },
    select: { role: true, onboardingDone: true },
  });

  if (!user?.onboardingDone) {
    return NextResponse.redirect(new URL(`/${locale}/onboarding`, req.url));
  }

  const role = user.role ?? UserRole.TESTER;
  let dashboardPath = "tester";
  if (role === UserRole.DEVELOPER) dashboardPath = "dev";
  else if (role === UserRole.ADMIN) dashboardPath = "admin";

  return NextResponse.redirect(new URL(`/${locale}/${dashboardPath}`, req.url));
}
