import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { campaignStatusColor, campaignStatusLabel } from "@/lib/badge-styles";

export default async function DevCampaignsPage() {
  const { userId } = await auth();
  if (!userId) redirect("/login");

  const user = await prisma.user.findUnique({ where: { clerkId: userId } });
  if (!user) redirect("/login");

  const campaigns = await prisma.campaign.findMany({
    where: { ownerId: user.id },
    orderBy: { createdAt: "desc" },
    include: {
      _count: { select: { tasks: true } },
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Minhas Campanhas</h1>
          <p className="text-muted-foreground mt-1">{campaigns.length} campanha(s) no total</p>
        </div>
        <Link
          href="/dev/campaigns/new"
          className="bg-primary text-primary-foreground px-4 py-2 rounded-lg text-sm font-semibold hover:bg-primary/90 transition-colors"
        >
          + Nova Campanha
        </Link>
      </div>

      {campaigns.length === 0 ? (
        <div className="border border-dashed border-border rounded-xl p-12 text-center">
          <p className="font-semibold mb-2">Nenhuma campanha criada ainda</p>
          <p className="text-sm text-muted-foreground mb-6">
            Crie sua primeira campanha para começar a recrutar testadores.
          </p>
          <Link
            href="/dev/campaigns/new"
            className="bg-primary text-primary-foreground px-6 py-2 rounded-lg text-sm font-semibold hover:bg-primary/90 transition-colors"
          >
            Criar Campanha
          </Link>
        </div>
      ) : (
        <div className="grid gap-4">
          {campaigns.map((c) => (
            <div
              key={c.id}
              className="border border-border rounded-xl p-6 flex items-center justify-between hover:bg-muted/30 transition-colors"
            >
              <div className="space-y-1">
                <p className="font-semibold">{c.appName}</p>
                <p className="text-sm text-muted-foreground">
                  {c._count.tasks} testador(es) · Criada em{" "}
                  {c.createdAt.toLocaleDateString("pt-BR")}
                </p>
              </div>
              <div className="flex items-center gap-4">
                <span
                  className={`text-xs px-2 py-1 rounded-full font-medium ${campaignStatusColor[c.status]}`}
                >
                  {campaignStatusLabel[c.status]}
                </span>
                <Link
                  href={`/dev/campaigns/${c.id}`}
                  className="text-sm text-primary hover:underline"
                >
                  Detalhes →
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
