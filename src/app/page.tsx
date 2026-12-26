"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  CheckCircle2,
  Flame,
  Send,
  Star,
  XCircle,
  BookOpenCheck,
  Presentation,
  Mic,
  Clapperboard,
  ShieldCheck,
  Users,
  GraduationCap,
} from "lucide-react";
import { Badge, Button, ProgressBar, SurfacePanel } from "@/components/ui";
import { useWorkspace } from "@/context/WorkspaceContext";
import { cn, docTypeMeta, formatRelativeDate } from "@/lib/utils";

type RoleView = "learner" | "instructor" | "admin";

const QUIZ_QUESTIONS = [
  {
    q: "In DepEd's 4As lesson framework, which stage guides learners to form the main concept in their own words?",
    options: ["Activity", "Analysis", "Abstraction", "Application"],
    answer: 2,
    explanation: "Abstraction synthesizes the discussion into clear key concepts and generalizations.",
  },
  {
    q: "Which practice best supports WCAG accessibility in teaching demo videos?",
    options: [
      "Fast background music only",
      "Captions and readable transcripts",
      "Low-contrast pastel subtitles",
      "Auto-playing sound at max volume",
    ],
    answer: 1,
    explanation: "Captions and transcripts make video examples accessible to diverse learners and low-bandwidth classrooms.",
  },
  {
    q: "Why should a learning objective use an action verb like 'explain' or 'construct'?",
    options: [
      "It makes the title longer",
      "It is observable and measurable during assessment",
      "It removes the need for activities",
      "It only applies to college classes",
    ],
    answer: 1,
    explanation: "Measurable Bloom's verbs let you verify accurately whether learners mastered the objective.",
  },
];

