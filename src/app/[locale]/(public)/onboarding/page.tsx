import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { prisma } from "@/lib/prisma";
import { UserRole } from "@prisma/client";
import OnboardingForm from "@/components/onboarding/OnboardingForm";

export default async function OnboardingPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { userId } = await auth();
  if (!userId) redirect("/login");

  const { locale } = await params;

  const user = await prisma.user.findUnique({
    where: { clerkId: userId },
    select: { onboardingDone: true, role: true },
  });

  if (user?.onboardingDone) {
    const role = user.role ?? UserRole.TESTER;
    const dashboardPath = role === UserRole.DEVELOPER ? "dev" : role === UserRole.ADMIN ? "admin" : "tester";
    redirect(`/${locale}/${dashboardPath}`);
  }

  const t = await getTranslations({ locale, namespace: "onboarding" });

  return (
    <OnboardingForm
      locale={locale}
      labels={{
        title: t("title"),
        subtitle: t("subtitle"),
        tester: t("tester"),
        testerDesc: t("testerDesc"),
        developer: t("developer"),
        developerDesc: t("developerDesc"),
        submit: t("submit"),
        submitting: t("submitting"),
        error: t("error"),
      }}
    />
  );
}
