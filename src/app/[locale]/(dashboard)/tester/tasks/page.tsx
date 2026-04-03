import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { prisma } from "@/lib/prisma";
import { CampaignStatus } from "@prisma/client";

export default async function TesterTasksPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { userId } = await auth();
  if (!userId) redirect("/login");

  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "dashboard.tasks" });

  const user = await prisma.user.findUnique({ where: { clerkId: userId } });
  if (!user) redirect("/login");

  const alreadyIn = await prisma.testTask.findMany({
    where: { testerId: user.id },
    select: { campaignId: true },
  });
  const excludedIds = alreadyIn.map((t) => t.campaignId);

  const campaigns = await prisma.campaign.findMany({
    where: { status: CampaignStatus.ACTIVE, id: { notIn: excludedIds } },
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { tasks: true } } },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">{t("title")}</h1>
        <p className="text-muted-foreground mt-1">{t("subtitle")}</p>
      </div>

      {campaigns.length === 0 ? (
        <div className="border border-dashed border-border rounded-xl p-12 text-center">
          <p className="font-semibold mb-2">{t("empty.title")}</p>
          <p className="text-sm text-muted-foreground">{t("empty.subtitle")}</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {campaigns.map((c) => {
            const spotsLeft = c.totalSlots - c._count.tasks;
            return (
              <div
                key={c.id}
                className="border border-border rounded-xl p-6 flex items-center justify-between hover:bg-muted/30 transition-colors"
              >
                <div className="space-y-1">
                  <p className="font-semibold text-lg">{c.appName}</p>
                  <p className="text-sm text-muted-foreground">
                    {t("spotsLeft", { count: spotsLeft })} · {t("payout", { amount: Number(c.payoutPerTester).toFixed(2) })}
                  </p>
                  {c.instructions && (
                    <p className="text-sm text-muted-foreground line-clamp-1">{c.instructions}</p>
                  )}
                </div>
                <Link
                  href={`/tester/tasks/${c.id}`}
                  className="bg-primary text-primary-foreground px-4 py-2 rounded-lg text-sm font-semibold hover:bg-primary/90 transition-colors shrink-0 ml-4"
                >
                  {t("view")}
                </Link>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
