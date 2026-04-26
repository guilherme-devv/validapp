import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";
import { CampaignStatus, UserRole } from "@prisma/client";

const { mockAuth, mockPrisma, mockStripe, mockStripeSession } = vi.hoisted(() => {
  const mockStripeSession = { url: "https://checkout.stripe.com/pay/cs_test_123" };
  const mockStripe = {
    checkout: { sessions: { create: vi.fn().mockResolvedValue(mockStripeSession) } },
  };
  const mockAuth = vi.fn();
  const mockPrisma = {
    user: { findUnique: vi.fn() },
    campaign: { create: vi.fn(), findMany: vi.fn() },
  };
  return { mockAuth, mockPrisma, mockStripe, mockStripeSession };
});

vi.mock("@clerk/nextjs/server", () => ({ auth: mockAuth }));
vi.mock("@/lib/prisma", () => ({ prisma: mockPrisma }));
vi.mock("@/lib/stripe", () => ({ stripe: mockStripe }));

import { POST, GET } from "@/app/api/campaigns/route";

const makeRequest = (body?: object, url = "http://localhost/api/campaigns") =>
  new NextRequest(url, {
    method: body ? "POST" : "GET",
    headers: { "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });

const devUser = { id: "user_1", clerkId: "clerk_1", role: UserRole.DEVELOPER };

describe("POST /api/campaigns", () => {
  beforeEach(() => vi.clearAllMocks());

  it("returns 401 when not authenticated", async () => {
    mockAuth.mockResolvedValue({ userId: null });
    const res = await POST(makeRequest({ appName: "MyApp", appUrl: "https://play.google.com/store/apps/details?id=com.test" }));
    expect(res.status).toBe(401);
  });

  it("returns 403 when user is not a DEVELOPER", async () => {
    mockAuth.mockResolvedValue({ userId: "clerk_1" });
    mockPrisma.user.findUnique.mockResolvedValue({ ...devUser, role: UserRole.TESTER });
    const res = await POST(makeRequest({ appName: "MyApp", appUrl: "https://play.google.com/store/apps/details?id=com.test" }));
    expect(res.status).toBe(403);
  });

  it("returns 422 on invalid body", async () => {
    mockAuth.mockResolvedValue({ userId: "clerk_1" });
    mockPrisma.user.findUnique.mockResolvedValue(devUser);
    const res = await POST(makeRequest({ appName: "A", appUrl: "not-a-url" }));
    expect(res.status).toBe(422);
  });

  it("creates campaign and returns Stripe checkout URL", async () => {
    mockAuth.mockResolvedValue({ userId: "clerk_1" });
    mockPrisma.user.findUnique.mockResolvedValue(devUser);
    mockPrisma.campaign.create.mockResolvedValue({ id: "camp_1", appName: "MyApp" });
    mockStripe.checkout.sessions.create.mockResolvedValue(mockStripeSession);

    const res = await POST(makeRequest({
      appName: "MyApp",
      appUrl: "https://play.google.com/store/apps/details?id=com.test",
    }));

    expect(res.status).toBe(201);
    const json = await res.json();
    expect(json.checkoutUrl).toBe(mockStripeSession.url);
    expect(mockPrisma.campaign.create).toHaveBeenCalledOnce();
    expect(mockStripe.checkout.sessions.create).toHaveBeenCalledOnce();
  });
});

describe("GET /api/campaigns", () => {
  beforeEach(() => vi.clearAllMocks());

  it("returns 401 when not authenticated", async () => {
    mockAuth.mockResolvedValue({ userId: null });
    const res = await GET(makeRequest(undefined));
    expect(res.status).toBe(401);
  });

  it("returns campaigns for authenticated developer", async () => {
    mockAuth.mockResolvedValue({ userId: "clerk_1" });
    mockPrisma.user.findUnique.mockResolvedValue(devUser);
    const fakeCampaigns = [{ id: "camp_1", appName: "MyApp", status: CampaignStatus.ACTIVE, _count: { tasks: 5 } }];
    mockPrisma.campaign.findMany.mockResolvedValue(fakeCampaigns);

    const res = await GET(makeRequest(undefined));
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.campaigns).toHaveLength(1);
  });
});
