import "server-only";

import type { CorrespondenceStatus } from "@prisma/client";

import { recordAudit } from "@/lib/audit";
import { canEnterKiv, nextStatus, STATUS_META } from "@/lib/constants";
import { prisma } from "@/lib/prisma";
import { allocateReference } from "@/lib/reference";
import {
  correspondenceRepository,
  type CorrespondenceSearchParams,
} from "@/server/repositories/correspondenceRepository";
import { notificationService } from "@/server/services/notificationService";

export type CreateCorrespondenceInput = {
  studentName: string;
  matricNumber: string;
  faculty: string;
  department: string;
  staffId: string | null;
  phoneNumber: string;
  subject: string;
  remarks?: string | null;
  dateReceived: Date;
  status: CorrespondenceStatus;
  createdById: string;
};

export type UpdateCorrespondenceInput = {
  studentName: string;
  matricNumber: string;
  faculty: string;
  department: string;
  staffId: string | null;
  phoneNumber: string;
  subject: string;
  remarks?: string | null;
  dateReceived: Date;
  dateSentToOffice?: Date | null;
  destinationOfficeId?: string | null;
};

export type DispatchCorrespondenceInput = {
  destinationOfficeId?: string;
  customDestination?: string;
  dateSentToOffice: Date;
};

export const correspondenceService = {
  search(params: CorrespondenceSearchParams) {
    return correspondenceRepository.search(params);
  },

  getById(id: string) {
    return correspondenceRepository.findById(id);
  },

  async create(input: CreateCorrespondenceInput) {
    const year = input.dateReceived.getFullYear();

    const record = await prisma.$transaction(async (tx) => {
      const { sequence, reference } = await allocateReference(tx, year);

      const created = await tx.correspondence.create({
        data: {
          referenceNumber: reference,
          sequence,
          year,
          applicantType: "STUDENT",
          studentName: input.studentName,
          matricNumber: input.matricNumber,
          faculty: input.faculty,
          department: input.department,
          staffId: input.staffId,
          phoneNumber: input.phoneNumber,
          subject: input.subject,
          remarks: input.remarks ?? null,
          dateReceived: input.dateReceived,
          dateSentToOffice: null,
          destinationOfficeId: null,
          status: input.status,
          createdById: input.createdById,
        },
        include: {
          destinationOffice: { select: { id: true, officeName: true } },
          createdBy: { select: { id: true, fullName: true } },
        },
      });

      await recordAudit({
        userId: input.createdById,
        action: "CREATE_CORRESPONDENCE",
        module: "correspondence",
        tx,
      });

      return created;
    });

    return record;
  },

  async update(
    id: string,
    input: UpdateCorrespondenceInput,
    userId: string,
  ) {
    const data: Parameters<typeof correspondenceRepository.update>[1] = {
      applicantType: "STUDENT",
      studentName: input.studentName,
      matricNumber: input.matricNumber,
      faculty: input.faculty,
      department: input.department,
      staffId: input.staffId,
      phoneNumber: input.phoneNumber,
      subject: input.subject,
      dateReceived: input.dateReceived,
    };

    if (input.remarks !== undefined) {
      data.remarks = input.remarks;
    }
    if (input.dateSentToOffice !== undefined) {
      data.dateSentToOffice = input.dateSentToOffice;
    }
    if (input.destinationOfficeId !== undefined) {
      data.destinationOffice = input.destinationOfficeId
        ? { connect: { id: input.destinationOfficeId } }
        : { disconnect: true };
    }

    const record = await correspondenceRepository.update(id, data);

    await recordAudit({
      userId,
      action: "UPDATE_CORRESPONDENCE",
      module: "correspondence",
    });

    return record;
  },

  /**
   * Advance one step in the workflow.
   * Moving to DISPATCHED requires the dispatch action (routing fields).
   * KIV letters must be resumed first.
   */
  async advanceStatus(id: string, userId: string) {
    const current = await correspondenceRepository.findById(id);
    if (!current) {
      throw new Error("Correspondence not found.");
    }

    if (current.status === "KIV") {
      throw new Error(
        "This letter is on Keep in view. Resume it before advancing.",
      );
    }

    const upcoming = nextStatus(current.status);
    if (!upcoming) {
      throw new Error("This correspondence is already closed.");
    }

    if (upcoming === "DISPATCHED") {
      throw new Error("DISPATCH_REQUIRED");
    }

    return this.updateStatus(id, upcoming, userId);
  },

  /** Park an open letter as Keep in view. */
  async parkAsKiv(id: string, userId: string) {
    const current = await correspondenceRepository.findById(id);
    if (!current) {
      throw new Error("Correspondence not found.");
    }
    if (!canEnterKiv(current.status)) {
      throw new Error(
        current.status === "KIV"
          ? "This letter is already on Keep in view."
          : "Closed correspondence cannot be kept in view.",
      );
    }
    return this.updateStatus(id, "KIV", userId);
  },

  /** Resume a KIV letter to the status it had before parking. */
  async resumeFromKiv(id: string, userId: string) {
    const current = await correspondenceRepository.findById(id);
    if (!current) {
      throw new Error("Correspondence not found.");
    }
    if (current.status !== "KIV") {
      throw new Error("This letter is not on Keep in view.");
    }
    const resumeTo =
      current.statusBeforeKiv && current.statusBeforeKiv !== "KIV"
        ? current.statusBeforeKiv
        : "RECEIVED";
    return this.updateStatus(id, resumeTo, userId);
  },

  async dispatch(
    id: string,
    input: DispatchCorrespondenceInput,
    userId: string,
  ) {
    const current = await correspondenceRepository.findById(id);
    if (!current) {
      throw new Error("Correspondence not found.");
    }
    if (current.status === "CLOSED") {
      throw new Error("Closed correspondence cannot be dispatched.");
    }
    if (current.status === "DISPATCHED") {
      throw new Error("This correspondence is already dispatched.");
    }

    const destinationOfficeId = await resolveDestinationOfficeId(input);

    const record = await correspondenceRepository.update(id, {
      status: "DISPATCHED",
      statusBeforeKiv: null,
      dateSentToOffice: input.dateSentToOffice,
      destinationOffice: { connect: { id: destinationOfficeId } },
    });

    await recordAudit({
      userId,
      action: "DISPATCH_CORRESPONDENCE",
      module: "correspondence",
    });

    await notificationService.notifyDirected(record.id);
    return record;
  },

  async updateStatus(
    id: string,
    status: CorrespondenceStatus,
    userId: string,
    remarks?: string | null,
  ) {
    const current = await correspondenceRepository.findById(id);
    if (!current) {
      throw new Error("Correspondence not found.");
    }

    if (status === "KIV") {
      if (!canEnterKiv(current.status)) {
        throw new Error(
          current.status === "KIV"
            ? "This letter is already on Keep in view."
            : "Closed correspondence cannot be kept in view.",
        );
      }
    }

    if (status === "DISPATCHED" && !current.destinationOfficeId) {
      throw new Error("DISPATCH_REQUIRED");
    }

    const patch: Parameters<typeof correspondenceRepository.update>[1] = {
      status,
    };

    if (status === "KIV") {
      patch.statusBeforeKiv = current.status;
    } else {
      patch.statusBeforeKiv = null;
    }

    if (status === "DISPATCHED" && !current.dateSentToOffice) {
      patch.dateSentToOffice = new Date();
    }

    if (status === "CLOSED") {
      patch.dateClosed = current.dateClosed ?? new Date();
      patch.statusBeforeKiv = null;
    } else if (current.status === "CLOSED") {
      patch.dateClosed = null;
    }

    if (remarks !== undefined) {
      patch.remarks = remarks;
    }

    const record = await correspondenceRepository.update(id, patch);

    await recordAudit({
      userId,
      action: status === "KIV" ? "PARK_KIV" : "CHANGE_STATUS",
      module: "correspondence",
    });

    if (
      status === "DISPATCHED" &&
      current.status !== "DISPATCHED" &&
      record.destinationOfficeId
    ) {
      await notificationService.notifyDirected(record.id);
    }

    return record;
  },

  async updateRemarks(
    id: string,
    remarks: string | null,
    userId: string,
  ) {
    const record = await correspondenceRepository.update(id, { remarks });

    await recordAudit({
      userId,
      action: "UPDATE_REMARKS",
      module: "correspondence",
    });

    return record;
  },

  async delete(id: string, userId: string) {
    await correspondenceRepository.delete(id);
    await recordAudit({
      userId,
      action: "DELETE",
      module: "correspondence",
    });
  },

  statusLabel(status: CorrespondenceStatus) {
    return STATUS_META[status].label;
  },
};

async function resolveDestinationOfficeId(
  input: DispatchCorrespondenceInput,
): Promise<string> {
  const listedId = input.destinationOfficeId?.trim();
  if (listedId) return listedId;

  const customName = input.customDestination?.trim();
  if (!customName) {
    throw new Error("Choose a destination unit or type one outside the college.");
  }

  const existing = await prisma.destinationOffice.findFirst({
    where: { officeName: customName },
    select: { id: true },
  });
  if (existing) {
    await prisma.destinationOffice.update({
      where: { id: existing.id },
      data: { status: "ACTIVE" },
    });
    return existing.id;
  }

  const created = await prisma.destinationOffice.create({
    data: { officeName: customName, status: "ACTIVE" },
    select: { id: true },
  });
  return created.id;
}
