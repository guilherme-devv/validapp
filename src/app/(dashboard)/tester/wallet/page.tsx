import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { TransactionType } from "@prisma/client";
import { Wallet, ArrowDownCircle } from "lucide-react";
import { transactionStatusColor, transactionStatusLabel } from "@/lib/badge-styles";

const typeLabel: Partial<Record<TransactionType, string>> = {
  CAMPAIGN_PAYMENT: "Pagamento de campanha",
  TESTER_PAYOUT: "Recebimento de tarefa",
  REFUND: "Reembolso",
  PLATFORM_FEE: "Taxa da plataforma",
};

export default async function TesterWalletPage() {
  const { userId } = await auth();
  if (!userId) redirect("/login");

  const user = await prisma.user.findUnique({
    where: { clerkId: userId },
    include: {
      transactions: {
        orderBy: { createdAt: "desc" },
        take: 20,
      },
    },
  });

  if (!user) redirect("/login");

  return (
    <div className="max-w-2xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Carteira</h1>
        <p className="text-muted-foreground mt-1">Seu saldo e histórico de transações.</p>
      </div>

      {/* Saldo */}
      <div className="border border-border rounded-2xl p-8 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center">
            <Wallet className="w-6 h-6 text-primary" />
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Saldo disponível</p>
            <p className="text-4xl font-extrabold">
              ${Number(user.walletBalance).toFixed(2)}
            </p>
          </div>
        </div>
        <button
          className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-lg text-sm font-semibold hover:bg-primary/90 transition-colors opacity-50 cursor-not-allowed"
          disabled
          title="Saque disponível no Milestone 3"
        >
          <ArrowDownCircle className="w-4 h-4" />
          Sacar
        </button>
      </div>

      {/* Histórico */}
      <div>
        <h2 className="text-lg font-semibold mb-4">Histórico de transações</h2>

        {user.transactions.length === 0 ? (
          <div className="border border-dashed border-border rounded-xl p-8 text-center">
            <p className="text-muted-foreground text-sm">Nenhuma transação ainda.</p>
          </div>
        ) : (
          <div className="border border-border rounded-xl overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-muted/50">
                <tr>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">Tipo</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">Data</th>
                  <th className="text-right px-4 py-3 font-medium text-muted-foreground">Valor</th>
                  <th className="text-right px-4 py-3 font-medium text-muted-foreground">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {user.transactions.map((t) => (
                  <tr key={t.id}>
                    <td className="px-4 py-3">{typeLabel[t.type] ?? t.type}</td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {t.createdAt.toLocaleDateString("pt-BR")}
                    </td>
                    <td className="px-4 py-3 text-right font-medium">
                      ${Number(t.amount).toFixed(2)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <span
                        className={`text-xs px-2 py-1 rounded-full font-medium ${transactionStatusColor[t.status]}`}
                      >
                        {transactionStatusLabel[t.status]}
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
