import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import { UserRole } from "@prisma/client";

export async function GET(req: NextRequest) {
  const locale = req.cookies.get("NEXT_LOCALE")?.value ?? "en";

  const { userId } = await auth();

  let dashboardPath = "tester";
  if (userId) {
    const user = await prisma.user.findUnique({
      where: { clerkId: userId },
      select: { role: true },
    });
    const role = user?.role ?? UserRole.TESTER;
    if (role === UserRole.DEVELOPER) dashboardPath = "dev";
    else if (role === UserRole.ADMIN) dashboardPath = "admin";
  }

  return NextResponse.redirect(new URL(`/${locale}/${dashboardPath}`, req.url));
}
