# ValidApp — Documento Técnico do Sistema

## Visão Geral

ValidApp é um marketplace web que conecta **desenvolvedores Android** que precisam cumprir a regra dos 20 testadores contínuos por 14 dias do Google Play com **usuários reais** dispostos a testar apps em troca de remuneração.

O sistema possui três perfis de acesso: **Desenvolvedor**, **Testador** e **Administrador**.

---

## Problema que Resolve

Desde novembro de 2023, o Google Play exige que contas novas de desenvolvedor recrutem 20 testadores contínuos por 14 dias antes de publicar um app. Desenvolvedores independentes perdem semanas tentando recrutar e reter testadores — muitos desinstalam o app antes do prazo, zerando o contador. O ValidApp automatiza esse processo: o dev paga uma taxa, a plataforma recruta e gerencia os testadores, e o dinheiro só é liberado após os 14 dias comprovados.

---

## Stack Tecnológica

| Camada | Tecnologia |
|---|---|
| Framework | Next.js 14+ (App Router) |
| Linguagem | TypeScript (strict mode) |
| Estilização | Tailwind CSS + shadcn/ui |
| Banco de Dados | PostgreSQL |
| ORM | Prisma |
| Autenticação | Clerk (OAuth Google obrigatório) |
| Pagamentos | Stripe Connect (marketplace mode) |
| CI/CD | GitHub Actions + Docker |
| Containerização | Dockerfile + docker-compose |
| Deploy | Portainer (webhook) + GHCR |

---

## Estrutura de Pastas

```
validapp/
├── .github/
│   └── workflows/
│       ├── ci.yml                 # Lint, type-check, testes
│       └── deploy.yml             # Build Docker + deploy
├── prisma/
│   ├── schema.prisma
│   └── seed.ts
├── src/
│   ├── app/
│   │   ├── (public)/              # Rotas públicas
│   │   │   ├── page.tsx           # Landing page
│   │   │   ├── login/
│   │   │   └── register/
│   │   ├── (dashboard)/           # Rotas protegidas (auth required)
│   │   │   ├── dev/               # Painel do Desenvolvedor
│   │   │   │   ├── campaigns/
│   │   │   │   │   ├── page.tsx         # Listar campanhas
│   │   │   │   │   ├── new/page.tsx     # Criar campanha
│   │   │   │   │   └── [id]/page.tsx    # Detalhe da campanha
│   │   │   │   └── page.tsx       # Dashboard do dev
│   │   │   ├── tester/            # Painel do Testador
│   │   │   │   ├── tasks/
│   │   │   │   │   ├── page.tsx         # Vitrine de tarefas
│   │   │   │   │   └── [id]/page.tsx    # Detalhe da tarefa
│   │   │   │   ├── wallet/page.tsx      # Carteira/saldo
│   │   │   │   └── page.tsx       # Dashboard do testador
│   │   │   └── admin/             # Painel Administrativo
│   │   │       ├── campaigns/page.tsx   # Moderação de campanhas
│   │   │       ├── disputes/page.tsx    # Resolução de conflitos
│   │   │       └── page.tsx       # Dashboard admin
│   │   ├── api/
│   │   │   ├── webhooks/
│   │   │   │   └── stripe/route.ts      # Webhook do Stripe
│   │   │   ├── campaigns/route.ts
│   │   │   ├── tasks/route.ts
│   │   │   ├── wallet/route.ts
│   │   │   └── admin/route.ts
│   │   ├── layout.tsx
│   │   └── globals.css
│   ├── components/
│   │   ├── ui/                    # Componentes shadcn/ui
│   │   ├── landing/               # Componentes da landing page
│   │   ├── campaign/              # Componentes de campanha
│   │   ├── tester/                # Componentes do testador
│   │   └── shared/                # Componentes compartilhados
│   ├── lib/
│   │   ├── prisma.ts              # Instância do Prisma Client
│   │   ├── stripe.ts              # Configuração do Stripe
│   │   ├── clerk.ts               # Helpers do Clerk
│   │   ├── utils.ts               # Utilitários gerais
│   │   └── constants.ts           # Constantes (preços, prazos, etc.)
│   ├── hooks/                     # Custom React hooks
│   ├── types/                     # Tipos TypeScript globais
│   └── middleware.ts              # Middleware do Clerk (proteção de rotas)
├── Dockerfile
├── docker-compose.yml
├── .env.example
├── tailwind.config.ts
├── tsconfig.json
├── next.config.ts
├── package.json
└── README.md
```

