import { redirect } from "next/navigation";
import { getCurrentUser } from "@/server/auth/session";
import { canManageProgramme } from "@/server/auth/rbac";
import { prisma } from "@/lib/prisma";
import { getProblemMatrix } from "@/server/market/problem-matrix";
import { Badge } from "@/components/ui/badge";
import { InterviewForm } from "@/components/interview-form";
import { interviewStatusLabel } from "@/server/programme/interview-status";

export default async function InterviewsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/");
  if (!canManageProgramme(user)) redirect("/founder");

  const [interviews, matrix, assessments, organisations] = await Promise.all([
    prisma.interview.findMany({
      where: { deletedAt: null },
      include: {
        organisation: true,
        person: true,
        answers: {
          include: { question: true, tags: { include: { tag: true } } },
        },
      },
      orderBy: { conductedAt: "desc" },
    }),
    getProblemMatrix(user),
    prisma.founderAssessment.findMany({
      where: { deletedAt: null },
      orderBy: { updatedAt: "desc" },
    }),
    prisma.organisation.findMany({
      where: { deletedAt: null },
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    }),
  ]);

  return (
    <div className="space-y-8">
      <header>
        <h1 className="font-[family-name:var(--font-display)] text-3xl text-[var(--brand-dark)]">
          Interviews
        </h1>
        <p className="mt-1 text-[var(--muted)]">
          Write down what people told you. The problem list below shows which topics come up most.
        </p>
      </header>

      <InterviewForm organisations={organisations} />

      <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)]/80 p-4">
        <h2 className="font-[family-name:var(--font-display)] text-lg">Common problems</h2>
        <ul className="mt-3 space-y-2">
          {matrix.map((row) => (
            <li key={row.tag} className="flex justify-between gap-3 text-sm">
              <span>{row.tag}</span>
              <Badge>{row.count}</Badge>
            </li>
          ))}
          {matrix.length === 0 ? (
            <li className="text-sm text-[var(--muted)]">No interview tags yet.</li>
          ) : null}
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="font-[family-name:var(--font-display)] text-lg">Saved interviews</h2>
        {interviews.map((iv) => (
          <article
            key={iv.id}
            className="rounded-xl border border-[var(--border)] bg-[var(--surface)]/80 p-4 text-sm"
          >
            <div className="flex flex-wrap items-center gap-2 font-medium">
              <span>
                {iv.organisation?.name ?? "Company"} · {iv.person?.name ?? "Person"}
              </span>
              <Badge>{interviewStatusLabel(iv.status)}</Badge>
            </div>
            <ul className="mt-2 space-y-1 text-[var(--muted)]">
              {iv.answers.map((a) => (
                <li key={a.id}>
                  {a.question.prompt}:{" "}
                  {a.question.kind === "CONFIDENTIAL_FINANCIAL"
                    ? a.valueNumber ?? a.valueText ?? "—"
                    : a.valueText ?? String(a.valueNumber ?? a.valueBool ?? "—")}
                  {a.tags.length
                    ? ` [${a.tags.map((t) => t.tag.name).join(", ")}]`
                    : ""}
                </li>
              ))}
            </ul>
          </article>
        ))}
        {interviews.length === 0 ? (
          <p className="text-sm text-[var(--muted)]">No interviews saved yet.</p>
        ) : null}
      </section>

      <section className="space-y-3">
        <h2 className="font-[family-name:var(--font-display)] text-lg">Founder notes</h2>
        <p className="text-sm text-[var(--muted)]">
          These are notes to discuss — not final judgments.
        </p>
        {assessments.map((a) => (
          <article
            key={a.id}
            className="rounded-xl border border-[var(--border)] bg-[var(--surface)]/80 p-4"
          >
            <h3 className="font-medium">{a.title}</h3>
            <p className="mt-2 text-sm">
              <strong>Positive signs:</strong> {a.positiveNotes}
            </p>
            <p className="mt-1 text-sm">
              <strong>Questions to explore:</strong> {a.redFlagPrompts}
            </p>
            <p className="mt-1 text-sm text-[var(--muted)]">{a.evidenceNotes}</p>
          </article>
        ))}
      </section>
    </div>
  );
}
