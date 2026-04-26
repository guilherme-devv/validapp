import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";
import { CampaignStatus, TaskStatus, UserRole } from "@prisma/client";

const { mockAuth, mockPrisma } = vi.hoisted(() => {
  const mockAuth = vi.fn();
  const mockPrisma = {
    user: { findUnique: vi.fn() },
    campaign: { findUnique: vi.fn() },
    testTask: {
      findUnique: vi.fn(),
      count: vi.fn(),
      create: vi.fn(),
      findMany: vi.fn(),
    },
  };
  return { mockAuth, mockPrisma };
});

vi.mock("@clerk/nextjs/server", () => ({ auth: mockAuth }));
vi.mock("@/lib/prisma", () => ({ prisma: mockPrisma }));

import { POST, GET } from "@/app/api/tasks/route";

const testerUser = { id: "user_2", clerkId: "clerk_2", role: UserRole.TESTER };
const activeCampaign = {
  id: "camp_1",
  appName: "MyApp",
  status: CampaignStatus.ACTIVE,
  totalSlots: 25,
  ownerId: "user_1",
};

const makeRequest = (body?: object, url = "http://localhost/api/tasks") =>
  new NextRequest(url, {
    method: body ? "POST" : "GET",
    headers: { "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });

describe("POST /api/tasks", () => {
  beforeEach(() => vi.clearAllMocks());

  it("returns 401 when not authenticated", async () => {
    mockAuth.mockResolvedValue({ userId: null });
    const res = await POST(makeRequest({ campaignId: "clh1234567890abcdefghijklm", testerEmail: "test@gmail.com" }));
    expect(res.status).toBe(401);
  });

  it("returns 422 on invalid email", async () => {
    mockAuth.mockResolvedValue({ userId: "clerk_2" });
    mockPrisma.user.findUnique.mockResolvedValue(testerUser);
    const res = await POST(makeRequest({ campaignId: "clh1234567890abcdefghijklm", testerEmail: "not-an-email" }));
    expect(res.status).toBe(422);
  });

  it("returns 404 when campaign is not active", async () => {
    mockAuth.mockResolvedValue({ userId: "clerk_2" });
    mockPrisma.user.findUnique.mockResolvedValue(testerUser);
    mockPrisma.campaign.findUnique.mockResolvedValue({ ...activeCampaign, status: CampaignStatus.PENDING_PAYMENT });
    const res = await POST(makeRequest({ campaignId: "clh1234567890abcdefghijklm", testerEmail: "test@gmail.com" }));
    expect(res.status).toBe(404);
  });

  it("returns 409 when already enrolled", async () => {
    mockAuth.mockResolvedValue({ userId: "clerk_2" });
    mockPrisma.user.findUnique.mockResolvedValue(testerUser);
    mockPrisma.campaign.findUnique.mockResolvedValue(activeCampaign);
    mockPrisma.testTask.findUnique.mockResolvedValue({ id: "task_1" });
    const res = await POST(makeRequest({ campaignId: "clh1234567890abcdefghijklm", testerEmail: "test@gmail.com" }));
    expect(res.status).toBe(409);
    const json = await res.json();
    expect(json.error).toMatch(/already enrolled/i);
  });

  it("returns 409 when campaign is full", async () => {
    mockAuth.mockResolvedValue({ userId: "clerk_2" });
    mockPrisma.user.findUnique.mockResolvedValue(testerUser);
    mockPrisma.campaign.findUnique.mockResolvedValue(activeCampaign);
    mockPrisma.testTask.findUnique.mockResolvedValue(null);
    mockPrisma.testTask.count.mockResolvedValue(25);
    const res = await POST(makeRequest({ campaignId: "clh1234567890abcdefghijklm", testerEmail: "test@gmail.com" }));
    expect(res.status).toBe(409);
    const json = await res.json();
    expect(json.error).toMatch(/full/i);
  });

  it("creates task successfully", async () => {
    mockAuth.mockResolvedValue({ userId: "clerk_2" });
    mockPrisma.user.findUnique.mockResolvedValue(testerUser);
    mockPrisma.campaign.findUnique.mockResolvedValue(activeCampaign);
    mockPrisma.testTask.findUnique.mockResolvedValue(null);
    mockPrisma.testTask.count.mockResolvedValue(10);
    mockPrisma.testTask.create.mockResolvedValue({ id: "task_1", status: TaskStatus.ACCEPTED });

    const res = await POST(makeRequest({ campaignId: "clh1234567890abcdefghijklm", testerEmail: "test@gmail.com" }));
    expect(res.status).toBe(201);
    const json = await res.json();
    expect(json.task.status).toBe(TaskStatus.ACCEPTED);
  });
});

describe("GET /api/tasks", () => {
  beforeEach(() => vi.clearAllMocks());

  it("returns 401 when not authenticated", async () => {
    mockAuth.mockResolvedValue({ userId: null });
    const res = await GET(makeRequest(undefined));
    expect(res.status).toBe(401);
  });

  it("returns tester's tasks", async () => {
    mockAuth.mockResolvedValue({ userId: "clerk_2" });
    mockPrisma.user.findUnique.mockResolvedValue(testerUser);
    mockPrisma.testTask.findMany.mockResolvedValue([
      { id: "task_1", status: TaskStatus.IN_PROGRESS, campaign: { appName: "MyApp" }, proofs: [] },
    ]);
    const res = await GET(makeRequest(undefined));
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.tasks).toHaveLength(1);
  });
});
