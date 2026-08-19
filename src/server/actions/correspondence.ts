"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { CorrespondenceStatus } from "@prisma/client";

import {
  assertCorrespondenceAccess,
  requireCreateAccess,
  requireRegisterAccess,
  requireSystemAdmin,
} from "@/lib/auth/guards";
import {
  createCorrespondenceSchema,
  dispatchCorrespondenceSchema,
  statusUpdateSchema,
  updateCorrespondenceSchema,
} from "@/lib/validations/correspondence";
import { correspondenceService } from "@/server/services/correspondenceService";
import {
  actionError,
  actionErrorFromZod,
  actionSuccess,
  formToObject,
  toActionError,
  type ActionState,
} from "@/server/actions/types";

export async function createCorrespondenceAction(
  _prev: ActionState<{ id: string }>,
  formData: FormData,
): Promise<ActionState<{ id: string; referenceNumber: string }>> {
  let createdId: string | null = null;

  try {
    const user = await requireCreateAccess();
    const parsed = createCorrespondenceSchema.safeParse(formToObject(formData));
    if (!parsed.success) return actionErrorFromZod(parsed.error);

    const record = await correspondenceService.create({
      studentName: parsed.data.studentName,
      matricNumber: parsed.data.matricNumber ?? "",
      faculty: parsed.data.faculty ?? "",
      department: parsed.data.department ?? "",
      staffId: parsed.data.staffId ?? null,
      phoneNumber: parsed.data.phoneNumber || "",
      subject: parsed.data.subject,
      remarks: parsed.data.remarks ?? null,
      dateReceived: parsed.data.dateReceived,
      status: parsed.data.status as CorrespondenceStatus,
      createdById: user.id,
    });

    createdId = record.id;
    revalidatePath("/correspondence");
    revalidatePath("/dashboard");

    redirect(`/dashboard?logged=${encodeURIComponent(record.referenceNumber)}`);
  } catch (error) {
    if (createdId) {
      return actionSuccess("Correspondence logged.", {
        id: createdId,
        referenceNumber: "",
      });
    }
    return toActionError(error);
  }
}

export async function updateCorrespondenceAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    const user = await requireRegisterAccess();
    const parsed = updateCorrespondenceSchema.safeParse(formToObject(formData));
    if (!parsed.success) return actionErrorFromZod(parsed.error);

    const { id, ...data } = parsed.data;
    await correspondenceService.update(
      id,
      {
        studentName: data.studentName,
        matricNumber: data.matricNumber ?? "",
        faculty: data.faculty ?? "",
        department: data.department ?? "",
        staffId: data.staffId ?? null,
        phoneNumber: data.phoneNumber || "",
        subject: data.subject,
        remarks: data.remarks ?? null,
        dateReceived: data.dateReceived,
        dateSentToOffice: data.dateSentToOffice,
        destinationOfficeId: data.destinationOfficeId ?? null,
      },
      user.id,
    );

    revalidatePath("/correspondence");
    revalidatePath(`/correspondence/${id}`);
    revalidatePath("/dashboard");
    return actionSuccess("Correspondence updated.");
  } catch (error) {
    return toActionError(error);
  }
}

export async function advanceStatusAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    const user = await requireRegisterAccess();
    const id = String(formData.get("id") ?? "");
    if (!id) return actionError("Correspondence not found.");

    const existing = await correspondenceService.getById(id);
    if (!existing) return actionError("Correspondence not found.");
    assertCorrespondenceAccess(user, existing.destinationOfficeId);

    try {
      await correspondenceService.advanceStatus(id, user.id);
    } catch (error) {
      if (error instanceof Error && error.message === "DISPATCH_REQUIRED") {
        redirect(`/correspondence/${id}/dispatch`);
      }
      throw error;
    }

    revalidatePath("/correspondence");
    revalidatePath(`/correspondence/${id}`);
    revalidatePath("/dashboard");
    redirect("/dashboard");
  } catch (error) {
    return toActionError(error);
  }
}

