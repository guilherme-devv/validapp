import { getTranslations } from "next-intl/server";
import Link from "next/link";
import {
  CheckCircle,
  XCircle,
  Rocket,
  Users,
  Clock,
  ShieldCheck,
  ChevronDown,
} from "lucide-react";
import LocaleSwitcher from "@/components/shared/LocaleSwitcher";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { UserRole } from "@prisma/client";

export default async function HomePage() {
  const { userId } = await auth();

  if (userId) {
    const user = await prisma.user.findUnique({
      where: { clerkId: userId },
      select: { role: true, onboardingDone: true },
    });
    if (!user?.onboardingDone) {
      redirect("/onboarding");
    }
    const role = user?.role ?? UserRole.TESTER;
    const dashboardPath = role === UserRole.DEVELOPER ? "/dev" : role === UserRole.ADMIN ? "/admin" : "/tester";
    redirect(dashboardPath);
  }

  const t = await getTranslations();

  const problemItems = t.raw("problemSolution.without") as string[];
  const solutionItems = t.raw("problemSolution.with") as string[];
  const steps = t.raw("howItWorks.steps") as { step: string; title: string; desc: string }[];
  const features = t.raw("pricing.features") as string[];
  const faqItems = t.raw("faq.items") as { q: string; a: string }[];

  const stepIcons = [
    <Rocket key="rocket" className="w-8 h-8 text-primary" />,
    <Users key="users" className="w-8 h-8 text-primary" />,
    <Clock key="clock" className="w-8 h-8 text-primary" />,
  ];

  return (
    <main className="min-h-screen bg-background text-foreground">
      {/* NAV */}
      <nav className="border-b border-border">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <span className="text-xl font-bold">ValidApp</span>
          <div className="flex items-center gap-6">
            <LocaleSwitcher />
            <Link
              href="/login"
              className="text-sm text-muted-foreground hover:text-foreground transition-colors py-2"
            >
              {t("nav.signIn")}
            </Link>
            <Link
              href="/register"
              className="text-sm bg-primary text-primary-foreground px-4 py-2 rounded-md hover:bg-primary/90 transition-colors"
            >
              {t("nav.getStarted")}
            </Link>
          </div>
        </div>
      </nav>

      {/* HERO */}
      <section className="container mx-auto px-4 py-24 text-center">
        <p className="text-sm font-medium text-primary mb-4 uppercase tracking-widest">
          {t("hero.tagline")}
        </p>
        <h1 className="text-4xl md:text-6xl font-extrabold leading-tight max-w-4xl mx-auto">
          {t("hero.headlineBefore")}{" "}
          <span className="text-primary">{t("hero.headlineHighlight")}</span>
          {t("hero.headlineAfter")}
        </h1>
        <p className="mt-6 text-lg text-muted-foreground max-w-2xl mx-auto">
          {t("hero.subheadline")}
        </p>
        <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href="/register"
            className="bg-primary text-primary-foreground px-8 py-4 rounded-lg text-lg font-semibold hover:bg-primary/90 transition-colors"
          >
            {t("hero.cta")}
          </Link>
        </div>
        <p className="mt-4 text-sm text-muted-foreground">{t("hero.microcopy")}</p>
      </section>

      {/* PROBLEMA vs SOLUÇÃO */}
      <section className="bg-muted/40 py-20">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-16">
            {t("problemSolution.title")}
          </h2>
          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            <div className="bg-background border border-destructive/20 rounded-xl p-8">
              <h3 className="text-xl font-semibold text-destructive mb-6 flex items-center gap-2">
                <XCircle className="w-5 h-5" />
                {t("problemSolution.withoutTitle")}
              </h3>
              <ul className="space-y-4">
                {problemItems.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-muted-foreground">
                    <XCircle className="w-4 h-4 text-destructive mt-0.5 shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="bg-background border border-green-500/20 rounded-xl p-8">
              <h3 className="text-xl font-semibold text-green-400 mb-6 flex items-center gap-2">
                <CheckCircle className="w-5 h-5" />
                {t("problemSolution.withTitle")}
              </h3>
              <ul className="space-y-4">
                {solutionItems.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-muted-foreground">
                    <CheckCircle className="w-4 h-4 text-green-400 mt-0.5 shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* COMO FUNCIONA */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-16">
            {t("howItWorks.title")}
          </h2>
          <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            {steps.map(({ step, title, desc }, i) => (
              <div key={step} className="text-center">
                <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  {stepIcons[i]}
                </div>
                <p className="text-xs font-bold text-primary mb-2">STEP {step}</p>
                <h3 className="text-xl font-semibold mb-3">{title}</h3>
                <p className="text-muted-foreground">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PRICING */}
      <section className="bg-muted/40 py-20">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">{t("pricing.title")}</h2>
          <p className="text-muted-foreground mb-12">{t("pricing.subtitle")}</p>
          <div className="max-w-sm mx-auto bg-background border border-border rounded-2xl p-8 shadow-sm">
            <p className="text-sm font-medium text-primary uppercase tracking-widest mb-2">
              {t("pricing.planName")}
            </p>
            <p className="text-6xl font-extrabold mb-1">{t("pricing.price")}</p>
            <p className="text-muted-foreground mb-8">{t("pricing.perCampaign")}</p>
            <ul className="space-y-3 text-left mb-8">
              {features.map((item) => (
                <li key={item} className="flex items-center gap-3 text-sm">
                  <CheckCircle className="w-4 h-4 text-green-400 shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
            <Link
              href="/register"
              className="block w-full bg-primary text-primary-foreground py-3 rounded-lg font-semibold hover:bg-primary/90 transition-colors"
            >
              {t("pricing.cta")}
            </Link>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-20">
        <div className="container mx-auto px-4 max-w-3xl">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-16">
            {t("faq.title")}
          </h2>
          <div className="space-y-6">
            {faqItems.map(({ q, a }) => (
              <details key={q} className="group border border-border rounded-xl p-6">
                <summary className="flex items-center justify-between cursor-pointer font-semibold list-none">
                  {q}
                  <ChevronDown className="w-5 h-5 text-muted-foreground transition-transform group-open:rotate-180" />
                </summary>
                <p className="mt-4 text-muted-foreground leading-relaxed">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* FOOTER CTA */}
      <section className="bg-primary text-primary-foreground py-20">
        <div className="container mx-auto px-4 text-center">
          <ShieldCheck className="w-12 h-12 mx-auto mb-6 opacity-80" />
          <h2 className="text-3xl md:text-4xl font-bold mb-4">{t("footerCta.title")}</h2>
          <p className="text-primary-foreground/80 mb-8 max-w-xl mx-auto">
            {t("footerCta.subtitle")}
          </p>
          <Link
            href="/register"
            className="inline-block bg-background text-foreground px-8 py-4 rounded-lg font-semibold hover:bg-background/90 transition-colors"
          >
            {t("footerCta.cta")}
          </Link>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-border py-8">
        <div className="container mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
          <span>{t("footer.rights")}</span>
          <div className="flex items-center gap-6">
            <LocaleSwitcher />
            <Link href="/login" className="hover:text-foreground transition-colors">
              {t("nav.signIn")}
            </Link>
            <Link href="/register" className="hover:text-foreground transition-colors">
              {t("nav.getStarted")}
            </Link>
          </div>
        </div>
      </footer>
    </main>
  );
}
