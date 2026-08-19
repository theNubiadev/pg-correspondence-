import { z } from "zod";

import { CORRESPONDENCE_STATUSES, CREATE_STATUSES } from "@/lib/constants";
import { REGISTER_VIEW_KEYS } from "@/lib/register-views";

export const statusSchema = z.enum(
  CORRESPONDENCE_STATUSES as [string, ...string[]],
);

export const createStatusSchema = z.enum(
  CREATE_STATUSES as [string, ...string[]],
);

const applicantFields = z.object({
  studentName: z.string().trim().min(3, "Enter the full name").max(160),
  // Phone is no longer collected on the log form; keep optional for older rows.
  phoneNumber: z.preprocess(
    (value) => (value === "" || value === undefined || value === null ? "" : value),
    z.string().trim().max(32).optional().default(""),
  ),
  subject: z
    .string()
    .trim()
    .min(5, "Give the correspondence a clear subject")
    .max(500),
  matricNumber: z.string().trim().max(32).optional().default(""),
  faculty: z.string().trim().max(120).optional().default(""),
  department: z.string().trim().max(120).optional().default(""),
  staffId: z.preprocess(
    (value) => (value === "" || value === undefined ? null : value),
    z.string().trim().max(64).nullable().optional(),
  ),
  remarks: z
    .string()
    .trim()
    .max(5000, "Remarks are too long")
    .optional()
    .nullable(),
  dateReceived: z.coerce
    .date({ invalid_type_error: "Choose the date it was received" })
    .max(
      new Date(Date.now() + 24 * 60 * 60 * 1000),
      "The received date cannot be in the future",
    ),
});

function checkSentAfterReceived(
  values: { dateReceived: Date; dateSentToOffice: Date | null },
  ctx: z.RefinementCtx,
) {
  if (
    values.dateSentToOffice &&
    values.dateSentToOffice < values.dateReceived
  ) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["dateSentToOffice"],
      message: "It cannot leave before the date it was received",
    });
  }
}

/** First log: applicant details + date received + status. No routing yet. */
export const createCorrespondenceSchema = applicantFields.extend({
  status: createStatusSchema.default("RECEIVED"),
});

/** Edit applicant details (routing is handled on dispatch). */
export const updateCorrespondenceSchema = applicantFields.extend({
  id: z.string().min(1),
  dateSentToOffice: z.preprocess(
    (value) => (value === "" || value === undefined ? null : value),
    z.coerce
      .date({ invalid_type_error: "Choose a valid date" })
      .nullable(),
  ),
  destinationOfficeId: z.preprocess(
    (value) => (value === "" || value === undefined ? null : value),
    z.string().min(1).nullable().optional(),
  ),
});

/** Routing step when moving to Dispatched. */
export const dispatchCorrespondenceSchema = z
  .object({
    id: z.string().min(1),
    destinationOfficeId: z.preprocess(
      (value) => (value === "" || value === undefined || value === "__other__" ? "" : value),
      z.string().optional().default(""),
    ),
    customDestination: z.preprocess(
      (value) => (value === "" || value === undefined ? "" : value),
      z.string().trim().max(160).optional().default(""),
    ),
    dateSentToOffice: z.coerce.date({
      invalid_type_error: "Choose the date leaving the office",
    }),
    dateReceived: z.coerce.date().optional(),
  })
  .superRefine((values, ctx) => {
    const hasListed = Boolean(values.destinationOfficeId?.trim());
    const hasCustom = Boolean(values.customDestination?.trim());
    if (!hasListed && !hasCustom) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["destinationOfficeId"],
        message: "Choose a destination unit or type one outside the college",
      });
    }
    if (values.dateReceived) {
      checkSentAfterReceived(
        {
          dateReceived: values.dateReceived,
          dateSentToOffice: values.dateSentToOffice,
        },
        ctx,
      );
    }
  });

export const statusUpdateSchema = z.object({
  id: z.string().min(1),
  status: statusSchema,
  remarks: z
    .string()
    .trim()
    .max(5000, "Remarks are too long")
    .optional()
    .nullable(),
});

export const remarksUpdateSchema = z.object({
  id: z.string().min(1),
  remarks: z
    .string()
    .trim()
    .max(5000, "Remarks are too long")
    .optional()
    .nullable(),
});

export const registerFilterSchema = z.object({
  q: z.string().trim().max(160).optional(),
  status: statusSchema.optional(),
  view: z.enum(REGISTER_VIEW_KEYS).optional(),
  destinationOfficeId: z.string().optional(),
  faculty: z.string().trim().optional(),
  department: z.string().trim().optional(),
  from: z.coerce.date().optional(),
  to: z.coerce.date().optional(),
  sort: z
    .enum(["dateReceived", "referenceNumber", "studentName", "status", "createdAt"])
    .optional()
    .default("dateReceived"),
  dir: z.enum(["asc", "desc"]).optional().default("desc"),
  page: z.coerce.number().int().min(1).optional().default(1),
  perPage: z.coerce.number().int().min(5).max(200).optional().default(25),
});

export type RegisterFilters = z.infer<typeof registerFilterSchema>;

export function parseRegisterFilters(
  params: Record<string, string | string[] | undefined>,
): RegisterFilters {
  const parsed = registerFilterSchema.safeParse(params);
  if (parsed.success) return parsed.data;
  return registerFilterSchema.parse({});
}
