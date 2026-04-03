import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { prisma } from "@/lib/prisma";
import { UserRole, CampaignStatus } from "@prisma/client";
import { Users, Rocket, AlertTriangle, DollarSign } from "lucide-react";

export default async function AdminDashboardPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { userId } = await auth();
  if (!userId) redirect("/login");

  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "dashboard.admin" });

  const user = await prisma.user.findUnique({ where: { clerkId: userId } });
  if (!user || user.role !== UserRole.ADMIN) redirect("/dev");

  const [totalUsers, totalCampaigns, underReview, activeCampaigns] = await Promise.all([
    prisma.user.count(),
    prisma.campaign.count(),
    prisma.campaign.count({ where: { status: CampaignStatus.UNDER_REVIEW } }),
    prisma.campaign.count({
      where: { status: { in: [CampaignStatus.ACTIVE, CampaignStatus.IN_PROGRESS] } },
    }),
  ]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">{t("title")}</h1>
        <p className="text-muted-foreground mt-1">{t("subtitle")}</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: t("stats.users"), value: totalUsers, icon: <Users className="w-5 h-5 text-blue-400" /> },
          { label: t("stats.campaigns"), value: totalCampaigns, icon: <Rocket className="w-5 h-5 text-violet-400" /> },
          { label: t("stats.active"), value: activeCampaigns, icon: <DollarSign className="w-5 h-5 text-green-400" /> },
          { label: t("stats.disputes"), value: underReview, icon: <AlertTriangle className="w-5 h-5 text-red-400" /> },
        ].map(({ label, value, icon }) => (
          <div key={label} className="border border-border rounded-xl p-4">
            <div className="flex items-center gap-2 text-muted-foreground mb-2">
              {icon}
              <span className="text-xs">{label}</span>
            </div>
            <p className="text-3xl font-bold">{value}</p>
          </div>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <Link href="/admin/campaigns" className="border border-border rounded-xl p-6 hover:bg-muted/30 transition-colors">
          <Rocket className="w-8 h-8 text-primary mb-3" />
          <h3 className="font-semibold">{t("links.campaigns")}</h3>
          <p className="text-sm text-muted-foreground mt-1">{t("links.campaignsDesc")}</p>
        </Link>
        <Link href="/admin/disputes" className="border border-border rounded-xl p-6 hover:bg-muted/30 transition-colors">
          <AlertTriangle className="w-8 h-8 text-destructive mb-3" />
          <h3 className="font-semibold">{t("links.disputes")}</h3>
          <p className="text-sm text-muted-foreground mt-1">
            {t("links.disputesDesc", { count: underReview })}
          </p>
        </Link>
      </div>
    </div>
  );
}