---

## Modelo de Dados (Prisma Schema)

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

enum UserRole {
  DEVELOPER
  TESTER
  ADMIN
}

enum CampaignStatus {
  PENDING_PAYMENT    // Aguardando pagamento
  ACTIVE             // Paga e recrutando testadores
  IN_PROGRESS        // 14 dias em andamento
  COMPLETED          // Concluída com sucesso
  FAILED             // Falhou (não atingiu mínimo)
  CANCELLED          // Cancelada pelo dev
  UNDER_REVIEW       // Em disputa/moderação
}

enum TaskStatus {
  ACCEPTED           // Testador aceitou
  IN_PROGRESS        // Testador baixou o app, cronômetro rodando
  PROOF_SUBMITTED    // Testador enviou prova
  COMPLETED          // 14 dias cumpridos
  FAILED             // Testador desinstalou ou não cumpriu
  ABANDONED          // Testador abandonou a tarefa
}

enum TransactionType {
  CAMPAIGN_PAYMENT   // Dev pagou pela campanha
  TESTER_PAYOUT      // Pagamento ao testador
  REFUND             // Reembolso ao dev
  PLATFORM_FEE       // Comissão da plataforma
}

enum TransactionStatus {
  PENDING
  COMPLETED
  FAILED
  REFUNDED
}

model User {
  id                String     @id @default(cuid())
  clerkId           String     @unique
  email             String     @unique
  name              String?
  role              UserRole   @default(TESTER)
  avatarUrl         String?
  stripeAccountId   String?    // Stripe Connected Account (para receber pagamentos)
  stripeCustomerId  String?    // Stripe Customer (para fazer pagamentos)
  reputation        Float      @default(5.0)  // 0-5 score
  totalTasksDone    Int        @default(0)
  totalTasksFailed  Int        @default(0)
  isVerified        Boolean    @default(false)
  isBanned          Boolean    @default(false)

  // Relacionamentos
  campaigns         Campaign[]          @relation("CampaignOwner")
  tasks             TestTask[]          @relation("TaskTester")
  walletBalance     Decimal             @default(0) @db.Decimal(10, 2)
  transactions      Transaction[]
  proofs            ProofOfWork[]

  createdAt         DateTime   @default(now())
  updatedAt         DateTime   @updatedAt

  @@index([clerkId])
  @@index([email])
}

model Campaign {
  id                String          @id @default(cuid())
  ownerId           String
  owner             User            @relation("CampaignOwner", fields: [ownerId], references: [id])

  // Dados do App
  appName           String
  appUrl            String          // Link do app na Play Store ou link de teste
  googleGroupUrl    String?         // Link do Google Group para testes fechados
  instructions      String?         // Instruções para o testador
  appIconUrl        String?

  // Configuração da campanha
  totalSlots        Int             @default(25)   // Vagas totais (margem de segurança)
  minTesters        Int             @default(20)   // Mínimo exigido pelo Google
  retentionDays     Int             @default(14)   // Dias de retenção
  priceTotal        Decimal         @db.Decimal(10, 2)  // Valor total pago pelo dev
  platformFee       Decimal         @db.Decimal(10, 2)  // Comissão da plataforma (30%)
  testerPayout      Decimal         @db.Decimal(10, 2)  // Valor total para testadores (70%)
  payoutPerTester   Decimal         @db.Decimal(10, 2)  // Valor por testador

  // Status
  status            CampaignStatus  @default(PENDING_PAYMENT)
  startDate         DateTime?       // Quando os 14 dias começaram
  endDate           DateTime?       // Data prevista de término
  completedAt       DateTime?

  // Stripe
  stripePaymentId   String?         // Payment Intent do Stripe
  stripeTransferId  String?         // Transfer ID (escrow)

  // Relacionamentos
  tasks             TestTask[]
  transactions      Transaction[]

  createdAt         DateTime        @default(now())
  updatedAt         DateTime        @updatedAt

  @@index([ownerId])
  @@index([status])
}

