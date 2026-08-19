import "server-only";

import { auditRepository } from "@/server/repositories/auditRepository";

export const auditService = {
  list(params: { page?: number; pageSize?: number } = {}) {
    return auditRepository.list(params);
  },
};
