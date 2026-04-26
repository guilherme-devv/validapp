import { describe, it, expect } from "vitest";
import {
  CAMPAIGN_PRICE_USD,
  PLATFORM_FEE_USD,
  TESTER_TOTAL_PAYOUT_USD,
  PAYOUT_PER_TESTER_USD,
  PLATFORM_FEE_PERCENT,
  TESTER_PAYOUT_PERCENT,
  MIN_TESTERS,
} from "@/lib/constants";

describe("business constants", () => {
  it("platform fee + tester payout = 100%", () => {
    expect(PLATFORM_FEE_PERCENT + TESTER_PAYOUT_PERCENT).toBe(1);
  });

  it("platform fee + tester total payout = campaign price", () => {
    expect(PLATFORM_FEE_USD + TESTER_TOTAL_PAYOUT_USD).toBe(CAMPAIGN_PRICE_USD);
  });

  it("payout per tester is correct for minimum testers", () => {
    expect(PAYOUT_PER_TESTER_USD).toBeCloseTo(TESTER_TOTAL_PAYOUT_USD / MIN_TESTERS);
  });

  it("campaign price is $30", () => {
    expect(CAMPAIGN_PRICE_USD).toBe(30);
  });

  it("platform keeps 30%", () => {
    expect(PLATFORM_FEE_USD).toBe(9);
  });

  it("testers share 70%", () => {
    expect(TESTER_TOTAL_PAYOUT_USD).toBe(21);
  });
});
