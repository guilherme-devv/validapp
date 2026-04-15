"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Props = {
  campaignId: string;
  defaultEmail: string;
  labels: {
    title: string;
    emailLabel: string;
    emailHint: string;
    submit: string;
    submitting: string;
    errorGeneric: string;
  };
};

export default function AcceptTaskForm({ campaignId, defaultEmail, labels }: Props) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setError(null);

    const formData = new FormData(event.currentTarget);
    const testerEmail = formData.get("testerEmail") as string;

    try {
      const response = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ campaignId, testerEmail }),
      });

      const data = await response.json();

      if (!response.ok) {
        const message = data?.error?.formErrors?.[0] ?? data?.error ?? labels.errorGeneric;
        setError(typeof message === "string" ? message : labels.errorGeneric);
        return;
      }

      router.refresh();
    } catch {
      setError(labels.errorGeneric);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <label htmlFor="testerEmail" className="block text-sm font-medium">
          {labels.emailLabel}
        </label>
        <input
          id="testerEmail"
          name="testerEmail"
          type="email"
          required
          defaultValue={defaultEmail}
          className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
        />
        <p className="text-xs text-muted-foreground">{labels.emailHint}</p>
      </div>

      {error && (
        <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-sm text-destructive">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full bg-primary text-primary-foreground py-2.5 rounded-lg text-sm font-semibold hover:bg-primary/90 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
      >
        {isSubmitting ? labels.submitting : labels.submit}
      </button>
    </form>
  );
}
