import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { prisma } from "@/lib/prisma";
import { CheckCircle, Clock, Wallet, Star } from "lucide-react";
import { TaskStatus } from "@prisma/client";
import { taskStatusColor } from "@/lib/badge-styles";

export default async function TesterDashboardPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { userId } = await auth();
  if (!userId) redirect("/login");

  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "dashboard.tester" });
  const tStatus = await getTranslations({ locale, namespace: "taskStatus" });

  const user = await prisma.user.findUnique({
    where: { clerkId: userId },
    include: {
      tasks: {
        orderBy: { createdAt: "desc" },
        take: 5,
        include: { campaign: { select: { appName: true } } },
      },
    },
  });

  if (!user) redirect("/tester");

  const tasks = user.tasks;
  const active = tasks.filter(
    (t) =>
      t.status === TaskStatus.ACCEPTED ||
      t.status === TaskStatus.IN_PROGRESS ||
      t.status === TaskStatus.PROOF_SUBMITTED
  ).length;
  const completed = tasks.filter((t) => t.status === TaskStatus.COMPLETED).length;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">{t("greeting", { name: user.name ?? "👋" })}</h1>
        <p className="text-muted-foreground mt-1">{t("subtitle")}</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: t("stats.active"), value: active, icon: <Clock className="w-5 h-5 text-violet-400" /> },
          { label: t("stats.completed"), value: completed, icon: <CheckCircle className="w-5 h-5 text-green-400" /> },
          { label: t("stats.balance"), value: `$${Number(user.walletBalance).toFixed(2)}`, icon: <Wallet className="w-5 h-5 text-blue-400" /> },
          { label: t("stats.reputation"), value: `${user.reputation.toFixed(1)}/5`, icon: <Star className="w-5 h-5 text-yellow-400" /> },
        ].map(({ label, value, icon }) => (
          <div key={label} className="border border-border rounded-xl p-4">
            <div className="flex items-center gap-2 text-muted-foreground mb-2">
              {icon}
              <span className="text-xs">{label}</span>
            </div>
            <p className="text-2xl font-bold">{value}</p>
          </div>
        ))}
      </div>

      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">{t("recentTasks")}</h2>
          <Link href="/tester/tasks" className="text-sm text-primary hover:underline">
            {t("viewAll")}
          </Link>
        </div>

        {tasks.length === 0 ? (
          <div className="border border-dashed border-border rounded-xl p-12 text-center">
            <p className="font-semibold mb-2">{t("empty.title")}</p>
            <p className="text-sm text-muted-foreground mb-6">{t("empty.subtitle")}</p>
            <Link
              href="/tester/tasks"
              className="bg-primary text-primary-foreground px-6 py-2 rounded-lg text-sm font-semibold hover:bg-primary/90 transition-colors"
            >
              {t("empty.cta")}
            </Link>
          </div>
        ) : (
          <div className="grid gap-3">
            {tasks.map((task) => (
              <div
                key={task.id}
                className="border border-border rounded-xl p-4 flex items-center justify-between"
              >
                <div>
                  <p className="font-medium">{task.campaign.appName}</p>
                  <p className="text-sm text-muted-foreground">
                    {t("acceptedAt", { date: task.acceptedAt.toLocaleDateString(locale) })}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`text-xs px-2 py-1 rounded-full font-medium ${taskStatusColor[task.status]}`}>
                    {tStatus(task.status)}
                  </span>
                  <Link href={`/tester/tasks/${task.id}`} className="text-sm text-primary hover:underline">
                    {t("view")}
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
