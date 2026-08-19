import "server-only";

import type { Prisma } from "@prisma/client";

import { prisma } from "@/lib/prisma";

type AuditInput = {
  userId?: string | null;
  action: string;
  module: string;
  /** Pass a transaction client to make the log atomic with the change. */
  tx?: Prisma.TransactionClient;
};

/**
 * Append a row to the permanent audit log.
 *
 * Kept deliberately small: who, what, which module, when. Richer before/after
 * payloads belong in a different system if the university ever needs them.
 */
export async function recordAudit(input: AuditInput): Promise<void> {
  const client = input.tx ?? prisma;
  await client.auditLog.create({
    data: {
      userId: input.userId ?? null,
      action: input.action,
      module: input.module,
    },
  });
}
