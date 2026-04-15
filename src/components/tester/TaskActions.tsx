"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Play, Send } from "lucide-react";

type Props = {
  taskId: string;
  canStart: boolean;
  canSubmitProof: boolean;
  labels: {
    start: string;
    starting: string;
    submitProof: string;
    submitting: string;
    verificationCode: string;
    verificationCodePlaceholder: string;
    notes: string;
    notesPlaceholder: string;
    errorGeneric: string;
    proofSuccess: string;
  };
};

export default function TaskActions({ taskId, canStart, canSubmitProof, labels }: Props) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState<"start" | "proof" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [showProofForm, setShowProofForm] = useState(false);

  async function handleStart() {
    setIsLoading("start");
    setError(null);

    try {
      const response = await fetch(`/api/tasks/${taskId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "start" }),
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

  async function handleSubmitProof(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsLoading("proof");
    setError(null);

    const formData = new FormData(event.currentTarget);
    const payload = {
      action: "submit_proof",
      verificationCode: (formData.get("verificationCode") as string) || undefined,
      notes: (formData.get("notes") as string) || undefined,
    };

    try {
      const response = await fetch(`/api/tasks/${taskId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const data = await response.json();
        setError(data?.error ?? labels.errorGeneric);
        return;
      }

      setSuccessMessage(labels.proofSuccess);
      setShowProofForm(false);
      router.refresh();
    } catch {
      setError(labels.errorGeneric);
    } finally {
      setIsLoading(null);
    }
  }

  return (
    <div className="space-y-4">
      {error && (
        <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-sm text-destructive">
          {error}
        </div>
      )}
      {successMessage && (
        <div className="p-3 rounded-lg bg-green-500/10 border border-green-500/20 text-sm text-green-400">
          {successMessage}
        </div>
      )}

      {canStart && (
        <button
          onClick={handleStart}
          disabled={isLoading !== null}
          className="flex items-center gap-2 bg-primary text-primary-foreground px-5 py-2.5 rounded-lg text-sm font-semibold hover:bg-primary/90 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
        >
          <Play className="w-4 h-4" />
          {isLoading === "start" ? labels.starting : labels.start}
        </button>
      )}

      {canSubmitProof && !showProofForm && (
        <button
          onClick={() => setShowProofForm(true)}
          className="flex items-center gap-2 border border-primary text-primary px-5 py-2.5 rounded-lg text-sm font-semibold hover:bg-primary/10 transition-colors"
        >
          <Send className="w-4 h-4" />
          {labels.submitProof}
        </button>
      )}

      {canSubmitProof && showProofForm && (
        <form onSubmit={handleSubmitProof} className="border border-border rounded-xl p-6 space-y-4">
          <div className="space-y-2">
            <label htmlFor="verificationCode" className="block text-sm font-medium">
              {labels.verificationCode}
            </label>
            <input
              id="verificationCode"
              name="verificationCode"
              type="text"
              maxLength={200}
              placeholder={labels.verificationCodePlaceholder}
              className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="notes" className="block text-sm font-medium">
              {labels.notes}
            </label>
            <textarea
              id="notes"
              name="notes"
              rows={3}
              maxLength={500}
              placeholder={labels.notesPlaceholder}
              className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 resize-none"
            />
          </div>

          <div className="flex gap-3">
            <button
              type="submit"
              disabled={isLoading !== null}
              className="flex items-center gap-2 bg-primary text-primary-foreground px-5 py-2 rounded-lg text-sm font-semibold hover:bg-primary/90 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
            >
              <Send className="w-4 h-4" />
              {isLoading === "proof" ? labels.submitting : labels.submitProof}
            </button>
            <button
              type="button"
              onClick={() => setShowProofForm(false)}
              className="px-5 py-2 rounded-lg text-sm font-medium border border-border hover:bg-muted/50 transition-colors"
            >
              Cancelar
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
