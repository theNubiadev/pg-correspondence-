import "server-only";

import { prisma } from "@/lib/prisma";
import { DEFAULT_PAGE_SIZE } from "@/lib/constants";

export const auditRepository = {
  async list(params: { page?: number; pageSize?: number } = {}) {
    const page = Math.max(1, params.page ?? 1);
    const pageSize = params.pageSize ?? DEFAULT_PAGE_SIZE;
    const skip = (page - 1) * pageSize;

    const [items, total] = await prisma.$transaction([
      prisma.auditLog.findMany({
        orderBy: { createdAt: "desc" },
        skip,
        take: pageSize,
        include: {
          user: { select: { id: true, fullName: true, email: true } },
        },
      }),
      prisma.auditLog.count(),
    ]);

    return { items, total, page, pageSize, pageCount: Math.ceil(total / pageSize) };
  },

  async create(data: {
    userId?: string | null;
    action: string;
    module: string;
  }) {
    return prisma.auditLog.create({ data });
  },
};
