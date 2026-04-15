import { getTranslations } from "next-intl/server";
import NewCampaignForm from "@/components/campaign/NewCampaignForm";
import { ShieldCheck, Users, Clock } from "lucide-react";
import {
  CAMPAIGN_PRICE_USD,
  TOTAL_SLOTS,
  MIN_TESTERS,
  RETENTION_DAYS,
  PAYOUT_PER_TESTER_USD,
} from "@/lib/constants";

export default async function NewCampaignPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "dashboard.newCampaign" });

  const labels = {
    appName: t("form.appName"),
    appNamePlaceholder: t("form.appNamePlaceholder"),
    appUrl: t("form.appUrl"),
    appUrlPlaceholder: t("form.appUrlPlaceholder"),
    googleGroupUrl: t("form.googleGroupUrl"),
    googleGroupUrlPlaceholder: t("form.googleGroupUrlPlaceholder"),
    googleGroupUrlHint: t("form.googleGroupUrlHint"),
    instructions: t("form.instructions"),
    instructionsPlaceholder: t("form.instructionsPlaceholder"),
    submit: t("form.submit"),
    submitting: t("form.submitting"),
    priceNote: t("form.priceNote", { price: CAMPAIGN_PRICE_USD }),
    errorGeneric: t("form.errorGeneric"),
  };

  return (
    <div className="max-w-4xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold">{t("title")}</h1>
        <p className="text-muted-foreground mt-1">{t("subtitle")}</p>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        {[
          { icon: <Users className="w-5 h-5 text-primary" />, label: t("summary.slots", { total: TOTAL_SLOTS, min: MIN_TESTERS }) },
          { icon: <Clock className="w-5 h-5 text-primary" />, label: t("summary.days", { days: RETENTION_DAYS }) },
          { icon: <ShieldCheck className="w-5 h-5 text-primary" />, label: t("summary.payout", { amount: PAYOUT_PER_TESTER_USD.toFixed(2) }) },
        ].map(({ icon, label }) => (
          <div key={label} className="flex items-center gap-3 border border-border rounded-xl p-4">
            {icon}
            <span className="text-sm font-medium">{label}</span>
          </div>
        ))}
      </div>

      <div className="border border-border rounded-xl p-8">
        <NewCampaignForm labels={labels} />
      </div>
    </div>
  );
}
