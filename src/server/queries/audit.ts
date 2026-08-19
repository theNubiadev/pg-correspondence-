import "server-only";

import { auditService } from "@/server/services/auditService";

export async function getAuditLogs(page = 1) {
  return auditService.list({ page });
}
