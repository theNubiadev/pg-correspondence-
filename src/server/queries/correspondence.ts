import "server-only";

import { cache } from "react";

import type { CorrespondenceStatus } from "@prisma/client";
import { scopeForUser } from "@/lib/auth/permissions";
import type { CurrentUser } from "@/lib/auth/session";
import {
  assertCorrespondenceAccess,
  ForbiddenError,
} from "@/lib/auth/guards";
import { correspondenceService } from "@/server/services/correspondenceService";
import { parseRegisterFilters } from "@/lib/validations/correspondence";
import { destinationOfficeRepository } from "@/server/repositories/destinationOfficeRepository";

export async function getRegister(
  params: Record<string, string | string[] | undefined>,
  user: CurrentUser,
) {
  const filters = parseRegisterFilters(params);
  const scope = scopeForUser(user);

  return correspondenceService.search({
    q: filters.q,
    status: filters.status as CorrespondenceStatus | undefined,
    view: filters.view,
    destinationOfficeId:
      scope.destinationOfficeId ?? filters.destinationOfficeId,
    faculty: filters.faculty,
    department: filters.department,
    dateFrom: filters.from,
    dateTo: filters.to,
    page: filters.page,
    pageSize: filters.perPage,
    sort: filters.sort,
    dir: filters.dir,
  });
}

export const getFilterOptions = cache(async () => {
  const offices = await destinationOfficeRepository.list(true);
  return { offices };
});

export async function getCorrespondenceDetail(id: string, user: CurrentUser) {
  const record = await correspondenceService.getById(id);
  if (!record) return null;

  try {
    assertCorrespondenceAccess(user, record.destinationOfficeId);
  } catch (error) {
    if (error instanceof ForbiddenError) return null;
    throw error;
  }

  return record;
}
