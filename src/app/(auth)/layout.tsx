import { BookOpenCheck, FileSearch, ShieldCheck } from "lucide-react";

import { Crest } from "@/components/brand/crest";
import { ORG_MOTTO, ORG_NAME, ORG_SHORT_NAME } from "@/lib/constants";

const ASSURANCES = [
  {
    icon: BookOpenCheck,
    title: "Nothing is written in a notebook",
    body: "Every letter that comes through the registry is logged the moment it arrives and given its own reference number.",
  },
  {
    icon: FileSearch,
    title: "You can always find a document",
    body: "Search by reference number, name, matric number or subject and see exactly whose desk it is on today.",
  },
  {
    icon: ShieldCheck,
    title: "Every movement is recorded",
    body: "Who touched a file, when, and what they said about it is kept permanently and cannot be quietly edited.",
  },
];

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="grid min-h-svh md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:grid-cols-[minmax(0,1.08fr)_minmax(0,1fr)]">
      {/* Brand panel: tablets + laptops. Phones keep the form first. */}
      <aside className="bg-brand-indigo relative hidden overflow-hidden md:flex md:flex-col md:justify-between md:gap-6 md:p-7 lg:gap-8 lg:p-10 xl:p-12">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.16]"
          style={{
            backgroundImage:
              "radial-gradient(32rem 20rem at 80% 0%, var(--color-brand-gold), transparent 65%), radial-gradient(28rem 22rem at 0% 100%, var(--color-brand-violet), transparent 60%)",
          }}
        />

        <div className="relative flex min-h-0 flex-1 flex-col gap-5 text-white lg:gap-7">
          <div className="flex items-center gap-4 lg:gap-5 xl:gap-6">
            <div className="shrink-0 rounded-2xl bg-white/95 p-3 shadow-xl lg:rounded-3xl lg:p-3.5 xl:p-4">
              <Crest
                size="lg"
                className="h-16 w-auto lg:h-24 xl:h-28"
                priority
              />
            </div>
            <div className="min-w-0 space-y-1">
              <p className="font-sans text-2xl leading-[1.05] font-semibold tracking-[-0.02em] text-balance lg:text-4xl xl:text-5xl">
                {ORG_SHORT_NAME}
              </p>
              <p className="text-sm text-white/70 lg:text-lg xl:text-xl">
                University of Ibadan
              </p>
            </div>
          </div>

          <div className="max-w-lg space-y-5 lg:space-y-7">
            <div className="space-y-2.5 lg:space-y-3.5">
              <h1 className="font-sans text-2xl leading-[1.15] font-semibold text-balance lg:text-3xl xl:text-4xl">
                The registry book, finally in one place everyone can see.
              </h1>
              <p className="text-sm leading-relaxed text-white/75 lg:text-base">
                This is the official correspondence register of the Postgraduate
                College. It replaces the hand-written book used to record
                incoming letters from students and staff.
              </p>
            </div>

            <ul className="space-y-3.5 lg:space-y-5">
              {ASSURANCES.map((item) => (
                <li key={item.title} className="flex gap-3 lg:gap-4">
                  <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-white/10 ring-1 ring-white/15 lg:size-9 lg:rounded-xl">
                    <item.icon
                      className="size-4 text-white lg:size-4.5"
                      aria-hidden="true"
                    />
                  </span>
                  <div className="min-w-0 space-y-0.5 lg:space-y-1">
                    <p className="text-sm font-semibold">{item.title}</p>
                    {/* Full copy on laptop+; tablets keep the list compact */}
                    <p className="hidden text-sm leading-relaxed text-white/65 lg:block">
                      {item.body}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <p className="relative shrink-0 font-sans text-xs text-white/45 italic lg:text-sm">
          {ORG_MOTTO} — to think straight is the fount of knowledge.
        </p>
      </aside>

      {/* Form column: top-aligned on phones (less empty bottom), centered from tablet up */}
      <main className="brand-wash flex min-h-svh flex-col items-center px-4 pt-5 pb-4 sm:px-6 md:justify-center md:px-7 md:py-6 lg:px-10 lg:py-8">
        <div className="flex w-full max-w-[24rem] flex-col lg:max-w-[26rem]">
          <div className="mb-4 flex flex-col items-center gap-2.5 text-center sm:mb-5 md:hidden">
            <Crest size="md" className="h-16 w-auto sm:h-20" priority />
            <div className="space-y-0.5">
              <p className="font-sans text-xl leading-tight font-semibold sm:text-2xl">
                {ORG_SHORT_NAME}
              </p>
              <p className="text-muted-foreground text-xs sm:text-sm">
                University of Ibadan
              </p>
            </div>
          </div>

          {children}

          <p className="text-muted-foreground mt-4 text-center text-[0.6875rem] leading-relaxed sm:mt-5 sm:text-xs">
            {ORG_NAME}
            <br />
            For access or difficulty signing in, contact the ICT unit of the
            Postgraduate College.
          </p>
        </div>
      </main>
    </div>
  );
}
