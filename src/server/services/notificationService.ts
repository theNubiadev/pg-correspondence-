import "server-only";

import type { NotificationType } from "@prisma/client";

import { OVERDUE_AFTER_DAYS } from "@/lib/constants";
import { sendMail } from "@/lib/mail";
import { prisma } from "@/lib/prisma";

const REMINDER_DEBOUNCE_MS = 24 * 60 * 60 * 1000;

function overdueCutoff(): Date {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - OVERDUE_AFTER_DAYS);
  return d;
}

async function unitStaff(officeId: string | null | undefined) {
  if (!officeId) return [];
  return prisma.user.findMany({
    where: {
      role: "DEPARTMENT_STAFF",
      status: "ACTIVE",
      destinationOfficeId: officeId,
    },
    select: { id: true, email: true, fullName: true },
  });
}

async function createForUsers(input: {
  users: { id: string; email: string; fullName: string }[];
  type: NotificationType;
  title: string;
  body: string;
  correspondenceId: string;
  emailSubject?: string;
}) {
  if (!input.users.length) return 0;

  await prisma.notification.createMany({
    data: input.users.map((user) => ({
      userId: user.id,
      type: input.type,
      title: input.title,
      body: input.body,
      correspondenceId: input.correspondenceId,
    })),
  });

  await Promise.all(
    input.users.map((user) =>
      sendMail({
        to: user.email,
        subject: input.emailSubject ?? input.title,
        text: `Dear ${user.fullName},\n\n${input.body}\n\n— PG School Correspondence Register`,
      }),
    ),
  );

  return input.users.length;
}

export const notificationService = {
  async listForUser(userId: string, take = 20) {
    return prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take,
      include: {
        correspondence: {
          select: {
            id: true,
            referenceNumber: true,
            studentName: true,
            status: true,
          },
        },
      },
    });
  },

  async unreadCount(userId: string) {
    return prisma.notification.count({
      where: { userId, readAt: null },
    });
  },

  async markRead(userId: string, id: string) {
    await prisma.notification.updateMany({
      where: { id, userId, readAt: null },
      data: { readAt: new Date() },
    });
  },

  async markAllRead(userId: string) {
    await prisma.notification.updateMany({
      where: { userId, readAt: null },
      data: { readAt: new Date() },
    });
  },

  /**
   * When Provost directs a letter to a unit, every active officer of that unit
   * gets an internal alert (and email if SMTP is configured).
   */
  async notifyDirected(correspondenceId: string) {
    const letter = await prisma.correspondence.findUnique({
      where: { id: correspondenceId },
      select: {
        id: true,
        referenceNumber: true,
        studentName: true,
        subject: true,
        applicantType: true,
        destinationOfficeId: true,
        destinationOffice: { select: { officeName: true } },
      },
    });
    if (!letter?.destinationOfficeId || !letter.destinationOffice) return 0;

    const users = await unitStaff(letter.destinationOfficeId);
    const title = `${letter.referenceNumber} directed to ${letter.destinationOffice.officeName}`;
    const body = `A letter for ${letter.studentName} has been dispatched to your unit.\n\nSubject: ${letter.subject}\nOpen it in the register and update the status when you begin work.`;

    return createForUsers({
      users,
      type: "DIRECTED",
      title,
      body,
      correspondenceId: letter.id,
      emailSubject: `[PG Register] ${title}`,
    });
  },

  /**
   * Reminds unit staff about open letters that have sat longer than the working
   * turnaround. Idempotent: one reminder per user per letter per 24 hours.
   */
  async sweepUnattendedReminders(officeId?: string) {
    const stale = overdueCutoff();
    const since = new Date(Date.now() - REMINDER_DEBOUNCE_MS);

    const letters = await prisma.correspondence.findMany({
      where: {
        status: { in: ["DISPATCHED", "TREATED"] },
        dateReceived: { lt: stale },
        destinationOfficeId: { not: null },
        ...(officeId ? { destinationOfficeId: officeId } : {}),
      },
      select: {
        id: true,
        referenceNumber: true,
        studentName: true,
        subject: true,
        applicantType: true,
        destinationOfficeId: true,
        destinationOffice: { select: { officeName: true } },
        dateReceived: true,
      },
      take: 100,
    });

    let created = 0;

    for (const letter of letters) {
      if (!letter.destinationOfficeId) continue;
      const users = await unitStaff(letter.destinationOfficeId);
      if (!users.length) continue;

      const recent = await prisma.notification.findMany({
        where: {
          correspondenceId: letter.id,
          type: "UNATTENDED_REMINDER",
          userId: { in: users.map((u) => u.id) },
          createdAt: { gte: since },
        },
        select: { userId: true },
      });
      const already = new Set(recent.map((row) => row.userId));
      const recipients = users.filter((user) => !already.has(user.id));
      if (!recipients.length) continue;

      const title = `Unattended: ${letter.referenceNumber}`;
      const officeName = letter.destinationOffice?.officeName ?? "your unit";
      const body = `${letter.referenceNumber} for ${letter.studentName} is still open in ${officeName} and has passed the ${OVERDUE_AFTER_DAYS}-day working turnaround.\n\nSubject: ${letter.subject}\nPlease attend to it or update its status.`;

      created += await createForUsers({
        users: recipients,
        type: "UNATTENDED_REMINDER",
        title,
        body,
        correspondenceId: letter.id,
        emailSubject: `[PG Register] ${title}`,
      });
    }

    return created;
  },
};