export default function HomePage() {
  const router = useRouter();
  const { ready, documents, syncQueue, evaluations, settings, isEffectivelyOffline } =
    useWorkspace();

  const [role, setRole] = useState<RoleView>("learner");
  const [quickPrompt, setQuickPrompt] = useState("");
  const [quizIdx, setQuizIdx] = useState(0);
  const [selectedChoice, setSelectedChoice] = useState<number | null>(null);
  const [score, setScore] = useState(0);

  const planCount = documents.filter((d) => d.type === "lesson_plan").length;
  const slideCount = documents.filter((d) => d.type === "presentation").length;
  const demoCount = documents.filter((d) => d.type === "demo_script").length;

  const readinessSteps = useMemo(
    () => [
      { label: "Lesson plan", done: planCount > 0, href: "/plans", icon: BookOpenCheck },
      { label: "Slide deck", done: slideCount > 0, href: "/slides", icon: Presentation },
      { label: "Demo script", done: demoCount > 0, href: "/demos", icon: Mic },
      { label: "Video plan", done: false, href: "/videos", icon: Clapperboard },
    ],
    [planCount, slideCount, demoCount]
  );

  const completedSteps = readinessSteps.filter((s) => s.done).length;
  const overallPct = Math.round((completedSteps / readinessSteps.length) * 100);

  const evalAverage = useMemo(() => {
    if (evaluations.length === 0) return null;
    const totals = evaluations.map(
      (e) =>
        (e.ratings.functionalSuitability +
          e.ratings.performanceEfficiency +
          e.ratings.usability +
          e.ratings.reliability +
          e.ratings.compatibility +
          e.ratings.userSatisfaction) /
        6
    );
    return (totals.reduce((a, b) => a + b, 0) / totals.length).toFixed(2);
  }, [evaluations]);

  const currentQuiz = QUIZ_QUESTIONS[quizIdx];

  const handleAskTurio = (e: React.FormEvent) => {
    e.preventDefault();
    const q = quickPrompt.trim();
    router.push(q ? `/studio?q=${encodeURIComponent(q)}&videos=1` : "/studio");
  };

  const handleAnswer = (idx: number) => {
    if (selectedChoice !== null) return;
    setSelectedChoice(idx);
    if (idx === currentQuiz.answer) setScore((s) => s + 1);
  };

  const nextQuestion = () => {
    setSelectedChoice(null);
    setQuizIdx((i) => (i + 1) % QUIZ_QUESTIONS.length);
  };

  return (
    <div className="space-y-6">
      {/* Header + Role-Based Dashboard Switcher */}
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-[26px] sm:text-[28px] font-bold tracking-[-0.025em] text-ink leading-tight">
              Welcome back, {settings.studentName}
            </h1>
            {isEffectivelyOffline && <Badge tone="accent">Offline</Badge>}
          </div>
          <p className="text-sm text-ink-muted">
            {role === "learner" && "Track your lesson prep progress, build materials, and practice teaching concepts."}
            {role === "instructor" && "Review prepared teaching kits, rubric alignment, and student readiness."}
            {role === "admin" && "Monitor workspace reliability, student evaluation scores, and LMS standards."}
          </p>
        </div>

        {/* Clean Role Switcher */}
        <div
          role="tablist"
          aria-label="Dashboard role view"
          className="inline-flex rounded-lg border border-border bg-surface-card p-1 self-start sm:self-auto"
        >
          {[
            { id: "learner" as const, label: "Learner", icon: GraduationCap },
            { id: "instructor" as const, label: "Instructor", icon: Users },
            { id: "admin" as const, label: "Admin", icon: ShieldCheck },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = role === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setRole(tab.id)}
                className={cn(
                  "inline-flex h-8 items-center gap-1.5 rounded-md px-3 text-xs font-semibold transition cursor-pointer",
                  active
                    ? "bg-primary-soft text-primary"
                    : "text-ink-muted hover:text-ink"
                )}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </header>

      {/* ───────────────────── LEARNER VIEW ───────────────────── */}
      {role === "learner" && (
        <div className="space-y-6 animate-fade-in">
          {/* Quick Ask Turio Bar */}
          <SurfacePanel className="p-4 sm:p-5">
            <form onSubmit={handleAskTurio} className="flex flex-col sm:flex-row gap-2.5">
              <label htmlFor="dash-prompt" className="sr-only">
                Describe the lesson topic you want Turio to create
              </label>
              <input
                id="dash-prompt"
                value={quickPrompt}
                onChange={(e) => setQuickPrompt(e.target.value)}
                placeholder="Describe a lesson topic to generate plan, slides, demo script, and video plan..."
                className="flex-1 h-10 rounded-lg border border-border bg-surface px-3.5 text-sm text-ink placeholder:text-ink-muted/75 focus:border-primary focus:outline-none transition"
              />
              <Button type="submit" className="shrink-0">
                <Send className="w-4 h-4" />
                <span>Ask Turio</span>
              </Button>
            </form>
          </SurfacePanel>

          {/* Progress & Active Learning Row */}
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
            {/* Modular Prep Progress (3 cols) */}
            <SurfacePanel className="lg:col-span-3 space-y-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-base font-semibold text-ink">
                    Teaching kit readiness
                  </h2>
                  <p className="text-xs text-ink-muted mt-0.5">
                    Complete each bite-sized module to prepare for your demo.
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 rounded-md bg-accent-soft px-2.5 py-1 text-xs font-semibold text-on-accent tabular-nums">
                  <Flame className="w-3.5 h-3.5" />
                  {settings.streakDays}d streak
                </span>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-medium">
                  <span className="text-ink-muted">
                    {completedSteps} of {readinessSteps.length} modules ready
                  </span>
                  <span className="text-primary font-semibold tabular-nums">
                    {overallPct}%
                  </span>
                </div>
                <ProgressBar value={completedSteps} max={readinessSteps.length} label="Teaching kit readiness" />
              </div>

              <div className="divide-y divide-border border-t border-border">
                {readinessSteps.map((step) => {
                  const Icon = step.icon;
                  return (
                    <Link
                      key={step.label}
                      href={step.href}
                      className="flex items-center justify-between py-3 group"
                    >
                      <div className="flex items-center gap-3">
                        <CheckCircle2
                          className={cn(
                            "w-4 h-4 shrink-0",
                            step.done ? "text-primary" : "text-border"
                          )}
                        />
                        <Icon className="w-4 h-4 text-ink-muted shrink-0" />
                        <span className="text-sm font-medium text-ink group-hover:text-primary transition">
                          {step.label}
                        </span>
                      </div>
                      <span className="text-xs font-medium text-ink-muted group-hover:text-primary transition">
                        {step.done ? "Ready →" : "Open →"}
                      </span>
                    </Link>
                  );
                })}
              </div>
            </SurfacePanel>

            {/* Active Learning Quick Quiz (2 cols) */}
            <SurfacePanel className="lg:col-span-2 flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-base font-semibold text-ink">Quick self-check</h2>
                  <Badge tone="accent">
                    <span className="tabular-nums">Score: {score}</span>
                  </Badge>
                </div>

                <p className="text-sm font-medium text-ink leading-relaxed">
                  {currentQuiz.q}
                </p>

                <div className="space-y-2" role="group" aria-label="Quiz choices">
                  {currentQuiz.options.map((opt, idx) => {
                    const isPicked = selectedChoice === idx;
                    const isCorrect = idx === currentQuiz.answer;
                    const revealed = selectedChoice !== null;
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => handleAnswer(idx)}
                        disabled={revealed}
                        className={cn(
                          "w-full flex items-center justify-between gap-2 rounded-lg border px-3 py-2.5 text-left text-xs font-medium transition cursor-pointer disabled:cursor-default",
                          !revealed && "border-border bg-surface hover:border-primary hover:bg-primary-soft/50 text-ink",
                          revealed && isCorrect && "border-primary bg-primary-soft text-primary font-semibold",
                          revealed && isPicked && !isCorrect && "border-accent bg-accent-soft text-on-accent",
                          revealed && !isPicked && !isCorrect && "border-border text-ink-muted opacity-65"
                        )}
                      >
                        <span>{opt}</span>
                        {revealed && isCorrect && <CheckCircle2 className="w-4 h-4 shrink-0" />}
                        {revealed && isPicked && !isCorrect && <XCircle className="w-4 h-4 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {selectedChoice !== null ? (
                <div className="space-y-2.5 pt-2 border-t border-border" aria-live="polite">
                  <p className="text-xs text-ink-muted leading-relaxed">
                    <strong className={selectedChoice === currentQuiz.answer ? "text-primary" : "text-accent"}>
                      {selectedChoice === currentQuiz.answer ? "Nice job! " : "Good try! "}
                    </strong>
                    {currentQuiz.explanation}
                  </p>
                  <Button variant="secondary" size="sm" onClick={nextQuestion} className="w-full">
                    Next question
                  </Button>
                </div>
              ) : (
                <p className="text-[11px] text-ink-muted">
                  Question {quizIdx + 1} of {QUIZ_QUESTIONS.length} • Instant feedback
                </p>
              )}
            </SurfacePanel>
          </div>

          {/* Recent Modular Materials */}
          <SurfacePanel className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-semibold text-ink">Recent materials</h2>
              <Link
                href="/library"
                className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
              >
                <span>View library</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {!ready ? (
              <div className="py-6 text-sm text-ink-muted">Loading workspace...</div>
            ) : (
              <div className="divide-y divide-border border-t border-border">
                {documents.slice(0, 5).map((doc) => {
                  const meta = docTypeMeta(doc.type);
                  return (
                    <Link
                      key={doc.id}
                      href={`${meta.href}/${doc.id}`}
                      className="group flex items-center justify-between gap-4 py-3.5 hover:bg-surface-muted/60 -mx-2 px-2 rounded-lg transition"
                    >
                      <div className="min-w-0 flex-1 space-y-0.5">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold text-ink group-hover:text-primary truncate transition">
                            {doc.title}
                          </span>
                          {doc.favorite && (
                            <Star className="w-3.5 h-3.5 shrink-0 fill-accent text-accent" aria-label="Starred" />
                          )}
                        </div>
                        <p className="text-xs text-ink-muted truncate">{doc.description}</p>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <Badge tone={meta.badgeTone} className="hidden sm:inline-flex">
                          {meta.shortLabel}
                        </Badge>
                        <span className="text-xs text-ink-muted tabular-nums">
                          {formatRelativeDate(doc.updatedAt)}
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </SurfacePanel>
        </div>
      )}

      {/* ───────────────────── INSTRUCTOR VIEW ───────────────────── */}
      {role === "instructor" && (
        <div className="space-y-6 animate-fade-in">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <SurfacePanel className="space-y-1">
              <div className="text-xs font-medium text-ink-muted">Lesson plans submitted</div>
              <div className="text-2xl font-bold text-ink tabular-nums">{planCount}</div>
              <div className="text-xs text-primary">DepEd & CHED templates</div>
            </SurfacePanel>
            <SurfacePanel className="space-y-1">
              <div className="text-xs font-medium text-ink-muted">Slide decks ready</div>
              <div className="text-2xl font-bold text-ink tabular-nums">{slideCount}</div>
              <div className="text-xs text-ink-muted">PPTX & PDF exportable</div>
            </SurfacePanel>
            <SurfacePanel className="space-y-1">
              <div className="text-xs font-medium text-ink-muted">Demo scripts prepared</div>
              <div className="text-2xl font-bold text-ink tabular-nums">{demoCount}</div>
              <div className="text-xs text-ink-muted">Timed pacing checklists</div>
            </SurfacePanel>
          </div>

          <SurfacePanel className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-ink">Student teacher queue</h2>
              <Badge tone="accent">Sample role preview</Badge>
            </div>
            <div className="divide-y divide-border border-t border-border">
              {documents.map((doc) => {
                const meta = docTypeMeta(doc.type);
                return (
                  <Link
                    key={doc.id}
                    href={`${meta.href}/${doc.id}`}
                    className="flex flex-wrap items-center justify-between gap-3 py-3.5 hover:bg-surface-muted/50 -mx-2 px-2 rounded-lg transition"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-ink truncate">{doc.title}</div>
                      <div className="text-xs text-ink-muted">{meta.label} • {formatRelativeDate(doc.updatedAt)}</div>
                    </div>
                    <Badge tone={doc.status === "ready" ? "primary" : "accent"}>
                      {doc.status === "ready" ? "Ready for review" : "Draft"}
                    </Badge>
                  </Link>
                );
              })}
            </div>
          </SurfacePanel>
        </div>
      )}

      {/* ───────────────────── ADMIN VIEW ───────────────────── */}
      {role === "admin" && (
        <div className="space-y-6 animate-fade-in">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <SurfacePanel className="space-y-1">
              <div className="text-xs font-medium text-ink-muted">Local items cached</div>
              <div className="text-2xl font-bold text-ink tabular-nums">{documents.length}</div>
              <div className="text-xs text-primary">Low-bandwidth PWA ready</div>
            </SurfacePanel>
            <SurfacePanel className="space-y-1">
              <div className="text-xs font-medium text-ink-muted">Pending sync queue</div>
              <div className="text-2xl font-bold text-ink tabular-nums">{syncQueue.length}</div>
              <div className="text-xs text-ink-muted">IndexedDB verified</div>
            </SurfacePanel>
            <SurfacePanel className="space-y-1">
              <div className="text-xs font-medium text-ink-muted">ISO/IEC 25010 mean</div>
              <div className="text-2xl font-bold text-ink tabular-nums">
                {evalAverage ? `${evalAverage} / 5` : "—"}
              </div>
              <div className="text-xs text-ink-muted">{evaluations.length} response(s)</div>
            </SurfacePanel>
          </div>

          <SurfacePanel className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-semibold text-ink">LMS interoperability readiness</h2>
              <Link href="/offline" className="text-xs font-semibold text-primary hover:underline">
                Open standards panel →
              </Link>
            </div>
            <div className="space-y-3">
              {[
                { name: "WCAG 2.2 AA accessibility", pct: 90, note: "Skip link, focus rings, captions & transcripts" },
                { name: "xAPI learning record export", pct: 75, note: "Exportable xAPI-shaped JSON statements in Settings" },
                { name: "SCORM 1.2 / 2004 packaging", pct: 30, note: "Planned Phase 2 module packaging" },
                { name: "LTI 1.3 LMS integration", pct: 25, note: "Planned university / Canvas / Moodle connection" },
              ].map((st) => (
                <div key={st.name} className="space-y-1.5">
                  <div className="flex items-baseline justify-between gap-2 text-xs">
                    <span className="font-semibold text-ink">{st.name}</span>
                    <span className="text-ink-muted tabular-nums">{st.pct}%</span>
                  </div>
                  <ProgressBar value={st.pct} max={100} label={st.name} tone={st.pct >= 75 ? "primary" : "accent"} />
                  <p className="text-[11px] text-ink-muted">{st.note}</p>
                </div>
              ))}
            </div>
          </SurfacePanel>
        </div>
      )}
    </div>
  );
}