model TestTask {
  id                String       @id @default(cuid())
  campaignId        String
  campaign          Campaign     @relation(fields: [campaignId], references: [id])
  testerId          String
  tester            User         @relation("TaskTester", fields: [testerId], references: [id])

  // Status do teste
  status            TaskStatus   @default(ACCEPTED)
  testerEmail       String       // E-mail Google do testador (para o dev adicionar no Console)
  acceptedAt        DateTime     @default(now())
  startedAt         DateTime?    // Quando clicou "Comecei"
  completedAt       DateTime?
  failedAt          DateTime?
  failReason        String?

  // Provas
  proofs            ProofOfWork[]
  lastProofAt       DateTime?

  createdAt         DateTime     @default(now())
  updatedAt         DateTime     @updatedAt

  @@unique([campaignId, testerId])  // Um testador por campanha
  @@index([campaignId])
  @@index([testerId])
  @@index([status])
}

model ProofOfWork {
  id                String     @id @default(cuid())
  taskId            String
  task              TestTask   @relation(fields: [taskId], references: [id])
  userId            String
  user              User       @relation(fields: [userId], references: [id])

  imageUrl          String?    // URL do print/screenshot
  verificationCode  String?    // Código gerado dentro do app
  notes             String?
  isApproved        Boolean    @default(false)

  createdAt         DateTime   @default(now())

  @@index([taskId])
}

model Transaction {
  id                String            @id @default(cuid())
  userId            String
  user              User              @relation(fields: [userId], references: [id])
  campaignId        String?
  campaign          Campaign?         @relation(fields: [campaignId], references: [id])

  type              TransactionType
  status            TransactionStatus @default(PENDING)
  amount            Decimal           @db.Decimal(10, 2)
  currency          String            @default("USD")
  description       String?

  // Stripe
  stripePaymentId   String?
  stripeTransferId  String?

  createdAt         DateTime          @default(now())
  updatedAt         DateTime          @updatedAt

  @@index([userId])
  @@index([campaignId])
}
```

---

## Fluxos Principais

### Fluxo 1: Desenvolvedor cria campanha

1. Dev faz login via Google (Clerk OAuth)
2. Acessa `/dev/campaigns/new`
3. Preenche: nome do app, URL, link do Google Group, instruções
4. Seleciona o pacote (MVP: pacote único de $30)
5. Redireciona para checkout do Stripe
6. Webhook do Stripe confirma pagamento → status muda para `ACTIVE`
7. Campanha aparece na vitrine de tarefas dos testadores

### Fluxo 2: Testador aceita tarefa

1. Testador faz login via Google (Clerk OAuth)
2. Acessa `/tester/tasks` — vê campanhas ativas
3. Clica em "Aceitar Tarefa" → fornece e-mail Google Play
4. Plataforma registra o `TestTask` com status `ACCEPTED`
5. O e-mail do testador aparece no dashboard do dev para ele copiar e adicionar no Google Play Console
6. Testador baixa o app e clica "Comecei" → status muda para `IN_PROGRESS`, cronômetro inicia

### Fluxo 3: Cronômetro de 14 dias

1. A cada 3 dias, testador deve enviar prova (print do app instalado ou código de verificação)
2. Plataforma envia e-mails de lembrete automáticos
3. Se testador não enviar prova em 4 dias → alerta enviado
4. Se testador não responder → status muda para `FAILED`, perde pagamento, reputação cai

### Fluxo 4: Conclusão da campanha

1. No 15º dia, plataforma notifica o dev
2. Dev verifica no Google Play Console se os 20 testadores foram registrados
3. Dev clica "Campanha Concluída" → status muda para `COMPLETED`
4. Stripe libera o payout proporcional para cada testador que completou os 14 dias
5. Saldo aparece na wallet do testador → pode sacar via Stripe Connect

### Fluxo 5: Disputa

1. Dev clica "Abrir Disputa" se o Console não registrou os testadores
2. Campanha muda para `UNDER_REVIEW`
3. Admin analisa provas dos testadores vs. alegação do dev
4. Admin decide: liberar pagamento para testadores OU reembolsar o dev

---

## Modelo de Negócios

- **Preço do pacote (MVP):** $30 USD por campanha de 20 testadores
- **Take rate da plataforma:** 30% → $9.00
- **Payout para testadores:** 70% → $21.00 ÷ 20 = ~$1.05 por testador que completar
- **Margem de segurança:** Recrutar 25 testadores para garantir os 20 mínimos
- **Gamificação:** Dev sem dinheiro pode ser testador de outros apps para acumular créditos

---

## Landing Page — Seções

A landing page fica em `/` (rota pública) e deve ser totalmente responsiva.

### Hero Section
- **Tagline:** "Chega de mendigar testes no Reddit e no Facebook."
- **Headline:** "Publique seu app na Play Store sem sofrer com a regra dos 20 testadores."
- **Sub-headline:** "O ValidApp recruta, gerencia e garante os 20 testadores reais engajados por 14 dias para a sua conta de desenvolvedor."
- **CTA:** "Iniciar Minha Campanha (A partir de $30)"
- **Micro-copy:** "Sem bots. Usuários reais com dispositivos Android verificados."

### Problema vs. Solução
- Título: "A pior parte de lançar um app não é o código. É a aprovação."
- Lado esquerdo (X vermelho): Dor de caçar testadores manualmente
- Lado direito (✓ verde): Benefícios do ValidApp

### Como Funciona (3 passos)
1. Cadastre seu App e pague
2. Nós recrutamos os testadores
3. 14 dias no piloto automático

### FAQ (Quebra de objeções)
- "Isso viola as regras do Google Play?" → Não, é QA pago
- "E se um testador desinstalar antes?" → Margem de segurança + reembolso

### Pricing
- Plano único: $30 — 25 testadores, painel de acompanhamento, garantia 14 dias

### Footer
- CTA secundário: "Tem um celular Android e quer ganhar dinheiro testando apps? Torne-se um Testador ValidApp"

---

## Integração Stripe Connect

### Configuração necessária

- **Conta Stripe** com Stripe Connect habilitado (modo marketplace)
- **Tipo:** "Standard" ou "Express" connected accounts para testadores
- **Moeda base:** USD

### Fluxo de pagamento

```
Dev paga $30 → Stripe retém (escrow)
  ↓
