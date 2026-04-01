import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { CampaignStatus } from "@prisma/client";
import { Rocket, Clock, CheckCircle, AlertCircle } from "lucide-react";
import { campaignStatusColor, campaignStatusLabel } from "@/lib/badge-styles";

export default async function DevDashboardPage() {
  const { userId } = await auth();
  if (!userId) redirect("/login");

  const user = await prisma.user.findUnique({
    where: { clerkId: userId },
    include: {
      campaigns: {
        orderBy: { createdAt: "desc" },
        take: 5,
      },
    },
  });

  if (!user) redirect("/login");

  const campaigns = user.campaigns;
  const active = campaigns.filter(
    (c) => c.status === CampaignStatus.ACTIVE || c.status === CampaignStatus.IN_PROGRESS
  ).length;
  const completed = campaigns.filter((c) => c.status === CampaignStatus.COMPLETED).length;
  const pending = campaigns.filter((c) => c.status === CampaignStatus.PENDING_PAYMENT).length;


  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Olá, {user.name ?? "Desenvolvedor"} 👋</h1>
          <p className="text-muted-foreground mt-1">
            Gerencie suas campanhas de testadores.
          </p>
        </div>
        <Link
          href="/dev/campaigns/new"
          className="bg-primary text-primary-foreground px-4 py-2 rounded-lg text-sm font-semibold hover:bg-primary/90 transition-colors"
        >
          + Nova Campanha
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Total de campanhas", value: campaigns.length, icon: <Rocket className="w-5 h-5" /> },
          { label: "Ativas", value: active, icon: <Clock className="w-5 h-5 text-blue-500" /> },
          { label: "Concluídas", value: completed, icon: <CheckCircle className="w-5 h-5 text-green-500" /> },
          { label: "Aguardando pagamento", value: pending, icon: <AlertCircle className="w-5 h-5 text-yellow-500" /> },
        ].map(({ label, value, icon }) => (
          <div key={label} className="border border-border rounded-xl p-4">
            <div className="flex items-center gap-2 text-muted-foreground mb-2">
              {icon}
              <span className="text-xs">{label}</span>
            </div>
            <p className="text-3xl font-bold">{value}</p>
          </div>
        ))}
      </div>

      {/* Campanhas recentes */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Campanhas recentes</h2>
          <Link href="/dev/campaigns" className="text-sm text-primary hover:underline">
            Ver todas
          </Link>
        </div>

        {campaigns.length === 0 ? (
          <div className="border border-dashed border-border rounded-xl p-12 text-center">
            <Rocket className="w-10 h-10 text-muted-foreground mx-auto mb-4" />
            <p className="font-semibold mb-2">Nenhuma campanha ainda</p>
            <p className="text-sm text-muted-foreground mb-6">
              Crie sua primeira campanha e comece a recrutar testadores.
            </p>
            <Link
              href="/dev/campaigns/new"
              className="bg-primary text-primary-foreground px-6 py-2 rounded-lg text-sm font-semibold hover:bg-primary/90 transition-colors"
            >
              Criar Campanha
            </Link>
          </div>
        ) : (
          <div className="border border-border rounded-xl overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-muted/50">
                <tr>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">App</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">Status</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">Criada em</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {campaigns.map((c) => (
                  <tr key={c.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-4 py-3 font-medium">{c.appName}</td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-1 rounded-full font-medium ${campaignStatusColor[c.status]}`}>
                        {campaignStatusLabel[c.status]}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {c.createdAt.toLocaleDateString("pt-BR")}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        href={`/dev/campaigns/${c.id}`}
                        className="text-primary hover:underline"
                      >
                        Ver
                      </Link>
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
