"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Props = {
  labels: {
    appName: string;
    appNamePlaceholder: string;
    appUrl: string;
    appUrlPlaceholder: string;
    googleGroupUrl: string;
    googleGroupUrlPlaceholder: string;
    googleGroupUrlHint: string;
    instructions: string;
    instructionsPlaceholder: string;
    submit: string;
    submitting: string;
    priceNote: string;
    errorGeneric: string;
  };
};

export default function NewCampaignForm({ labels }: Props) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setError(null);

    const formData = new FormData(event.currentTarget);
    const payload = {
      appName: formData.get("appName") as string,
      appUrl: formData.get("appUrl") as string,
      googleGroupUrl: formData.get("googleGroupUrl") as string,
      instructions: formData.get("instructions") as string,
    };

    try {
      const response = await fetch("/api/campaigns", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        const message = data?.error?.formErrors?.[0] ?? data?.error ?? labels.errorGeneric;
        setError(typeof message === "string" ? message : labels.errorGeneric);
        return;
      }

      if (data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
      }
    } catch {
      setError(labels.errorGeneric);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-2">
        <label htmlFor="appName" className="block text-sm font-medium">
          {labels.appName} <span className="text-destructive">*</span>
        </label>
        <input
          id="appName"
          name="appName"
          type="text"
          required
          minLength={2}
          maxLength={100}
          placeholder={labels.appNamePlaceholder}
          className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
        />
      </div>

      <div className="space-y-2">
        <label htmlFor="appUrl" className="block text-sm font-medium">
          {labels.appUrl} <span className="text-destructive">*</span>
        </label>
        <input
          id="appUrl"
          name="appUrl"
          type="url"
          required
          placeholder={labels.appUrlPlaceholder}
          className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
        />
      </div>

      <div className="space-y-2">
        <label htmlFor="googleGroupUrl" className="block text-sm font-medium">
          {labels.googleGroupUrl}
        </label>
        <input
          id="googleGroupUrl"
          name="googleGroupUrl"
          type="url"
          placeholder={labels.googleGroupUrlPlaceholder}
          className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
        />
        <p className="text-xs text-muted-foreground">{labels.googleGroupUrlHint}</p>
      </div>

      <div className="space-y-2">
        <label htmlFor="instructions" className="block text-sm font-medium">
          {labels.instructions}
        </label>
        <textarea
          id="instructions"
          name="instructions"
          rows={4}
          maxLength={2000}
          placeholder={labels.instructionsPlaceholder}
          className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 resize-none"
        />
      </div>

      {error && (
        <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-sm text-destructive">
          {error}
        </div>
      )}

      <div className="flex items-center justify-between pt-2">
        <p className="text-sm text-muted-foreground">{labels.priceNote}</p>
        <button
          type="submit"
          disabled={isSubmitting}
          className="bg-primary text-primary-foreground px-6 py-2.5 rounded-lg text-sm font-semibold hover:bg-primary/90 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {isSubmitting ? labels.submitting : labels.submit}
        </button>
      </div>
    </form>
  );
}
