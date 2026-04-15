import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { prisma } from "@/lib/prisma";
import { TaskStatus, CampaignStatus } from "@prisma/client";
import { taskStatusColor } from "@/lib/badge-styles";
import { ExternalLink, Clock, CheckCircle2, Info } from "lucide-react";
import Link from "next/link";
import TaskActions from "@/components/tester/TaskActions";
import AcceptTaskForm from "@/components/tester/AcceptTaskForm";
import { RETENTION_DAYS, PROOF_INTERVAL_DAYS } from "@/lib/constants";

export default async function TaskDetailPage({
  params,
}: {
  params: Promise<{ id: string; locale: string }>;
}) {
  const { userId } = await auth();
  if (!userId) redirect("/login");

  const { id, locale } = await params;
  const t = await getTranslations({ locale, namespace: "dashboard.taskDetail" });
  const tTaskStatus = await getTranslations({ locale, namespace: "taskStatus" });

  const user = await prisma.user.findUnique({ where: { clerkId: userId } });
  if (!user) redirect("/login");

  // id can be a campaignId (when coming from marketplace) or a taskId
  // Try task first, then campaign
  let task = await prisma.testTask.findFirst({
    where: { id, testerId: user.id },
    include: {
      campaign: true,
      proofs: { orderBy: { createdAt: "desc" } },
    },
  });

  // If not found as task, treat id as campaignId (marketplace entry point)
  const campaign = task
    ? task.campaign
    : await prisma.campaign.findUnique({ where: { id } });

  if (!campaign) redirect("/tester/tasks");

  // Check if user already has a task for this campaign (when id is campaignId)
  if (!task) {
    task = await prisma.testTask.findFirst({
      where: { campaignId: id, testerId: user.id },
      include: {
        campaign: true,
        proofs: { orderBy: { createdAt: "desc" } },
      },
    });
  }

  const isNotEnrolled = !task;
  const canStart = task?.status === TaskStatus.ACCEPTED;
  const canSubmitProof =
    task?.status === TaskStatus.IN_PROGRESS ||
    task?.status === TaskStatus.PROOF_SUBMITTED;

  // Calculate progress
  const daysElapsed = task?.startedAt
    ? Math.floor((Date.now() - task.startedAt.getTime()) / (1000 * 60 * 60 * 24))
    : 0;
  const daysRemaining = Math.max(0, RETENTION_DAYS - daysElapsed);
  const progressPercent = Math.min(100, (daysElapsed / RETENTION_DAYS) * 100);

  const lastProof = task?.proofs?.[0] ?? null;
  const daysSinceLastProof = lastProof
    ? Math.floor((Date.now() - lastProof.createdAt.getTime()) / (1000 * 60 * 60 * 24))
    : null;
  const proofOverdue = daysSinceLastProof !== null && daysSinceLastProof >= PROOF_INTERVAL_DAYS;

  return (
    <div className="space-y-8 max-w-2xl">
      <div>
        <Link href="/tester/tasks" className="text-sm text-muted-foreground hover:text-foreground transition-colors mb-4 inline-block">
          ← {t("back")}
        </Link>
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-2xl font-bold">{campaign.appName}</h1>
            {task && (
              <span className={`inline-block mt-2 text-xs px-2 py-1 rounded-full font-medium ${taskStatusColor[task.status]}`}>
                {tTaskStatus(task.status)}
              </span>
            )}
          </div>
          <Link
            href={campaign.appUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 text-sm text-primary hover:underline shrink-0"
          >
            <ExternalLink className="w-4 h-4" />
            {t("viewApp")}
          </Link>
        </div>
      </div>

      {campaign.instructions && (
        <div className="border border-border rounded-xl p-6 space-y-2">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <Info className="w-4 h-4 text-primary" />
            {t("instructions")}
          </div>
          <p className="text-sm text-muted-foreground whitespace-pre-wrap">{campaign.instructions}</p>
        </div>
      )}

      {/* Not enrolled yet */}
      {isNotEnrolled && campaign.status === CampaignStatus.ACTIVE && (
        <div className="border border-border rounded-xl p-6 space-y-4">
          <h2 className="text-lg font-semibold">{t("accept.title")}</h2>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-muted-foreground">{t("accept.duration")}</p>
              <p className="font-semibold">{RETENTION_DAYS} {t("accept.days")}</p>
            </div>
            <div>
              <p className="text-muted-foreground">{t("accept.payout")}</p>
              <p className="font-semibold">${Number(campaign.payoutPerTester).toFixed(2)}</p>
            </div>
          </div>
          <AcceptTaskForm
            campaignId={campaign.id}
            defaultEmail={user.email}
            labels={{
              title: t("accept.title"),
              emailLabel: t("accept.emailLabel"),
              emailHint: t("accept.emailHint"),
              submit: t("accept.submit"),
              submitting: t("accept.submitting"),
              errorGeneric: t("accept.errorGeneric"),
            }}
          />
        </div>
      )}

      {/* Progress tracker (only when task exists and started) */}
      {task && task.startedAt && (
        <div className="border border-border rounded-xl p-6 space-y-4">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <Clock className="w-4 h-4 text-primary" />
            {t("progress.title")}
          </div>
          <div>
            <div className="flex justify-between text-sm mb-2">
              <span className="text-muted-foreground">{t("progress.elapsed", { days: daysElapsed })}</span>
              <span className="font-medium">{t("progress.remaining", { days: daysRemaining })}</span>
            </div>
            <div className="w-full bg-muted rounded-full h-2">
              <div
                className="bg-primary rounded-full h-2 transition-all"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          {lastProof && (
            <p className={`text-sm ${proofOverdue ? "text-orange-400" : "text-muted-foreground"}`}>
              {proofOverdue
                ? t("progress.proofOverdue", { days: daysSinceLastProof ?? 0 })
                : t("progress.lastProof", { days: daysSinceLastProof ?? 0 })}
            </p>
          )}

          {!lastProof && (
            <p className="text-sm text-muted-foreground">{t("progress.noProofYet")}</p>
          )}
        </div>
      )}

      {/* Proofs history */}
      {task && task.proofs.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-sm font-semibold text-muted-foreground">{t("proofs.title")}</h2>
          <div className="space-y-2">
            {task.proofs.map((proof) => (
              <div key={proof.id} className="border border-border rounded-lg p-4 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">
                    {proof.createdAt.toLocaleDateString(locale)}
                  </span>
                  {proof.isApproved && (
                    <span className="flex items-center gap-1 text-xs text-green-400">
                      <CheckCircle2 className="w-3 h-3" />
                      {t("proofs.approved")}
                    </span>
                  )}
                </div>
                {proof.verificationCode && (
                  <p className="text-sm font-mono">
                    {t("proofs.code")}: <span className="text-primary">{proof.verificationCode}</span>
                  </p>
                )}
                {proof.notes && (
                  <p className="text-sm text-muted-foreground">{proof.notes}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Actions */}
      {task && (task.status === TaskStatus.ACCEPTED || canSubmitProof) && (
        <TaskActions
          taskId={task.id}
          canStart={canStart}
          canSubmitProof={canSubmitProof}
          labels={{
            start: t("actions.start"),
            starting: t("actions.starting"),
            submitProof: t("actions.submitProof"),
            submitting: t("actions.submitting"),
            verificationCode: t("actions.verificationCode"),
            verificationCodePlaceholder: t("actions.verificationCodePlaceholder"),
            notes: t("actions.notes"),
            notesPlaceholder: t("actions.notesPlaceholder"),
            errorGeneric: t("actions.errorGeneric"),
            proofSuccess: t("actions.proofSuccess"),
          }}
        />
      )}

      {task?.status === TaskStatus.COMPLETED && (
        <div className="flex items-center gap-3 p-4 rounded-xl bg-green-500/10 border border-green-500/20 text-green-400">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <p className="text-sm font-medium">{t("completed")}</p>
        </div>
      )}
    </div>
  );
}
