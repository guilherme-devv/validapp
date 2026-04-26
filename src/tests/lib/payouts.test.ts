import { describe, it, expect, vi, beforeEach } from "vitest";
import { TaskStatus, TransactionStatus, TransactionType } from "@prisma/client";
import { TESTER_TOTAL_PAYOUT_USD, PLATFORM_FEE_USD } from "@/lib/constants";

const { mockPrisma } = vi.hoisted(() => {
  const mockPrisma = {
    campaign: { findUnique: vi.fn() },
    user: { update: vi.fn() },
    transaction: { create: vi.fn() },
    $transaction: vi.fn(),
  };
  return { mockPrisma };
});

vi.mock("@/lib/prisma", () => ({ prisma: mockPrisma }));

import { dispatchTesterPayouts } from "@/lib/payouts";

const makeCampaign = (completedCount: number) => ({
  id: "camp_1",
  appName: "MyApp",
  ownerId: "owner_1",
  tasks: Array.from({ length: completedCount }, (_, i) => ({
    id: `task_${i}`,
    testerId: `tester_${i}`,
    status: TaskStatus.COMPLETED,
    tester: { id: `tester_${i}` },
  })),
});

describe("dispatchTesterPayouts", () => {
  beforeEach(() => vi.clearAllMocks());

  it("does nothing when campaign not found", async () => {
    mockPrisma.campaign.findUnique.mockResolvedValue(null);
    await dispatchTesterPayouts("nonexistent");
    expect(mockPrisma.$transaction).not.toHaveBeenCalled();
  });

  it("does nothing when no completed tasks", async () => {
    mockPrisma.campaign.findUnique.mockResolvedValue(makeCampaign(0));
    await dispatchTesterPayouts("camp_1");
    expect(mockPrisma.$transaction).not.toHaveBeenCalled();
  });

  it("dispatches correct number of operations for 2 testers", async () => {
    mockPrisma.campaign.findUnique.mockResolvedValue(makeCampaign(2));
    mockPrisma.$transaction.mockResolvedValue([]);
    mockPrisma.user.update.mockReturnValue({});
    mockPrisma.transaction.create.mockReturnValue({});

    await dispatchTesterPayouts("camp_1");

    expect(mockPrisma.$transaction).toHaveBeenCalledOnce();
    const ops = mockPrisma.$transaction.mock.calls[0][0];
    // 2 user updates + 2 payout transactions + 1 platform fee
    expect(ops).toHaveLength(5);
  });

  it("splits payout evenly among completed testers", async () => {
    mockPrisma.campaign.findUnique.mockResolvedValue(makeCampaign(3));
    mockPrisma.$transaction.mockResolvedValue([]);
    mockPrisma.user.update.mockReturnValue({});
    mockPrisma.transaction.create.mockReturnValue({});

    await dispatchTesterPayouts("camp_1");

    const expectedPayout = TESTER_TOTAL_PAYOUT_USD / 3;
    expect(mockPrisma.user.update).toHaveBeenCalledTimes(3);
    expect(mockPrisma.user.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: { walletBalance: { increment: expectedPayout } },
      })
    );
  });

  it("creates platform fee transaction", async () => {
    mockPrisma.campaign.findUnique.mockResolvedValue(makeCampaign(1));
    mockPrisma.$transaction.mockResolvedValue([]);
    mockPrisma.user.update.mockReturnValue({});
    mockPrisma.transaction.create.mockReturnValue({});

    await dispatchTesterPayouts("camp_1");

    expect(mockPrisma.transaction.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          type: TransactionType.PLATFORM_FEE,
          amount: PLATFORM_FEE_USD,
          status: TransactionStatus.COMPLETED,
        }),
      })
    );
  });
});
