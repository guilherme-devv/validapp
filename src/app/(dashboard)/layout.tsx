import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { UserButton } from "@clerk/nextjs";
import { prisma } from "@/lib/prisma";
import { UserRole } from "@prisma/client";

async function getNavLinks(role: UserRole) {
  switch (role) {
    case UserRole.DEVELOPER:
      return [
        { href: "/dev", label: "Dashboard" },
        { href: "/dev/campaigns", label: "Campanhas" },
        { href: "/dev/campaigns/new", label: "Nova Campanha" },
      ];
    case UserRole.TESTER:
      return [
        { href: "/tester", label: "Dashboard" },
        { href: "/tester/tasks", label: "Tarefas" },
        { href: "/tester/wallet", label: "Carteira" },
      ];
    case UserRole.ADMIN:
      return [
        { href: "/admin", label: "Dashboard" },
        { href: "/admin/campaigns", label: "Campanhas" },
        { href: "/admin/disputes", label: "Disputas" },
      ];
  }
}

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { userId } = await auth();
  if (!userId) redirect("/login");

  const user = await prisma.user.findUnique({
    where: { clerkId: userId },
    select: { role: true, name: true },
  });

  // Novo usuário ainda não sincronizado via webhook — redirecionar para onboarding futuramente
  // Por ora, exibe o layout com role padrão TESTER
  const role = user?.role ?? UserRole.TESTER;
  const navLinks = await getNavLinks(role);

  const roleLabel: Record<UserRole, string> = {
    DEVELOPER: "Desenvolvedor",
    TESTER: "Testador",
    ADMIN: "Admin",
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-8">
            <Link href="/" className="text-lg font-bold">
              ValidApp
            </Link>
            <nav className="hidden md:flex items-center gap-6">
              {navLinks.map(({ href, label }) => (
                <Link
                  key={href}
                  href={href}
                  className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                  {label}
                </Link>
              ))}
            </nav>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded-full">
              {roleLabel[role]}
            </span>
            <UserButton />
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">{children}</div>
    </div>
  );
}
