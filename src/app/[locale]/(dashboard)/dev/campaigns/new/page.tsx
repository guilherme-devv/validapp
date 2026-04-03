import { getTranslations } from "next-intl/server";

export default async function NewCampaignPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "dashboard.newCampaign" });

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">{t("title")}</h1>
        <p className="text-muted-foreground mt-1">{t("subtitle")}</p>
      </div>
      <div className="border border-dashed border-border rounded-xl p-12 text-center">
        <p className="font-semibold mb-2">{t("placeholder")}</p>
        <p className="text-sm text-muted-foreground">{t("milestone")}</p>
      </div>
    </div>
  );
}