14 dias passam + dev aprova
  ↓
Plataforma dispara transfers:
  - $9.00 → conta da plataforma (platform fee)
  - $1.05 × N testadores → connected accounts dos testadores
```

### Webhooks essenciais

- `checkout.session.completed` → Ativar campanha
- `payment_intent.succeeded` → Confirmar recebimento
- `transfer.created` → Registrar payout ao testador
- `account.updated` → Status da connected account do testador

---

## CI/CD — GitHub Actions + Docker

### Dockerfile

```dockerfile
FROM node:20-alpine AS base

FROM base AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npx prisma generate
RUN npm run build

FROM base AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/public ./public
EXPOSE 3000
CMD ["node", "server.js"]
```

### docker-compose.yml

```yaml
version: '3.8'

services:
  validapp-db:
    image: postgres:15-alpine
    container_name: validapp-postgres
    restart: always
    environment:
      POSTGRES_USER: ${POSTGRES_USER:-postgres}
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD:-sua_senha_segura}
      POSTGRES_DB: ${POSTGRES_DB:-validapp}
    ports:
      - "5432:5432" # Remova ou mude se não quiser expor o banco para fora
    volumes:
      - validapp_pgdata:/var/lib/postgresql/data

  validapp-web:
    image: ghcr.io/seu-usuario-github/validapp:latest
    container_name: validapp-web
    restart: always
    depends_on:
      - validapp-db
    ports:
      - "3000:3000"
    environment:
      - DATABASE_URL=postgresql://${POSTGRES_USER:-postgres}:${POSTGRES_PASSWORD:-sua_senha_segura}@validapp-db:5432/${POSTGRES_DB:-validapp}
      - NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=${NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY}
      - CLERK_SECRET_KEY=${CLERK_SECRET_KEY}
      - STRIPE_SECRET_KEY=${STRIPE_SECRET_KEY}
      - NEXT_PUBLIC_STRIPE_PUBLIC_KEY=${NEXT_PUBLIC_STRIPE_PUBLIC_KEY}

volumes:
  validapp_pgdata:
```

> **Infraestrutura:** A imagem da aplicação é publicada no GHCR (GitHub Container Registry) e o deploy é feito via webhook do Portainer. O cliente configura as variáveis de ambiente e o `PORTAINER_WEBHOOK_URL` diretamente nos Secrets do repositório GitHub.

### GitHub Actions — CI

```yaml
name: CI
on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: npm
      - run: npm ci
      - run: npx prisma generate
      - run: npm run lint
      - run: npm run type-check
      - run: npm run build