export async function dispatchCorrespondenceAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  let dispatchedId: string | null = null;

  try {
    const user = await requireCreateAccess();
    const parsed = dispatchCorrespondenceSchema.safeParse(formToObject(formData));
    if (!parsed.success) return actionErrorFromZod(parsed.error);

    const existing = await correspondenceService.getById(parsed.data.id);
    if (!existing) return actionError("Correspondence not found.");

    await correspondenceService.dispatch(
      parsed.data.id,
      {
        destinationOfficeId: parsed.data.destinationOfficeId || undefined,
        customDestination: parsed.data.customDestination || undefined,
        dateSentToOffice: parsed.data.dateSentToOffice,
      },
      user.id,
    );

    dispatchedId = parsed.data.id;
    revalidatePath("/correspondence");
    revalidatePath(`/correspondence/${parsed.data.id}`);
    revalidatePath("/dashboard");
    redirect("/dashboard?dispatched=1");
  } catch (error) {
    if (dispatchedId) {
      return actionSuccess("Correspondence dispatched.");
    }
    return toActionError(error);
  }
}

export async function updateStatusAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    const user = await requireRegisterAccess();
    const parsed = statusUpdateSchema.safeParse(formToObject(formData));
    if (!parsed.success) return actionErrorFromZod(parsed.error);

    const existing = await correspondenceService.getById(parsed.data.id);
    if (!existing) {
      return actionError("Correspondence not found.");
    }
    assertCorrespondenceAccess(user, existing.destinationOfficeId);

    if (parsed.data.status === "DISPATCHED" && !existing.destinationOfficeId) {
      redirect(`/correspondence/${parsed.data.id}/dispatch`);
    }

    try {
      await correspondenceService.updateStatus(
        parsed.data.id,
        parsed.data.status as CorrespondenceStatus,
        user.id,
        parsed.data.remarks,
      );
    } catch (error) {
      if (error instanceof Error && error.message === "DISPATCH_REQUIRED") {
        redirect(`/correspondence/${parsed.data.id}/dispatch`);
      }
      throw error;
    }

    revalidatePath("/correspondence");
    revalidatePath(`/correspondence/${parsed.data.id}`);
    revalidatePath("/dashboard");

    if (parsed.data.status === "CLOSED") {
      redirect("/dashboard?closed=1");
    }

    return actionSuccess("Status updated.");
  } catch (error) {
    return toActionError(error);
  }
}

export async function parkAsKivAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    const user = await requireRegisterAccess();
    const id = String(formData.get("id") ?? "");
    if (!id) return actionError("Correspondence not found.");

    const existing = await correspondenceService.getById(id);
    if (!existing) return actionError("Correspondence not found.");
    assertCorrespondenceAccess(user, existing.destinationOfficeId);

    await correspondenceService.parkAsKiv(id, user.id);

    revalidatePath("/correspondence");
    revalidatePath(`/correspondence/${id}`);
    revalidatePath("/dashboard");
    return actionSuccess("Moved to Keep in view.");
  } catch (error) {
    return toActionError(error);
  }
}

export async function resumeFromKivAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    const user = await requireRegisterAccess();
    const id = String(formData.get("id") ?? "");
    if (!id) return actionError("Correspondence not found.");

    const existing = await correspondenceService.getById(id);
    if (!existing) return actionError("Correspondence not found.");
    assertCorrespondenceAccess(user, existing.destinationOfficeId);

    await correspondenceService.resumeFromKiv(id, user.id);

    revalidatePath("/correspondence");
    revalidatePath(`/correspondence/${id}`);
    revalidatePath("/dashboard");
    return actionSuccess("Resumed from Keep in view.");
  } catch (error) {
    return toActionError(error);
  }
}

export async function deleteCorrespondenceAction(id: string): Promise<ActionState> {
  try {
    const user = await requireSystemAdmin();
    await correspondenceService.delete(id, user.id);
    revalidatePath("/correspondence");
    revalidatePath("/dashboard");
    return actionSuccess("Correspondence deleted.");
  } catch (error) {
    return toActionError(error);
  }
}
