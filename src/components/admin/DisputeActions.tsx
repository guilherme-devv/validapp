"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle, RefreshCcw } from "lucide-react";

type Props = {
  campaignId: string;
  labels: {
    approveTesters: string;
    approving: string;
    refundDev: string;
    refunding: string;
    confirmApprove: string;
    confirmRefund: string;
    errorGeneric: string;
  };
};

export default function DisputeActions({ campaignId, labels }: Props) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState<"approve_testers" | "refund_dev" | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleResolution(resolution: "approve_testers" | "refund_dev") {
    const confirmMessage =
      resolution === "approve_testers" ? labels.confirmApprove : labels.confirmRefund;
    if (!confirm(confirmMessage)) return;

    setIsLoading(resolution);
    setError(null);

    try {
      const response = await fetch("/api/admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ campaignId, resolution }),
      });

      if (!response.ok) {
        const data = await response.json();
        setError(data?.error ?? labels.errorGeneric);
        return;
      }

      router.refresh();
    } catch {
      setError(labels.errorGeneric);
    } finally {
      setIsLoading(null);
    }
  }

  return (
    <div className="space-y-2">
      {error && (
        <p className="text-xs text-destructive">{error}</p>
      )}
      <div className="flex gap-2 flex-wrap">
        <button
          onClick={() => handleResolution("approve_testers")}
          disabled={isLoading !== null}
          className="flex items-center gap-1.5 bg-green-500 text-white px-3 py-1.5 rounded-lg text-xs font-semibold hover:bg-green-600 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
        >
          <CheckCircle className="w-3.5 h-3.5" />
          {isLoading === "approve_testers" ? labels.approving : labels.approveTesters}
        </button>
        <button
          onClick={() => handleResolution("refund_dev")}
          disabled={isLoading !== null}
          className="flex items-center gap-1.5 border border-orange-400 text-orange-400 px-3 py-1.5 rounded-lg text-xs font-semibold hover:bg-orange-400/10 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
        >
          <RefreshCcw className="w-3.5 h-3.5" />
          {isLoading === "refund_dev" ? labels.refunding : labels.refundDev}
        </button>
      </div>
    </div>
  );
}