```

### GitHub Actions — Deploy

```yaml
name: Deploy ValidApp to Portainer

on:
  push:
    branches:
      - main

jobs:
  build-and-deploy:
    runs-on: ubuntu-latest
    permissions:
      contents: read
      packages: write

    steps:
      - name: Checkout do código
        uses: actions/checkout@v4

      - name: Login no GHCR
        uses: docker/login-action@v3
        with:
          registry: ghcr.io
          username: ${{ github.actor }}
          password: ${{ secrets.GITHUB_TOKEN }}

      - name: Extrair metadados para o Docker
        id: meta
        uses: docker/metadata-action@v5
        with:
          images: ghcr.io/${{ github.repository }}
          tags: |
            type=raw,value=latest
            type=sha

      - name: Build e Push da Imagem Docker
        uses: docker/build-push-action@v5
        with:
          context: .
          push: true
          tags: ${{ steps.meta.outputs.tags }}
          labels: ${{ steps.meta.outputs.labels }}

      - name: Atualizar o Portainer (Webhook)
        run: |
          curl -X POST "${{ secrets.PORTAINER_WEBHOOK_URL }}"
```

---

## Variáveis de Ambiente (.env.example)

```env
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/validapp"

# Clerk
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_...
CLERK_SECRET_KEY=sk_...
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/login
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/register
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/dev
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/dev

# Stripe
STRIPE_SECRET_KEY=sk_...
NEXT_PUBLIC_STRIPE_PUBLIC_KEY=pk_...
STRIPE_WEBHOOK_SECRET=whsec_...
STRIPE_CONNECT_CLIENT_ID=ca_...

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
NODE_ENV=development

# E-mail (para notificações)
RESEND_API_KEY=re_...
```

---

## Regras de Negócio Importantes

1. **Login obrigatório com Google OAuth** — o e-mail do testador PRECISA ser o mesmo da Play Store
2. **Um testador não pode testar a mesma campanha duas vezes** (constraint unique no schema)
3. **O dev pode também ser testador** de campanhas de outros devs (gamificação de créditos)
4. **Recrutar 25 testadores** por campanha (margem de segurança para garantir 20 mínimos)
5. **Prova de trabalho a cada 3 dias** — print do app ou código de verificação
6. **Dinheiro só é liberado** após dev confirmar "Campanha Concluída"
7. **Testador que falha** perde o pagamento e tem reputação reduzida
8. **Plataforma NÃO vende reviews/avaliações** — é estritamente QA e retenção
9. **Admin modera campanhas** antes de ativar (evitar apps maliciosos)
10. **Reembolso automático** se a campanha falhar por culpa da plataforma

---

## Cronograma de Execução (Anexo I do Contrato)

Prazo total: **30 dias corridos** a partir da data de assinatura (26/03/2026). Cada milestone é avaliado pela CONTRATANTE em até 5 dias úteis após a notificação de entrega.

| Semana | Dias | Fase | Entregáveis |
|---|---|---|---|
| 1 | 01–07 | Setup & Banco de Dados | Criação do repositório no GitHub da OK!DEV · Setup Next.js + TypeScript + Tailwind · Configuração PostgreSQL + Prisma · Dockerfile inicial e docker-compose |
| 2 | 08–14 | Auth & UI Base | Autenticação Clerk / OAuth Google · Landing Page responsiva · Estrutura visual dos Dashboards |
| 3 | 15–22 | Lógica Core & Stripe | Fluxo de cadastro de Campanhas · Cronômetro e rastreamento de 14 dias · Stripe Connect (Checkout, Escrow, Carteira) · Painel admin de moderação e disputas |
| 4 | 23–30 | Testes, CI/CD & Deploy | Testes automatizados nos fluxos críticos · GitHub Actions (CI/CD) · Deploy no Portainer via Docker Compose · Revisão final, documentação e entrega |

---

## Fora do Escopo (versão 2.0)

Estas funcionalidades NÃO fazem parte do MVP:

- Validação automática de instalação via API do Google
- Detecção de emuladores vs. dispositivos físicos (Firebase)
- Notificações push (apenas e-mail no MVP)
- Sistema avançado de gamificação/ranking
- Múltiplos pacotes de preço
- Pagamento via PayPal ou crypto
- App mobile nativo
- Internacionalização (i18n)
- Testes automatizados E2E
