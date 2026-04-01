import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { UserRole, CampaignStatus } from "@prisma/client";
import { Users, Rocket, AlertTriangle, DollarSign } from "lucide-react";

export default async function AdminDashboardPage() {
  const { userId } = await auth();
  if (!userId) redirect("/login");

  const user = await prisma.user.findUnique({ where: { clerkId: userId } });
  if (!user || user.role !== UserRole.ADMIN) redirect("/dev");

  const [totalUsers, totalCampaigns, underReview, activeCampaigns] = await Promise.all([
    prisma.user.count(),
    prisma.campaign.count(),
    prisma.campaign.count({ where: { status: CampaignStatus.UNDER_REVIEW } }),
    prisma.campaign.count({
      where: { status: { in: [CampaignStatus.ACTIVE, CampaignStatus.IN_PROGRESS] } },
    }),
  ]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Painel Administrativo</h1>
        <p className="text-muted-foreground mt-1">Visão geral da plataforma.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Usuários", value: totalUsers, icon: <Users className="w-5 h-5 text-blue-500" /> },
          { label: "Campanhas", value: totalCampaigns, icon: <Rocket className="w-5 h-5 text-purple-500" /> },
          { label: "Ativas", value: activeCampaigns, icon: <DollarSign className="w-5 h-5 text-green-500" /> },
          {
            label: "Em disputa",
            value: underReview,
            icon: <AlertTriangle className="w-5 h-5 text-red-500" />,
          },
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

      {/* Links rápidos */}
      <div className="grid md:grid-cols-2 gap-4">
        <Link
          href="/admin/campaigns"
          className="border border-border rounded-xl p-6 hover:bg-muted/30 transition-colors"
        >
          <Rocket className="w-8 h-8 text-primary mb-3" />
          <h3 className="font-semibold">Moderação de Campanhas</h3>
          <p className="text-sm text-muted-foreground mt-1">
            Revise e gerencie todas as campanhas da plataforma.
          </p>
        </Link>
        <Link
          href="/admin/disputes"
          className="border border-border rounded-xl p-6 hover:bg-muted/30 transition-colors"
        >
          <AlertTriangle className="w-8 h-8 text-destructive mb-3" />
          <h3 className="font-semibold">Resolução de Disputas</h3>
          <p className="text-sm text-muted-foreground mt-1">
            {underReview} disputa(s) aguardando análise.
          </p>
        </Link>
      </div>
    </div>
  );
}
