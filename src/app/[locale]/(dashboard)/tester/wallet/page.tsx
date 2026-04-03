import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { prisma } from "@/lib/prisma";
import { TransactionType } from "@prisma/client";
import { Wallet, ArrowDownCircle } from "lucide-react";
import { transactionStatusColor } from "@/lib/badge-styles";

export default async function TesterWalletPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { userId } = await auth();
  if (!userId) redirect("/login");

  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "dashboard.wallet" });
  const tType = await getTranslations({ locale, namespace: "transactionType" });
  const tStatus = await getTranslations({ locale, namespace: "transactionStatus" });

  const user = await prisma.user.findUnique({
    where: { clerkId: userId },
    include: { transactions: { orderBy: { createdAt: "desc" }, take: 20 } },
  });

  if (!user) redirect("/login");

  return (
    <div className="max-w-2xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold">{t("title")}</h1>
        <p className="text-muted-foreground mt-1">{t("subtitle")}</p>
      </div>

      <div className="border border-border rounded-2xl p-8 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center">
            <Wallet className="w-6 h-6 text-primary" />
          </div>
          <div>
            <p className="text-sm text-muted-foreground">{t("available")}</p>
            <p className="text-4xl font-extrabold">${Number(user.walletBalance).toFixed(2)}</p>
          </div>
        </div>
        <button
          className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-lg text-sm font-semibold opacity-50 cursor-not-allowed"
          disabled
          title={t("withdrawTooltip")}
        >
          <ArrowDownCircle className="w-4 h-4" />
          {t("withdraw")}
        </button>
      </div>

      <div>
        <h2 className="text-lg font-semibold mb-4">{t("history")}</h2>

        {user.transactions.length === 0 ? (
          <div className="border border-dashed border-border rounded-xl p-8 text-center">
            <p className="text-muted-foreground text-sm">{t("empty")}</p>
          </div>
        ) : (
          <div className="border border-border rounded-xl overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-muted/50">
                <tr>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">{t("table.type")}</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">{t("table.date")}</th>
                  <th className="text-right px-4 py-3 font-medium text-muted-foreground">{t("table.amount")}</th>
                  <th className="text-right px-4 py-3 font-medium text-muted-foreground">{t("table.status")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {user.transactions.map((tx) => (
                  <tr key={tx.id}>
                    <td className="px-4 py-3">{tType(tx.type as TransactionType)}</td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {tx.createdAt.toLocaleDateString(locale)}
                    </td>
                    <td className="px-4 py-3 text-right font-medium">
                      ${Number(tx.amount).toFixed(2)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <span className={`text-xs px-2 py-1 rounded-full font-medium ${transactionStatusColor[tx.status]}`}>
                        {tStatus(tx.status)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
