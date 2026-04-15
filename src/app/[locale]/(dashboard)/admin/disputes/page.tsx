import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { prisma } from "@/lib/prisma";
import { UserRole, CampaignStatus } from "@prisma/client";
import DisputeActions from "@/components/admin/DisputeActions";

export default async function AdminDisputesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { userId } = await auth();
  if (!userId) redirect("/login");

  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "dashboard.disputes" });

  const user = await prisma.user.findUnique({ where: { clerkId: userId } });
  if (!user || user.role !== UserRole.ADMIN) redirect("/dev");

  const disputes = await prisma.campaign.findMany({
    where: { status: CampaignStatus.UNDER_REVIEW },
    orderBy: { updatedAt: "desc" },
    include: {
      owner: { select: { name: true, email: true } },
      _count: { select: { tasks: true } },
    },
  });

  const actionLabels = {
    approveTesters: t("actions.approveTesters"),
    approving: t("actions.approving"),
    refundDev: t("actions.refundDev"),
    refunding: t("actions.refunding"),
    confirmApprove: t("actions.confirmApprove"),
    confirmRefund: t("actions.confirmRefund"),
    errorGeneric: t("actions.errorGeneric"),
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">{t("title")}</h1>
        <p className="text-muted-foreground mt-1">{t("total", { count: disputes.length })}</p>
      </div>

      {disputes.length === 0 ? (
        <div className="border border-dashed border-border rounded-xl p-12 text-center">
          <p className="font-semibold mb-2">{t("empty.title")}</p>
          <p className="text-sm text-muted-foreground">{t("empty.subtitle")}</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {disputes.map((c) => (
            <div key={c.id} className="border border-orange-400/20 bg-orange-400/5 rounded-xl p-6 space-y-4">
              <div className="flex items-start justify-between gap-4 flex-wrap">
                <div>
                  <p className="font-semibold">{c.appName}</p>
                  <p className="text-sm text-muted-foreground">
                    {t("dev", { name: c.owner.name ?? c.owner.email })}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {t("testers", { count: c._count.tasks })} · {t("updatedAt", { date: c.updatedAt.toLocaleDateString(locale) })}
                  </p>
                </div>
                <span className="text-xs px-2 py-1 rounded-full font-medium text-orange-400 bg-orange-400/10 shrink-0">
                  {t("status")}
                </span>
              </div>
              <DisputeActions campaignId={c.id} labels={actionLabels} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
