import { CampaignStatus, TaskStatus, TransactionStatus } from "@prisma/client";

export const campaignStatusColor: Record<CampaignStatus, string> = {
  PENDING_PAYMENT: "text-yellow-400 bg-yellow-400/10",
  ACTIVE: "text-blue-400 bg-blue-400/10",
  IN_PROGRESS: "text-violet-400 bg-violet-400/10",
  COMPLETED: "text-green-400 bg-green-400/10",
  FAILED: "text-red-400 bg-red-400/10",
  CANCELLED: "text-zinc-400 bg-zinc-400/10",
  UNDER_REVIEW: "text-orange-400 bg-orange-400/10",
};

export const campaignStatusLabel: Record<CampaignStatus, string> = {
  PENDING_PAYMENT: "Aguardando pagamento",
  ACTIVE: "Recrutando",
  IN_PROGRESS: "Em andamento",
  COMPLETED: "Concluída",
  FAILED: "Falhou",
  CANCELLED: "Cancelada",
  UNDER_REVIEW: "Em revisão",
};

export const taskStatusColor: Record<TaskStatus, string> = {
  ACCEPTED: "text-blue-400 bg-blue-400/10",
  IN_PROGRESS: "text-violet-400 bg-violet-400/10",
  PROOF_SUBMITTED: "text-yellow-400 bg-yellow-400/10",
  COMPLETED: "text-green-400 bg-green-400/10",
  FAILED: "text-red-400 bg-red-400/10",
  ABANDONED: "text-zinc-400 bg-zinc-400/10",
};

export const taskStatusLabel: Record<TaskStatus, string> = {
  ACCEPTED: "Aceita",
  IN_PROGRESS: "Em andamento",
  PROOF_SUBMITTED: "Prova enviada",
  COMPLETED: "Concluída",
  FAILED: "Falhou",
  ABANDONED: "Abandonada",
};

export const transactionStatusColor: Record<TransactionStatus, string> = {
  PENDING: "text-yellow-400 bg-yellow-400/10",
  COMPLETED: "text-green-400 bg-green-400/10",
  FAILED: "text-red-400 bg-red-400/10",
  REFUNDED: "text-zinc-400 bg-zinc-400/10",
};

export const transactionStatusLabel: Record<TransactionStatus, string> = {
  PENDING: "Pendente",
  COMPLETED: "Concluída",
  FAILED: "Falhou",
  REFUNDED: "Reembolsada",
};
