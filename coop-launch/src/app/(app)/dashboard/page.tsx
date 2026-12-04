import { redirect } from "next/navigation";
import { getCurrentUser } from "@/server/auth/session";
import { canManageProgramme } from "@/server/auth/rbac";
import { prisma } from "@/lib/prisma";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { getRegistrationReadiness } from "@/server/registration/readiness";
import { PlanItemToggle } from "@/components/plan-item-toggle";
import { FounderActionCreate } from "@/components/founder-action-create";
import { ensureTodayPlan } from "@/server/programme/daily-plan";
import { plainTaskStatus } from "@/lib/plain-labels";
import { plainFounderActionKind } from "@/lib/founder-action-kind";
import { DutyWorkspaceMap } from "@/components/duty-workspace-map";

export default async function CoordinatorDashboard() {
  const user = await getCurrentUser();
  if (!user) redirect("/");
  if (!canManageProgramme(user)) redirect("/founder");

  const [stages, openActions, plan, readiness, recentAudits, founders] =
    await Promise.all([
      prisma.stage.findMany({
        where: { deletedAt: null },
        orderBy: { weekNumber: "asc" },
        include: {
          gate: { include: { criteria: true, overrides: true } },
          tasks: {
            where: { deletedAt: null },
            orderBy: { title: "asc" },
          },
        },
      }),
      prisma.founderActionRequest.findMany({
        where: { status: "OPEN", deletedAt: null },
        include: { assignee: true },
        take: 8,
      }),
      ensureTodayPlan(user),
      getRegistrationReadiness(),
      prisma.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 6 }),
      prisma.user.findMany({
        where: {
          active: true,
          deletedAt: null,
          role: { in: ["INDUSTRY_FOUNDER", "FOUNDING_MEMBER"] },
        },
        select: { id: true, name: true, email: true },
        orderBy: { name: "asc" },
      }),
    ]);

  const current = stages.find((s) => s.status === "IN_PROGRESS") ?? stages[0];
  const gate = current?.gate;
  const unmet = gate?.criteria.filter((c) => !c.satisfied).length ?? 0;
  const overridden = (gate?.overrides.length ?? 0) > 0;
  const weekTasks =
    current?.tasks.filter((t) => t.status !== "ACHIEVED" && t.status !== "CANCELLED") ??
    [];

  return (
    <div className="space-y-8">
      <header>
        <h1 className="font-[family-name:var(--font-display)] text-3xl text-[var(--brand-dark)]">
          Home
        </h1>
        <p className="mt-1 text-[var(--muted)]">
          Overview page. Day-to-day work is on{" "}
          <Link href="/daily-plan" className="font-medium underline">
            What to do now
          </Link>
          .
        </p>
      </header>

      <section className="rounded-xl border border-[var(--brand)]/30 bg-[var(--surface)] p-5">
        <h2 className="font-[family-name:var(--font-display)] text-xl text-[var(--brand-dark)]">
          Where to go
        </h2>
        <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm">
          <li>
            <Link href="/daily-plan" className="font-medium underline">
              What to do now
            </Link>{" "}
            — main screen: what / how / save result / mark done
          </li>
          <li>
            <Link href="/programme" className="font-medium underline">
              12-week plan
            </Link>{" "}
            — this week&apos;s programme tasks and week checklist
          </li>
          <li>
            Right side of every page — <strong>Your notes</strong> and{" "}
            <strong>App gaps / issues</strong>
          </li>
          <li>
            <Link href="/founder" className="font-medium underline">
              Founder asks
            </Link>{" "}
            — things you asked the founder to do
          </li>
          <li>
            <Link href="/crm" className="font-medium underline">
              Contacts
            </Link>{" "}
            — companies and people (CRM)
          </li>
        </ol>
      </section>

      <DutyWorkspaceMap />

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat
          label="This week"
          value={current ? `Week ${current.weekNumber}` : "—"}
          hint={current?.title}
        />
        <Stat
          label="Week checklist"
          value={overridden ? "Skipped with reason" : unmet === 0 ? "Ready" : `${unmet} left`}
          hint={gate?.title}
        />
        <Stat
          label="Register co-op"
          value={`${readiness.percent}%`}
          hint={readiness.blocked ? "Still missing required items" : "Looking good"}
        />
        <Stat label="Waiting on founder" value={String(openActions.length)} />
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <Panel title="Your tasks today">
          <ul className="space-y-2">
            {plan.items.map((item) => (
              <li
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-3 text-sm"
              >
                <span className={item.done ? "line-through opacity-60" : ""}>
                  {item.title}
                </span>
                <span className="flex items-center gap-2">
                  <span className="text-[var(--muted)]">{item.minutes} min</span>
                  <PlanItemToggle itemId={item.id} done={item.done} />
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-sm">
            <Link href="/daily-plan" className="underline">
              Open full Your tasks page
            </Link>
          </p>
        </Panel>

        <Panel
          title={
            current
              ? `This week’s programme tasks (Week ${current.weekNumber})`
              : "This week’s programme tasks"
          }
        >
          <ul className="space-y-2">
            {weekTasks.map((t) => (
              <li key={t.id} className="flex items-center justify-between gap-2 text-sm">
                <Link href="/programme" className="hover:underline">
                  {t.title}
                </Link>
                <Badge>{plainTaskStatus(t.status)}</Badge>
              </li>
            ))}
            {weekTasks.length === 0 ? (
              <li className="text-sm text-[var(--muted)]">
                All programme tasks for this week are finished. Check the week checklist in{" "}
                <Link href="/programme" className="underline">
                  12-week plan
                </Link>
                .
              </li>
            ) : null}
          </ul>
          <p className="mt-3 text-sm">
            <Link href="/programme" className="underline">
              Go to 12-week plan to mark them done
            </Link>
          </p>
        </Panel>

        <Panel title="Waiting on the founder">
          <ul className="space-y-3">
            {openActions.map((a) => (
              <li key={a.id} className="text-sm">
                <div className="font-medium">{a.title}</div>
                <div className="text-[var(--muted)]">
                  {plainFounderActionKind(a.kind)} · For: {a.assignee.name}
                </div>
              </li>
            ))}
            {openActions.length === 0 ? (
              <li className="text-sm text-[var(--muted)]">Nothing waiting right now.</li>
            ) : null}
          </ul>
          <p className="mt-3 text-sm">
            <Link href="/founder" className="underline">
              Open Founder asks
            </Link>
          </p>
        </Panel>

        <Panel title="This week’s checklist">
          {gate ? (
            <ul className="space-y-2">
              {gate.criteria.map((c) => (
                <li key={c.id} className="flex items-center justify-between text-sm">
                  <span>{c.label}</span>
                  <Badge className={c.satisfied ? "bg-emerald-100" : ""}>
                    {c.satisfied ? "Done" : "Not done"}
                  </Badge>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-[var(--muted)]">No checklist for this week.</p>
          )}
        </Panel>
      </section>

      <FounderActionCreate assignees={founders} />

      <Panel title="Recent activity">
        <ul className="space-y-1 text-sm text-[var(--muted)]">
          {recentAudits.map((a) => (
            <li key={a.id}>
              {a.createdAt.toISOString().slice(0, 16)} · {a.action.replaceAll("_", " ")}
            </li>
          ))}
          {recentAudits.length === 0 ? <li>No activity yet.</li> : null}
        </ul>
      </Panel>
    </div>
  );
}

function Stat({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint?: string;
}) {
  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)]/80 p-4">
      <div className="text-xs uppercase tracking-wide text-[var(--muted)]">{label}</div>
      <div className="mt-1 font-[family-name:var(--font-display)] text-2xl">{value}</div>
      {hint ? <div className="mt-1 text-xs text-[var(--muted)]">{hint}</div> : null}
    </div>
  );
}

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)]/80 p-4">
      <h2 className="mb-3 font-[family-name:var(--font-display)] text-lg">{title}</h2>
      {children}
    </section>
  );
}
