import { prisma } from "@/lib/prisma";
import { TaskStatus, TransactionStatus, TransactionType } from "@prisma/client";
import { TESTER_TOTAL_PAYOUT_USD, PLATFORM_FEE_USD } from "@/lib/constants";

export async function dispatchTesterPayouts(campaignId: string): Promise<void> {
  const campaign = await prisma.campaign.findUnique({
    where: { id: campaignId },
    include: {
      tasks: {
        where: { status: TaskStatus.COMPLETED },
        include: { tester: true },
      },
    },
  });
  if (!campaign) return;

  const completedTasks = campaign.tasks;
  if (completedTasks.length === 0) return;

  const payoutPerTester = TESTER_TOTAL_PAYOUT_USD / completedTasks.length;

  await prisma.$transaction([
    ...completedTasks.map((task) =>
      prisma.user.update({
        where: { id: task.testerId },
        data: { walletBalance: { increment: payoutPerTester } },
      })
    ),
    ...completedTasks.map((task) =>
      prisma.transaction.create({
        data: {
          userId: task.testerId,
          campaignId: campaign.id,
          type: TransactionType.TESTER_PAYOUT,
          status: TransactionStatus.COMPLETED,
          amount: payoutPerTester,
          description: `Payout for campaign: ${campaign.appName}`,
        },
      })
    ),
    prisma.transaction.create({
      data: {
        userId: campaign.ownerId,
        campaignId: campaign.id,
        type: TransactionType.PLATFORM_FEE,
        status: TransactionStatus.COMPLETED,
        amount: PLATFORM_FEE_USD,
        description: `Platform fee: ${campaign.appName}`,
      },
    }),
  ]);
}
