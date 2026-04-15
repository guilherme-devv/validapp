"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle, AlertTriangle } from "lucide-react";

type Props = {
  campaignId: string;
  labels: {
    complete: string;
    completing: string;
    dispute: string;
    disputing: string;
    confirmComplete: string;
    confirmDispute: string;
    errorGeneric: string;
  };
};

export default function CampaignActions({ campaignId, labels }: Props) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState<"complete" | "dispute" | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleAction(action: "complete" | "dispute") {
    const confirmMessage = action === "complete" ? labels.confirmComplete : labels.confirmDispute;
    if (!confirm(confirmMessage)) return;

    setIsLoading(action);
    setError(null);

    try {
      const response = await fetch(`/api/campaigns/${campaignId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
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
    <div className="space-y-3">
      {error && (
        <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-sm text-destructive">
          {error}
        </div>
      )}
      <div className="flex gap-3">
        <button
          onClick={() => handleAction("complete")}
          disabled={isLoading !== null}
          className="flex items-center gap-2 bg-green-500 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-green-600 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
        >
          <CheckCircle className="w-4 h-4" />
          {isLoading === "complete" ? labels.completing : labels.complete}
        </button>
        <button
          onClick={() => handleAction("dispute")}
          disabled={isLoading !== null}
          className="flex items-center gap-2 border border-orange-400 text-orange-400 px-4 py-2 rounded-lg text-sm font-semibold hover:bg-orange-400/10 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
        >
          <AlertTriangle className="w-4 h-4" />
          {isLoading === "dispute" ? labels.disputing : labels.dispute}
        </button>
      </div>
    </div>
  );
}
