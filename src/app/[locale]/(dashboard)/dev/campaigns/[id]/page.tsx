import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { prisma } from "@/lib/prisma";
import { CampaignStatus, TaskStatus } from "@prisma/client";
import { campaignStatusColor, taskStatusColor } from "@/lib/badge-styles";
import { Copy, ExternalLink, CheckCircle2 } from "lucide-react";
import Link from "next/link";
import CampaignActions from "@/components/campaign/CampaignActions";

export default async function CampaignDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string; locale: string }>;
  searchParams: Promise<{ payment?: string }>;
}) {
  const { userId } = await auth();
  if (!userId) redirect("/login");

  const { id, locale } = await params;
  const { payment } = await searchParams;

  const t = await getTranslations({ locale, namespace: "dashboard.campaignDetail" });
  const tStatus = await getTranslations({ locale, namespace: "campaignStatus" });
  const tTaskStatus = await getTranslations({ locale, namespace: "taskStatus" });

  const user = await prisma.user.findUnique({ where: { clerkId: userId } });
  if (!user) redirect("/login");

  const campaign = await prisma.campaign.findUnique({
    where: { id, ownerId: user.id },
    include: {
      tasks: {
        orderBy: { acceptedAt: "asc" },
        include: { tester: { select: { name: true, email: true } } },
      },
    },
  });

  if (!campaign) redirect("/dev/campaigns");

  const completedCount = campaign.tasks.filter((t) => t.status === TaskStatus.COMPLETED).length;
  const activeCount = campaign.tasks.filter(
    (t) => t.status === TaskStatus.IN_PROGRESS || t.status === TaskStatus.ACCEPTED || t.status === TaskStatus.PROOF_SUBMITTED
  ).length;

  const canAct =
    campaign.status === CampaignStatus.ACTIVE ||
    campaign.status === CampaignStatus.IN_PROGRESS;

  return (
    <div className="space-y-8 max-w-4xl">
      {payment === "success" && (
        <div className="flex items-center gap-3 p-4 rounded-xl bg-green-500/10 border border-green-500/20 text-green-400">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <p className="text-sm font-medium">{t("paymentSuccess")}</p>
        </div>
      )}

      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold">{campaign.appName}</h1>
          <div className="flex items-center gap-3 mt-2 flex-wrap">
            <span className={`text-xs px-2 py-1 rounded-full font-medium ${campaignStatusColor[campaign.status]}`}>
              {tStatus(campaign.status)}
            </span>
            <Link
              href={campaign.appUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 text-xs text-primary hover:underline"
            >
              <ExternalLink className="w-3 h-3" />
              {t("viewApp")}
            </Link>
            {campaign.googleGroupUrl && (
              <Link
                href={campaign.googleGroupUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 text-xs text-primary hover:underline"
              >
                <ExternalLink className="w-3 h-3" />
                {t("viewGroup")}
              </Link>
            )}
          </div>
        </div>

        {canAct && (
          <CampaignActions
            campaignId={campaign.id}
            labels={{
              complete: t("actions.complete"),
              completing: t("actions.completing"),
              dispute: t("actions.dispute"),
              disputing: t("actions.disputing"),
              confirmComplete: t("actions.confirmComplete"),
              confirmDispute: t("actions.confirmDispute"),
              errorGeneric: t("actions.errorGeneric"),
            }}
          />
        )}
      </div>

      <div className="grid grid-cols-3 gap-4">
        {[
          { label: t("stats.testers"), value: `${campaign.tasks.length}/${campaign.totalSlots}` },
          { label: t("stats.active"), value: activeCount },
          { label: t("stats.completed"), value: completedCount },
        ].map(({ label, value }) => (
          <div key={label} className="border border-border rounded-xl p-4 text-center">
            <p className="text-2xl font-bold">{value}</p>
            <p className="text-xs text-muted-foreground mt-1">{label}</p>
          </div>
        ))}
      </div>

      {campaign.instructions && (
        <div className="border border-border rounded-xl p-6">
          <h2 className="text-sm font-semibold mb-2 text-muted-foreground">{t("instructions")}</h2>
          <p className="text-sm whitespace-pre-wrap">{campaign.instructions}</p>
        </div>
      )}

      <div>
        <h2 className="text-lg font-semibold mb-4">{t("testers")}</h2>

        {campaign.tasks.length === 0 ? (
          <div className="border border-dashed border-border rounded-xl p-8 text-center text-sm text-muted-foreground">
            {t("noTesters")}
          </div>
        ) : (
          <div className="border border-border rounded-xl overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-muted/50">
                <tr>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">{t("table.email")}</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">{t("table.name")}</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">{t("table.status")}</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">{t("table.acceptedAt")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {campaign.tasks.map((task) => (
                  <tr key={task.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs">{task.testerEmail}</span>
                        <button
                          onClick={() => navigator.clipboard.writeText(task.testerEmail)}
                          className="text-muted-foreground hover:text-foreground transition-colors"
                          title={t("copyEmail")}
                        >
                          <Copy className="w-3 h-3" />
                        </button>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {task.tester.name ?? "—"}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-1 rounded-full font-medium ${taskStatusColor[task.status]}`}>
                        {tTaskStatus(task.status)}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {task.acceptedAt.toLocaleDateString(locale)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="text-sm text-muted-foreground">
        {t("createdAt", { date: campaign.createdAt.toLocaleDateString(locale) })}
      </div>
    </div>
  );
}
