import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { CampaignStatus } from "@prisma/client";

export default async function TesterTasksPage() {
  const { userId } = await auth();
  if (!userId) redirect("/login");

  const user = await prisma.user.findUnique({ where: { clerkId: userId } });
  if (!user) redirect("/login");

  // Campanhas ativas abertas para recrutamento, excluindo as que o testador já participa
  const alreadyInCampaigns = await prisma.testTask.findMany({
    where: { testerId: user.id },
    select: { campaignId: true },
  });
  const excludedIds = alreadyInCampaigns.map((t) => t.campaignId);

  const campaigns = await prisma.campaign.findMany({
    where: {
      status: CampaignStatus.ACTIVE,
      id: { notIn: excludedIds },
    },
    orderBy: { createdAt: "desc" },
    include: {
      _count: { select: { tasks: true } },
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Tarefas Disponíveis</h1>
        <p className="text-muted-foreground mt-1">
          Apps precisando de testadores agora. Aceite uma tarefa e comece a ganhar.
        </p>
      </div>

      {campaigns.length === 0 ? (
        <div className="border border-dashed border-border rounded-xl p-12 text-center">
          <p className="font-semibold mb-2">Nenhuma tarefa disponível no momento</p>
          <p className="text-sm text-muted-foreground">
            Volte em breve — novos apps são adicionados regularmente.
          </p>
        </div>
      ) : (
        <div className="grid gap-4">
          {campaigns.map((c) => {
            const spotsLeft = c.totalSlots - c._count.tasks;
            return (
              <div
                key={c.id}
                className="border border-border rounded-xl p-6 flex items-center justify-between hover:bg-muted/30 transition-colors"
              >
                <div className="space-y-1">
                  <p className="font-semibold text-lg">{c.appName}</p>
                  <p className="text-sm text-muted-foreground">
                    {spotsLeft} vaga(s) restante(s) · ~$
                    {Number(c.payoutPerTester).toFixed(2)} por testador
                  </p>
                  {c.instructions && (
                    <p className="text-sm text-muted-foreground line-clamp-1">
                      {c.instructions}
                    </p>
                  )}
                </div>
                <Link
                  href={`/tester/tasks/${c.id}`}
                  className="bg-primary text-primary-foreground px-4 py-2 rounded-lg text-sm font-semibold hover:bg-primary/90 transition-colors shrink-0 ml-4"
                >
                  Ver Tarefa
                </Link>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
