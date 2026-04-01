import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { CheckCircle, Clock, Wallet, Star } from "lucide-react";
import { TaskStatus } from "@prisma/client";
import { taskStatusColor, taskStatusLabel } from "@/lib/badge-styles";

export default async function TesterDashboardPage() {
  const { userId } = await auth();
  if (!userId) redirect("/login");

  const user = await prisma.user.findUnique({
    where: { clerkId: userId },
    include: {
      tasks: {
        orderBy: { createdAt: "desc" },
        take: 5,
        include: { campaign: { select: { appName: true } } },
      },
    },
  });

  if (!user) redirect("/login");

  const tasks = user.tasks;
  const active = tasks.filter(
    (t) =>
      t.status === TaskStatus.ACCEPTED ||
      t.status === TaskStatus.IN_PROGRESS ||
      t.status === TaskStatus.PROOF_SUBMITTED
  ).length;
  const completed = tasks.filter((t) => t.status === TaskStatus.COMPLETED).length;


  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Olá, {user.name ?? "Testador"} 👋</h1>
        <p className="text-muted-foreground mt-1">Acompanhe suas tarefas e ganhos.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Tarefas ativas", value: active, icon: <Clock className="w-5 h-5 text-purple-500" /> },
          { label: "Concluídas", value: completed, icon: <CheckCircle className="w-5 h-5 text-green-500" /> },
          {
            label: "Saldo disponível",
            value: `$${Number(user.walletBalance).toFixed(2)}`,
            icon: <Wallet className="w-5 h-5 text-blue-500" />,
          },
          {
            label: "Reputação",
            value: `${user.reputation.toFixed(1)}/5`,
            icon: <Star className="w-5 h-5 text-yellow-500" />,
          },
        ].map(({ label, value, icon }) => (
          <div key={label} className="border border-border rounded-xl p-4">
            <div className="flex items-center gap-2 text-muted-foreground mb-2">
              {icon}
              <span className="text-xs">{label}</span>
            </div>
            <p className="text-2xl font-bold">{value}</p>
          </div>
        ))}
      </div>

      {/* Tarefas recentes */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Tarefas recentes</h2>
          <Link href="/tester/tasks" className="text-sm text-primary hover:underline">
            Ver todas
          </Link>
        </div>

        {tasks.length === 0 ? (
          <div className="border border-dashed border-border rounded-xl p-12 text-center">
            <p className="font-semibold mb-2">Nenhuma tarefa ainda</p>
            <p className="text-sm text-muted-foreground mb-6">
              Explore a vitrine de tarefas disponíveis e comece a ganhar.
            </p>
            <Link
              href="/tester/tasks"
              className="bg-primary text-primary-foreground px-6 py-2 rounded-lg text-sm font-semibold hover:bg-primary/90 transition-colors"
            >
              Ver Tarefas Disponíveis
            </Link>
          </div>
        ) : (
          <div className="grid gap-3">
            {tasks.map((t) => (
              <div
                key={t.id}
                className="border border-border rounded-xl p-4 flex items-center justify-between"
              >
                <div>
                  <p className="font-medium">{t.campaign.appName}</p>
                  <p className="text-sm text-muted-foreground">
                    Aceita em {t.acceptedAt.toLocaleDateString("pt-BR")}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`text-xs px-2 py-1 rounded-full font-medium ${taskStatusColor[t.status]}`}>
                    {taskStatusLabel[t.status]}
                  </span>
                  <Link href={`/tester/tasks/${t.id}`} className="text-sm text-primary hover:underline">
                    Ver →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
