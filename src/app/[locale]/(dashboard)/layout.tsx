import { auth, currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { UserButton } from "@clerk/nextjs";
import { getTranslations } from "next-intl/server";
import { prisma } from "@/lib/prisma";
import { UserRole } from "@prisma/client";
import LocaleSwitcher from "@/components/shared/LocaleSwitcher";

export default async function DashboardLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { userId } = await auth();
  if (!userId) redirect("/login");

  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "dashboard.layout" });

  let user = await prisma.user.findUnique({
    where: { clerkId: userId },
    select: { role: true, name: true, onboardingDone: true },
  });

  if (!user) {
    const clerkUser = await currentUser();
    if (clerkUser) {
      const primaryEmail = clerkUser.emailAddresses.find(
        (e) => e.id === clerkUser.primaryEmailAddressId
      )?.emailAddress;
      if (primaryEmail) {
        const name = [clerkUser.firstName, clerkUser.lastName].filter(Boolean).join(" ") || null;
        user = await prisma.user.upsert({
          where: { clerkId: userId },
          create: { clerkId: userId, email: primaryEmail, name, avatarUrl: clerkUser.imageUrl, role: UserRole.TESTER },
          update: {},
          select: { role: true, name: true, onboardingDone: true },
        });
      }
    }
  }

  if (!user?.onboardingDone) {
    redirect(`/${locale}/onboarding`);
  }

  const role = user?.role ?? UserRole.TESTER;

  const devLinks = [
    { href: "/dev", label: t("nav.dashboard") },
    { href: "/dev/campaigns", label: t("nav.campaigns") },
    { href: "/dev/campaigns/new", label: t("nav.newCampaign") },
  ];

  const testerLinks = [
    { href: "/tester", label: t("nav.testerDashboard") },
    { href: "/tester/tasks", label: t("nav.tasks") },
    { href: "/tester/wallet", label: t("nav.wallet") },
  ];

  const navLinks: Record<UserRole, { href: string; label: string }[]> = {
    // Developers also see tester links — they can earn credits testing other apps
    DEVELOPER: [...devLinks, ...testerLinks],
    TESTER: testerLinks,
    ADMIN: [
      { href: "/admin", label: t("nav.dashboard") },
      { href: "/admin/campaigns", label: t("nav.adminCampaigns") },
      { href: "/admin/disputes", label: t("nav.disputes") },
    ],
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-8">
            <Link href="/" className="text-lg font-bold">
              ValidApp
            </Link>
            <nav className="hidden md:flex items-center gap-6">
              {navLinks[role].map(({ href, label }) => (
                <Link
                  key={href}
                  href={href}
                  className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                  {label}
                </Link>
              ))}
            </nav>
          </div>
          <div className="flex items-center gap-4">
            <LocaleSwitcher />
            <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded-full">
              {t(`roles.${role}`)}
            </span>
            <UserButton />
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">{children}</div>
    </div>
  );
}
