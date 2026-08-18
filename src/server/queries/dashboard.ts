import "server-only";

import { cache } from "react";
import type { Prisma } from "@prisma/client";

import { prisma } from "@/lib/prisma";
import { OPEN_STATUSES, OVERDUE_AFTER_DAYS, STATUS_META } from "@/lib/constants";
import { correspondenceRepository } from "@/server/repositories/correspondenceRepository";
import { destinationOfficeRepository } from "@/server/repositories/destinationOfficeRepository";
import { settingsRepository } from "@/server/repositories/settingsRepository";

function startOfToday(): Date {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

function officeWhere(officeId?: string): Prisma.CorrespondenceWhereInput {
  return officeId ? { destinationOfficeId: officeId } : {};
}

/** Letters received before this moment are overdue if still open. */
function overdueCutoff(): Date {
  const d = startOfToday();
  d.setDate(d.getDate() - OVERDUE_AFTER_DAYS);
  return d;
}

export type DashboardSummary = {
  total: number;
  incomingToday: number;
  awaitingAction: number;
  inProgress: number;
  kiv: number;
  overdue: number;
  completedToday: number;
  completed: number;
  closed: number;
  open: number;
  overdueAfterDays: number;
};

/**
 * The numbers the dashboard is built around.
 *
 * These are deliberately operational rather than statistical: a registry clerk
 * needs to know what is waiting on them today, not the all-time total. The
 * all-time total is included only as context.
 */
export const getDashboardSummary = cache(
  async (officeId?: string): Promise<DashboardSummary> => {
    const today = startOfToday();
    const stale = overdueCutoff();
    const where = officeWhere(officeId);

    const [
      total,
      incomingToday,
      awaitingAction,
      inProgress,
      kiv,
      overdue,
      completedToday,
      completed,
      closed,
    ] = await prisma.$transaction([
      prisma.correspondence.count({ where }),
      prisma.correspondence.count({
        where: { ...where, dateReceived: { gte: today } },
      }),
      prisma.correspondence.count({
        where: {
          ...where,
          status: { in: ["RECEIVED", "AWAITING_PROVOST_ACTION"] },
        },
      }),
      prisma.correspondence.count({ where: { ...where, status: "TREATED" } }),
      prisma.correspondence.count({ where: { ...where, status: "KIV" } }),
      prisma.correspondence.count({
        where: {
          ...where,
          status: { in: OPEN_STATUSES },
          dateReceived: { lt: stale },
        },
      }),
      prisma.correspondence.count({
        where: { ...where, status: "DISPATCHED", updatedAt: { gte: today } },
      }),
      prisma.correspondence.count({ where: { ...where, status: "DISPATCHED" } }),
      prisma.correspondence.count({ where: { ...where, status: "CLOSED" } }),
    ]);

    return {
      total,
      incomingToday,
      awaitingAction,
      inProgress,
      kiv,
      overdue,
      completedToday,
      completed,
      closed,
      open: awaitingAction + inProgress + kiv,
      overdueAfterDays: OVERDUE_AFTER_DAYS,
    };
  },
);

export const getStatusBreakdown = cache(async (officeId?: string) => {
  const groups = await correspondenceRepository.groupByStatus(officeWhere(officeId));
  return groups
    .map((g) => ({
      status: g.status,
      label: STATUS_META[g.status].label,
      count: g._count._all,
      token: STATUS_META[g.status].token,
    }))
    .sort((a, b) => STATUS_META[a.status].order - STATUS_META[b.status].order);
});

export const getDestinationOfficeBreakdown = cache(async (officeId?: string) => {
  const where = officeWhere(officeId);
  const [groups, offices] = await Promise.all([
    correspondenceRepository.groupByDestinationOffice(where),
    destinationOfficeRepository.list(),
  ]);

  const officeMap = new Map(offices.map((o) => [o.id, o.officeName]));

  return groups
    .filter((g): g is typeof g & { destinationOfficeId: string } =>
      Boolean(g.destinationOfficeId),
    )
    .map((g) => ({
      id: g.destinationOfficeId,
      name: officeMap.get(g.destinationOfficeId) ?? "Unknown",
      count: g._count._all,
    }))
    .sort((a, b) => b.count - a.count);
});

export const getRecentCorrespondence = cache(async (take = 8, officeId?: string) => {
  return correspondenceRepository.recent(take, officeWhere(officeId));
});

/** Open letters, oldest first — the working queue on the dashboard. */
export const getActionQueue = cache(async (take = 12, officeId?: string) => {
  return correspondenceRepository.openQueue(take, officeWhere(officeId));
});

/** Most recently touched letters, for the "latest updates" rail. */
export const getRecentStatusUpdates = cache(async (take = 6, officeId?: string) => {
  return correspondenceRepository.recentlyUpdated(take, officeWhere(officeId));
});

/** Recently completed or closed letters — fills a sparse open queue. */
export const getRecentlySettled = cache(async (take = 5, officeId?: string) => {
  return correspondenceRepository.recentlySettled(take, officeWhere(officeId));
});

export const getAppSettings = cache(async () => {
  return settingsRepository.getAll();
});

export const getActiveOffices = cache(async () => {
  return destinationOfficeRepository.list(true);
});

export const getOpenCorrespondenceCount = cache(async (officeId?: string) => {
  return prisma.correspondence.count({
    where: {
      ...officeWhere(officeId),
      status: { in: OPEN_STATUSES },
    },
  });
});
