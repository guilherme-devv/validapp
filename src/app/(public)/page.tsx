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

export default function HomePage() {
  return (
    <main className="min-h-screen bg-background text-foreground">
      {/* NAV */}
      <nav className="border-b border-border">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <span className="text-xl font-bold">ValidApp</span>
          <div className="flex gap-4">
            <Link
              href="/login"
              className="text-sm text-muted-foreground hover:text-foreground transition-colors py-2"
            >
              Entrar
            </Link>
            <Link
              href="/register"
              className="text-sm bg-primary text-primary-foreground px-4 py-2 rounded-md hover:bg-primary/90 transition-colors"
            >
              Começar agora
            </Link>
          </div>
        </div>
      </nav>

      {/* HERO */}
      <section className="container mx-auto px-4 py-24 text-center">
        <p className="text-sm font-medium text-primary mb-4 uppercase tracking-widest">
          Chega de mendigar testes no Reddit e no Facebook.
        </p>
        <h1 className="text-4xl md:text-6xl font-extrabold leading-tight max-w-4xl mx-auto">
          Publique seu app na Play Store sem sofrer com a regra dos{" "}
          <span className="text-primary">20 testadores</span>.
        </h1>
        <p className="mt-6 text-lg text-muted-foreground max-w-2xl mx-auto">
          O ValidApp recruta, gerencia e garante os 20 testadores reais
          engajados por 14 dias para a sua conta de desenvolvedor.
        </p>
        <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href="/register"
            className="bg-primary text-primary-foreground px-8 py-4 rounded-lg text-lg font-semibold hover:bg-primary/90 transition-colors"
          >
            Iniciar Minha Campanha (A partir de $30)
          </Link>
        </div>
        <p className="mt-4 text-sm text-muted-foreground">
          Sem bots. Usuários reais com dispositivos Android verificados.
        </p>
      </section>

      {/* PROBLEMA vs SOLUÇÃO */}
      <section className="bg-muted/40 py-20">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-16">
            A pior parte de lançar um app não é o código. É a aprovação.
          </h2>
          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {/* Problema */}
            <div className="bg-background border border-destructive/20 rounded-xl p-8">
              <h3 className="text-xl font-semibold text-destructive mb-6 flex items-center gap-2">
                <XCircle className="w-5 h-5" />
                Sem o ValidApp
              </h3>
              <ul className="space-y-4">
                {[
                  "Dias perdidos no Reddit, Facebook e grupos de WhatsApp",
                  "Testadores somem depois de 2 dias e zeram o contador",
                  "Impossível acompanhar quem ainda tem o app instalado",
                  "Atraso de semanas no lançamento do produto",
                  "Estresse e incerteza no processo inteiro",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-3 text-muted-foreground">
                    <XCircle className="w-4 h-4 text-destructive mt-0.5 shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            {/* Solução */}
            <div className="bg-background border border-green-500/20 rounded-xl p-8">
              <h3 className="text-xl font-semibold text-green-400 mb-6 flex items-center gap-2">
                <CheckCircle className="w-5 h-5" />
                Com o ValidApp
              </h3>
              <ul className="space-y-4">
                {[
                  "Testadores reais recrutados e verificados automaticamente",
                  "Monitoramento contínuo dos 14 dias de retenção",
                  "Painel em tempo real com status de cada testador",
                  "Margem de segurança de 25 vagas para garantir os 20",
                  "Dinheiro liberado só depois dos 14 dias comprovados",
                ].map((item) => (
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
            Como funciona
          </h2>
          <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            {[
              {
                step: "01",
                icon: <Rocket className="w-8 h-8 text-primary" />,
                title: "Cadastre seu App e pague",
                desc: "Crie sua campanha em menos de 5 minutos. Informe o link do app, adicione instruções e pague com cartão via Stripe.",
              },
              {
                step: "02",
                icon: <Users className="w-8 h-8 text-primary" />,
                title: "Nós recrutamos os testadores",
                desc: "A plataforma exibe sua campanha para testadores verificados. Eles se inscrevem, você copia os e-mails e adiciona no Google Play Console.",
              },
              {
                step: "03",
                icon: <Clock className="w-8 h-8 text-primary" />,
                title: "14 dias no piloto automático",
                desc: "O sistema monitora cada testador, envia lembretes automáticos e coleta provas de instalação. Seu app fica aprovado.",
              },
            ].map(({ step, icon, title, desc }) => (
              <div key={step} className="text-center">
                <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  {icon}
                </div>
                <p className="text-xs font-bold text-primary mb-2">PASSO {step}</p>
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
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Preço simples e transparente</h2>
          <p className="text-muted-foreground mb-12">
            Um plano único. Sem surpresas.
          </p>
          <div className="max-w-sm mx-auto bg-background border border-border rounded-2xl p-8 shadow-sm">
            <p className="text-sm font-medium text-primary uppercase tracking-widest mb-2">Campanha Completa</p>
            <p className="text-6xl font-extrabold mb-1">$30</p>
            <p className="text-muted-foreground mb-8">por campanha</p>
            <ul className="space-y-3 text-left mb-8">
              {[
                "25 vagas (margem de segurança)",
                "Mínimo garantido de 20 testadores",
                "Painel de acompanhamento em tempo real",
                "Monitoramento de 14 dias",
                "Lembretes automáticos por e-mail",
                "Suporte via plataforma",
              ].map((item) => (
                <li key={item} className="flex items-center gap-3 text-sm">
                  <CheckCircle className="w-4 h-4 text-green-500 shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
            <Link
              href="/register"
              className="block w-full bg-primary text-primary-foreground py-3 rounded-lg font-semibold hover:bg-primary/90 transition-colors"
            >
              Iniciar Minha Campanha
            </Link>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-20">
        <div className="container mx-auto px-4 max-w-3xl">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-16">
            Perguntas frequentes
          </h2>
          <div className="space-y-6">
            {[
              {
                q: "Isso viola as regras do Google Play?",
                a: "Não. O ValidApp conecta desenvolvedores com testadores reais que voluntariamente instalam e usam o app. Isso é equivalente a um programa de QA pago — prática comum e permitida pelo Google.",
              },
              {
                q: "E se um testador desinstalar o app antes dos 14 dias?",
                a: "Por isso recrutamos 25 testadores para garantir os 20 mínimos. Se mesmo assim não atingirmos o mínimo, você recebe reembolso proporcional.",
              },
              {
                q: "Como sei que os testadores são reais?",
                a: "Todos os testadores se cadastram com Google OAuth e verificam um dispositivo Android real. O sistema coleta prints e códigos de verificação como prova de instalação.",
              },
              {
                q: "Como os testadores recebem?",
                a: "Via Stripe Connect. Após a campanha ser concluída, o saldo cai na carteira do testador na plataforma e ele pode sacar para sua conta bancária.",
              },
              {
                q: "Posso acompanhar o progresso em tempo real?",
                a: "Sim. No painel do desenvolvedor você vê o status de cada testador, quantos dias faltam, quais já enviaram provas e quais estão atrasados.",
              },
            ].map(({ q, a }) => (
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
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Tem um celular Android e quer ganhar dinheiro testando apps?
          </h2>
          <p className="text-primary-foreground/80 mb-8 max-w-xl mx-auto">
            Torne-se um Testador ValidApp. Instale apps, use por 14 dias e receba
            direto na sua conta.
          </p>
          <Link
            href="/register"
            className="inline-block bg-background text-foreground px-8 py-4 rounded-lg font-semibold hover:bg-background/90 transition-colors"
          >
            Quero ser Testador
          </Link>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-border py-8">
        <div className="container mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
          <span>© 2026 ValidApp. Todos os direitos reservados.</span>
          <div className="flex gap-6">
            <Link href="/login" className="hover:text-foreground transition-colors">
              Entrar
            </Link>
            <Link href="/register" className="hover:text-foreground transition-colors">
              Cadastrar
            </Link>
          </div>
        </div>
      </footer>
    </main>
  );
}
