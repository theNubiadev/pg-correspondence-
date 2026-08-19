"use client";

import { useRouter } from "next/navigation";
import { Search } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { CORRESPONDENCE_STATUSES, STATUS_META } from "@/lib/constants";
import { useFilterParams } from "@/hooks/use-filter-params";

type OfficeOption = { id: string; officeName: string };

export function RegisterToolbar({
  total,
  offices,
  hideOfficeFilter = false,
}: {
  total: number;
  offices: OfficeOption[];
  hideOfficeFilter?: boolean;
}) {
  const router = useRouter();
  const { get, setParams } = useFilterParams();

  return (
    <div className="surface space-y-4 p-4">
      <form
        className="flex flex-wrap items-end gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          setParams({
            q: String(data.get("q") ?? ""),
            status: String(data.get("status") ?? ""),
            destinationOfficeId: String(data.get("destinationOfficeId") ?? ""),
            page: "1",
          });
        }}
      >
        <div className="min-w-[14rem] flex-1 space-y-1">
          <label htmlFor="q" className="text-xs font-medium">
            Search
          </label>
          <div className="relative">
            <Search className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />
            <Input
              id="q"
              name="q"
              defaultValue={get("q") ?? ""}
              placeholder="Reference, student, matric, subject…"
              className="pl-9"
            />
          </div>
        </div>

        <div className="space-y-1">
          <label htmlFor="status" className="text-xs font-medium">
            Status
          </label>
          <select
            id="status"
            name="status"
            defaultValue={get("status") ?? ""}
            className="border-input bg-background h-9 min-w-[10rem] rounded-md border px-3 text-sm"
          >
            <option value="">All statuses</option>
            {CORRESPONDENCE_STATUSES.map((status) => (
              <option key={status} value={status}>
                {STATUS_META[status].label}
              </option>
            ))}
          </select>
        </div>

        {hideOfficeFilter ? null : (
          <div className="space-y-1">
            <label htmlFor="destinationOfficeId" className="text-xs font-medium">
              Destination
            </label>
            <select
              id="destinationOfficeId"
              name="destinationOfficeId"
              defaultValue={get("destinationOfficeId") ?? ""}
              className="border-input bg-background h-9 min-w-[12rem] rounded-md border px-3 text-sm"
            >
              <option value="">All offices</option>
              {offices.map((office) => (
                <option key={office.id} value={office.id}>
                  {office.officeName}
                </option>
              ))}
            </select>
          </div>
        )}

        <Button type="submit">Apply</Button>
        <Button
          type="button"
          variant="ghost"
          onClick={() => router.push("/correspondence")}
        >
          Clear
        </Button>
      </form>

      <p className="text-muted-foreground text-sm">{total} record(s) found</p>
    </div>
  );
}
