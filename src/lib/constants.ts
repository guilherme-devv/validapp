// Preços e configurações de negócio
export const CAMPAIGN_PRICE_USD = 30;
export const PLATFORM_FEE_PERCENT = 0.3; // 30%
export const TESTER_PAYOUT_PERCENT = 0.7; // 70%
export const TOTAL_SLOTS = 25; // Margem de segurança
export const MIN_TESTERS = 20; // Mínimo exigido pelo Google
export const RETENTION_DAYS = 14; // Dias de retenção

// Valores calculados
export const PLATFORM_FEE_USD = CAMPAIGN_PRICE_USD * PLATFORM_FEE_PERCENT; // $9.00
export const TESTER_TOTAL_PAYOUT_USD =
  CAMPAIGN_PRICE_USD * TESTER_PAYOUT_PERCENT; // $21.00
export const PAYOUT_PER_TESTER_USD = TESTER_TOTAL_PAYOUT_USD / MIN_TESTERS; // ~$1.05

// Prazos
export const PROOF_INTERVAL_DAYS = 3; // Enviar prova a cada 3 dias
export const PROOF_ALERT_DAYS = 4; // Alerta se não enviar prova em 4 dias

// App
export const APP_NAME = "ValidApp";
export const SUPPORT_EMAIL = "suporte@validapp.com";
