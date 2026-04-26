"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Code2, TestTube } from "lucide-react";

interface Props {
  locale: string;
  labels: {
    title: string;
    subtitle: string;
    tester: string;
    testerDesc: string;
    developer: string;
    developerDesc: string;
    submit: string;
    submitting: string;
    error: string;
  };
}

export default function OnboardingForm({ locale, labels }: Props) {
  const router = useRouter();
  const [isTester, setIsTester] = useState(false);
  const [isDeveloper, setIsDeveloper] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const canSubmit = isTester || isDeveloper;

  async function handleSubmit() {
    if (!canSubmit) return;
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isTester, isDeveloper }),
      });

      if (!res.ok) {
        setError(labels.error);
        return;
      }

      const { role } = await res.json();
      const dashboardPath = role === "DEVELOPER" ? "dev" : "tester";
      router.push(`/${locale}/${dashboardPath}`);
    } catch {
      setError(labels.error);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-lg">
        <div className="text-center mb-10">
          <h1 className="text-3xl font-bold mb-2">{labels.title}</h1>
          <p className="text-muted-foreground">{labels.subtitle}</p>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-8">
          <button
            type="button"
            onClick={() => setIsTester(!isTester)}
            className={`flex flex-col items-center gap-4 p-8 rounded-2xl border-2 transition-all ${
              isTester
                ? "border-primary bg-primary/10 text-foreground"
                : "border-border bg-background text-muted-foreground hover:border-border/80"
            }`}
          >
            <TestTube className={`w-10 h-10 ${isTester ? "text-primary" : "text-muted-foreground"}`} />
            <div className="text-center">
              <p className="font-semibold text-base">{labels.tester}</p>
              <p className="text-xs mt-1 text-muted-foreground">{labels.testerDesc}</p>
            </div>
            {isTester && (
              <span className="text-xs bg-primary text-primary-foreground px-2 py-0.5 rounded-full">
                ✓
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setIsDeveloper(!isDeveloper)}
            className={`flex flex-col items-center gap-4 p-8 rounded-2xl border-2 transition-all ${
              isDeveloper
                ? "border-primary bg-primary/10 text-foreground"
                : "border-border bg-background text-muted-foreground hover:border-border/80"
            }`}
          >
            <Code2 className={`w-10 h-10 ${isDeveloper ? "text-primary" : "text-muted-foreground"}`} />
            <div className="text-center">
              <p className="font-semibold text-base">{labels.developer}</p>
              <p className="text-xs mt-1 text-muted-foreground">{labels.developerDesc}</p>
            </div>
            {isDeveloper && (
              <span className="text-xs bg-primary text-primary-foreground px-2 py-0.5 rounded-full">
                ✓
              </span>
            )}
          </button>
        </div>

        {error && <p className="text-destructive text-sm text-center mb-4">{error}</p>}

        <button
          type="button"
          onClick={handleSubmit}
          disabled={!canSubmit || loading}
          className="w-full bg-primary text-primary-foreground py-3 rounded-lg font-semibold hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? labels.submitting : labels.submit}
        </button>
      </div>
    </div>
  );
}
