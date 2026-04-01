import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { UserRole, CampaignStatus } from "@prisma/client";

export default async function AdminDisputesPage() {
  const { userId } = await auth();
  if (!userId) redirect("/login");

  const user = await prisma.user.findUnique({ where: { clerkId: userId } });
  if (!user || user.role !== UserRole.ADMIN) redirect("/dev");

  const disputes = await prisma.campaign.findMany({
    where: { status: CampaignStatus.UNDER_REVIEW },
    orderBy: { updatedAt: "desc" },
    include: {
      owner: { select: { name: true, email: true } },
      _count: { select: { tasks: true } },
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Resolução de Disputas</h1>
        <p className="text-muted-foreground mt-1">
          {disputes.length} disputa(s) aguardando análise
        </p>
      </div>

      {disputes.length === 0 ? (
        <div className="border border-dashed border-border rounded-xl p-12 text-center">
          <p className="font-semibold mb-2">Nenhuma disputa no momento</p>
          <p className="text-sm text-muted-foreground">
            Quando um desenvolvedor abrir uma disputa, ela aparecerá aqui.
          </p>
        </div>
      ) : (
        <div className="grid gap-4">
          {disputes.map((c) => (
            <div key={c.id} className="border border-orange-400/20 bg-orange-400/5 rounded-xl p-6 space-y-2">
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-semibold">{c.appName}</p>
                  <p className="text-sm text-muted-foreground">
                    Dev: {c.owner.name ?? c.owner.email}
                  </p>
                </div>
                <span className="text-xs px-2 py-1 rounded-full font-medium text-orange-400 bg-orange-400/10">
                  Em revisão
                </span>
              </div>
              <p className="text-sm text-muted-foreground">
                {c._count.tasks} testador(es) · Atualizada em{" "}
                {c.updatedAt.toLocaleDateString("pt-BR")}
              </p>
              <p className="text-xs text-muted-foreground">
                Resolução manual de disputas disponível no Milestone 3.
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
