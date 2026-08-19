import type { Metadata } from "next";
import Link from "next/link";

import { PageBody, PageHeader } from "@/components/layout/page-header";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { requireAdminPage } from "@/lib/auth/guards";
import { formatDateTime } from "@/lib/format";
import { getAuditLogs } from "@/server/queries/audit";

export const metadata: Metadata = {
  title: "Audit logs",
};

export default async function AuditTrailPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  await requireAdminPage("/audit-trail");
  const params = await searchParams;
  const page = Number(params.page ?? "1") || 1;
  const result = await getAuditLogs(page);

  return (
    <>
      <PageHeader
        title="Audit logs"
        description="Permanent record of actions taken in the system."
        breadcrumbs={[
          { label: "Overview", href: "/dashboard" },
          { label: "Audit logs" },
        ]}
      />
      <PageBody>
        <div className="surface overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>When</TableHead>
                <TableHead>User</TableHead>
                <TableHead>Action</TableHead>
                <TableHead>Module</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {result.items.map((entry) => (
                <TableRow key={entry.id}>
                  <TableCell className="text-xs">
                    {formatDateTime(entry.createdAt)}
                  </TableCell>
                  <TableCell className="text-sm">
                    {entry.user?.fullName ?? "System"}
                  </TableCell>
                  <TableCell className="font-mono text-xs">{entry.action}</TableCell>
                  <TableCell className="text-sm">{entry.module}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        <div className="mt-4 flex items-center justify-between text-sm">
          <span className="text-muted-foreground">
            Page {result.page} of {Math.max(result.pageCount, 1)} ({result.total} entries)
          </span>
          <div className="flex gap-2">
            {result.page > 1 ? (
              <Link href={`/audit-trail?page=${result.page - 1}`} className="text-primary">
                Previous
              </Link>
            ) : null}
            {result.page < result.pageCount ? (
              <Link href={`/audit-trail?page=${result.page + 1}`} className="text-primary">
                Next
              </Link>
            ) : null}
          </div>
        </div>
      </PageBody>
    </>
  );
}
