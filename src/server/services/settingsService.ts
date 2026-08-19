import "server-only";

import type { OfficeStatus } from "@prisma/client";

import { recordAudit } from "@/lib/audit";
import { prisma } from "@/lib/prisma";
import { destinationOfficeRepository } from "@/server/repositories/destinationOfficeRepository";
import {
  settingsRepository,
  type AppSettings,
} from "@/server/repositories/settingsRepository";

export const settingsService = {
  getSettings() {
    return settingsRepository.getAll();
  },

  async saveSettings(settings: Partial<AppSettings>, userId: string) {
    await settingsRepository.upsertMany(settings);
    if (settings.referencePrefix) {
      await prisma.referenceCounter.updateMany({
        data: { prefix: settings.referencePrefix },
      });
    }
    await recordAudit({
      userId,
      action: "UPDATE_SETTINGS",
      module: "settings",
    });
  },

  listOffices(activeOnly = false) {
    return destinationOfficeRepository.list(activeOnly);
  },

  async createOffice(officeName: string, userId: string) {
    const office = await destinationOfficeRepository.create({
      officeName: officeName.trim(),
      status: "ACTIVE",
    });
    await recordAudit({
      userId,
      action: "CREATE_DESTINATION_OFFICE",
      module: "settings",
    });
    return office;
  },

  async updateOffice(
    id: string,
    data: { officeName?: string; status?: OfficeStatus },
    userId: string,
  ) {
    const office = await destinationOfficeRepository.update(id, {
      ...(data.officeName ? { officeName: data.officeName.trim() } : {}),
      ...(data.status ? { status: data.status } : {}),
    });
    await recordAudit({
      userId,
      action: "UPDATE_DESTINATION_OFFICE",
      module: "settings",
    });
    return office;
  },
};
