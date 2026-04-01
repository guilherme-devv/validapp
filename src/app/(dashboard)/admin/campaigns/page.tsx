import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { UserRole } from "@prisma/client";
import Link from "next/link";
import { campaignStatusColor, campaignStatusLabel } from "@/lib/badge-styles";

export default async function AdminCampaignsPage() {
  const { userId } = await auth();
  if (!userId) redirect("/login");

  const user = await prisma.user.findUnique({ where: { clerkId: userId } });
  if (!user || user.role !== UserRole.ADMIN) redirect("/dev");

  const campaigns = await prisma.campaign.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      owner: { select: { name: true, email: true } },
      _count: { select: { tasks: true } },
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Moderação de Campanhas</h1>
        <p className="text-muted-foreground mt-1">{campaigns.length} campanha(s) no total</p>
      </div>

      <div className="border border-border rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted/50">
            <tr>
              <th className="text-left px-4 py-3 font-medium text-muted-foreground">App</th>
              <th className="text-left px-4 py-3 font-medium text-muted-foreground">Dev</th>
              <th className="text-left px-4 py-3 font-medium text-muted-foreground">Testadores</th>
              <th className="text-left px-4 py-3 font-medium text-muted-foreground">Status</th>
              <th className="text-left px-4 py-3 font-medium text-muted-foreground">Criada</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {campaigns.map((c) => (
              <tr key={c.id} className="hover:bg-muted/30 transition-colors">
                <td className="px-4 py-3 font-medium">{c.appName}</td>
                <td className="px-4 py-3 text-muted-foreground">
                  {c.owner.name ?? c.owner.email}
                </td>
                <td className="px-4 py-3">{c._count.tasks}/{c.totalSlots}</td>
                <td className="px-4 py-3">
                  <span className={`text-xs px-2 py-1 rounded-full font-medium ${campaignStatusColor[c.status]}`}>
                    {campaignStatusLabel[c.status]}
                  </span>
                </td>
                <td className="px-4 py-3 text-muted-foreground">
                  {c.createdAt.toLocaleDateString("pt-BR")}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {campaigns.length === 0 && (
          <div className="p-8 text-center text-muted-foreground text-sm">
            Nenhuma campanha registrada.
          </div>
        )}
      </div>
    </div>
  );
}
