// Helpers do Clerk — implementação completa no Milestone 2
// Este arquivo existe como placeholder para imports futuros

export const CLERK_ROLES = {
  DEVELOPER: "DEVELOPER",
  TESTER: "TESTER",
  ADMIN: "ADMIN",
} as const;

export type ClerkRole = (typeof CLERK_ROLES)[keyof typeof CLERK_ROLES];
