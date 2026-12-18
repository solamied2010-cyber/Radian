"use client";

import confetti from "canvas-confetti";
import { BookOpen, Check, Flame, Lightbulb, RefreshCw, X } from "lucide-react";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";

import { MathText, Tex } from "@/components/math";
import { AppHeader } from "@/components/radian/app-header";
import { HomeView } from "@/components/radian/home-view";
import { PracticeSidebar } from "@/components/radian/practice-sidebar";
import { LessonCard } from "@/components/radian/lesson-card";
import { ProblemDiagram } from "@/components/radian/problem-diagram";
import { QuestionTimer } from "@/components/radian/question-timer";
import { SubtopicBar } from "@/components/radian/subtopic-bar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { LESSONS } from "@/lib/lessons";
import {
  DEFAULT_SUBTOPICS,
  SUBTOPICS,
  TOPICS,
  checkAnswer,
  correctAnswerLatex,
  generateProblem,
  getSubtopic,
  problemKey,
  type Difficulty,
  type Problem,
  type Topic,
} from "@/lib/problems";
import {
  POINTS,
  START_SCORE,
  STREAK_MILESTONE,
  applyResult,
} from "@/lib/score";
import { sounds } from "@/lib/sound";
import { cn } from "@/lib/utils";

type Status = "idle" | "correct" | "wrong" | "revealed";

const CONFETTI_COLORS: Record<Topic, string[]> = {
  arithmetic: ["#10b981", "#6ee7b7", "#f5b83d"],
  algebra: ["#3b82f6", "#93c5fd", "#f5b83d"],
  geometry: ["#8b5cf6", "#c4b5fd", "#f5b83d"],
  trigonometry: ["#f59e0b", "#fcd34d", "#fb923c"],
  precalculus: ["#f43f5e", "#fda4af", "#f5b83d"],
  calculus: ["#06b6d4", "#67e8f9", "#f5b83d"],
};
const MUTE_KEY = "radian:muted";

export function RadianApp() {
  const [view, setView] = useState<"home" | "practice">("home");
  const [topic, setTopic] = useState<Topic>("arithmetic");
  const [subtopics, setSubtopics] =
    useState<Record<Topic, string>>(DEFAULT_SUBTOPICS);
  const [lessonOpen, setLessonOpen] = useState(true);
  const [difficulty, setDifficulty] = useState<Difficulty>("easy");
  const subtopic = subtopics[topic];
  const [problem, setProblem] = useState<Problem | null>(null);
  const [typed, setTyped] = useState("");
  const [selected, setSelected] = useState<number | null>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [showHint, setShowHint] = useState(false);
  const [showSolution, setShowSolution] = useState(false);
  const [solutionSeen, setSolutionSeen] = useState(false);
  const [counted, setCounted] = useState(true);
  const [score, setScore] = useState(START_SCORE);
  const [shakeKey, setShakeKey] = useState(0);
  const [muted, setMuted] = useState(false);
  const submitRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setMuted(window.localStorage.getItem(MUTE_KEY) === "1");
  }, []);

  function toggleMute() {
    setMuted((m) => {
      window.localStorage.setItem(MUTE_KEY, m ? "0" : "1");
      return !m;
    });
  }

  function selectTopic(t: Topic) {
    if (t === topic) return;
    setTopic(t);
    setLessonOpen(true);
  }

  function openTopic(t: Topic) {
    setTopic(t);
    setLessonOpen(true);
    setView("practice");
    window.scrollTo({ top: 0 });
  }

  function goHome() {
    setView("home");
    window.scrollTo({ top: 0 });
  }

  function selectSubtopic(id: string) {
    if (id === subtopic) return;
    setSubtopics((s) => ({ ...s, [topic]: id }));
    setLessonOpen(true);
  }

  const newProblem = useCallback(
    (t: Topic, s: string, d: Difficulty, previous?: Problem | null) => {
      let next = generateProblem(t, s, d);
      for (
        let i = 0;
        i < 5 && previous && problemKey(next) === problemKey(previous);
        i++
      )
        next = generateProblem(t, s, d);
      setProblem(next);
      setTyped("");
      setSelected(null);
      setStatus("idle");
      setShowHint(false);
      setShowSolution(false);
      setSolutionSeen(false);
      setCounted(true);
    },
    [],
  );

  // Problems are random, so the first one is made in the browser, never on the server.
  useEffect(() => {
    newProblem(topic, subtopic, difficulty);
  }, [topic, subtopic, difficulty, newProblem]);

  const answered = status !== "idle";
  const locked = status === "correct" || status === "revealed";
  const wrong = status === "wrong";
  const revealed = status === "revealed";
  const canSubmit =
    problem !== null &&
    !locked &&
    (problem.kind === "choice" ? selected !== null : typed.trim() !== "");

  function revealAnswer() {
    setShowSolution(true);
    setStatus("revealed");
    setCounted(false);
  }

  function celebrate(milestone: boolean) {
    const rect = submitRef.current?.getBoundingClientRect();
    const origin = rect
      ? {
          x: (rect.left + rect.width / 2) / window.innerWidth,
          y: (rect.top + rect.height / 2) / window.innerHeight,
        }
      : { x: 0.5, y: 0.6 };
    const colors = CONFETTI_COLORS[topic];
    confetti({
      particleCount: milestone ? 140 : 70,
      spread: milestone ? 100 : 70,
      startVelocity: 38,
      origin,
      colors,
      scalar: 0.9,
      disableForReducedMotion: true,
    });
    if (milestone) {
      setTimeout(() => {
        confetti({
          particleCount: 60,
          angle: 60,
          spread: 60,
          origin: { x: 0, y: 0.7 },
          colors,
          disableForReducedMotion: true,
        });
        confetti({
          particleCount: 60,
          angle: 120,
          spread: 60,
          origin: { x: 1, y: 0.7 },
          colors,
          disableForReducedMotion: true,
        });
      }, 180);
    }
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!problem) return;
    if (locked) {
      newProblem(topic, subtopic, difficulty, problem);
      return;
    }
    if (!canSubmit) return;
    const correct = checkAnswer(
      problem,
      problem.kind === "choice" ? (selected ?? -1) : typed,
    );
    if (!correct) {
      setStatus("wrong");
      setCounted(false);
      setShakeKey((k) => k + 1);
      if (!muted) sounds.wrong();
      return;
    }
    const next = applyResult(score, { correct, difficulty, solutionSeen: solutionSeen || counted === false });
    const milestone =
      !solutionSeen && next.streak > 0 && next.streak % STREAK_MILESTONE === 0;
    setStatus("correct");
    setScore(next);
    celebrate(milestone);
    if (!muted) (milestone ? sounds.milestone : sounds.correct)();
  }

  const topicInfo = TOPICS.find((t) => t.id === topic);
  const subtopicInfo = getSubtopic(topic, subtopic);
  const lesson = LESSONS[subtopicInfo.id];

  return (
    <div data-topic={topic} className="min-h-screen">
      <AppHeader
        score={score}
        muted={muted}
        onToggleMute={toggleMute}
        onHome={goHome}
        isHome={view === "home"}
      />

      {view === "home" ? (
        <HomeView onStart={() => openTopic(topic)} onOpenTopic={openTopic} />
      ) : (
      <main className="mx-auto grid max-w-6xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[300px_minmax(0,1fr)] lg:py-10">
        <PracticeSidebar
          topic={topic}
          difficulty={difficulty}
          onTopic={selectTopic}
          onDifficulty={setDifficulty}
        />

        <section
          aria-label="Practice problem"
          className="min-w-0 rounded-3xl border-2 border-topic/70 bg-card p-5 shadow-[0_18px_40px_-24px_var(--topic)] transition-[border-color,box-shadow] duration-500 sm:p-8"
        >
          <SubtopicBar
            items={SUBTOPICS[topic]}
            active={subtopicInfo.id}
            onSelect={selectSubtopic}
            topicLabel={topicInfo?.label ?? ""}
          />

          {lessonOpen && lesson ? (
            <LessonCard
              key={subtopicInfo.id}
              lesson={lesson}
              title={subtopicInfo.label}
              onStart={() => setLessonOpen(false)}
            />
          ) : (
            <>
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                <div className="flex min-w-0 flex-wrap items-center gap-2 text-sm">
                  <span className="rounded-full bg-topic px-3 py-1 font-semibold text-topic-foreground transition-colors duration-500">
                    {topicInfo?.label}
                  </span>
                  <span className="rounded-full border border-topic/40 px-3 py-1 font-medium text-topic-ink">
                    {subtopicInfo.label}
                  </span>
                  <span className="rounded-full bg-secondary px-3 py-1 font-medium text-muted-foreground capitalize">
                    {difficulty}
                  </span>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  {problem && (
                    <QuestionTimer
                      resetKey={problemKey(problem)}
                      paused={locked}
                    />
                  )}
                  {lesson && (
                    <Button
                      type="button"
                      variant="ghost"
                      onClick={() => setLessonOpen(true)}
                      className="rounded-full text-muted-foreground hover:text-foreground"
                    >
                      <BookOpen className="size-4" />
                      Lesson
                    </Button>
                  )}
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() =>
                      newProblem(topic, subtopic, difficulty, problem)
                    }
                    className="group rounded-full hover:border-topic/60"
                  >
                    <RefreshCw className="size-4 transition-transform duration-500 group-hover:rotate-180" />
                    New Problem
                  </Button>
                </div>
              </div>

              {!problem ? (
                <div className="mt-8 flex flex-col gap-4" aria-hidden="true">
                  <div className="h-6 w-2/3 animate-pulse rounded-md bg-muted" />
                  <div className="h-28 animate-pulse rounded-2xl bg-muted" />
                  <div className="h-12 animate-pulse rounded-xl bg-muted" />
                </div>
              ) : (
                <form
                  key={problemKey(problem)}
                  onSubmit={submit}
                  className="mt-6 animate-rise"
                >
                  <h1 className="font-display text-xl leading-snug font-semibold text-pretty sm:text-2xl">
                    <MathText text={problem.prompt} />
                  </h1>

                  {problem.display !== "" && (
                    <div
                      data-testid="equation"
                      className="mt-5 overflow-x-auto rounded-2xl border border-dashed border-topic/40 bg-topic-soft/60 px-4 py-6 text-center text-xl sm:text-2xl"
                    >
                      <Tex tex={problem.display} block />
                    </div>
                  )}

                  {problem.diagram && (
                    <ProblemDiagram diagram={problem.diagram} />
                  )}

                  <div
                    key={shakeKey}
                    className={cn(
                      shakeKey > 0 && status === "wrong" && "animate-shake",
                    )}
                  >
                    {problem.kind === "choice" ? (
                      <div
                        role="radiogroup"
                        aria-label="Answer choices"
                        className="mt-6 grid gap-3 sm:grid-cols-2"
                      >
                        {problem.choices.map((c, i) => {
                          const isAnswer =
                            locked && i === problem.answerIndex;
                          const isWrongPick =
                            wrong && i === selected;
                          const isPicked = selected === i && !locked;
                          return (
                            <button
                              key={i}
                              type="button"
                              role="radio"
                              aria-checked={selected === i}
                              disabled={locked}
                              onClick={() => setSelected(i)}
                              className={cn(
                                "flex min-h-16 items-center gap-3 rounded-xl border-2 bg-card px-4 py-3 text-left text-lg transition-all duration-200 focus-visible:ring-3 focus-visible:ring-topic/40 focus-visible:outline-hidden",
                                !answered &&
                                  "hover:-translate-y-0.5 hover:border-topic/60 hover:shadow-md active:translate-y-0 active:scale-[0.97]",
                                isPicked &&
                                  "animate-pop border-topic bg-topic-soft shadow-sm",
                                isAnswer &&
                                  "animate-pop border-success bg-success-soft",
                                isWrongPick &&
                                  "border-destructive bg-destructive-soft",
                                locked &&
                                  !isAnswer &&
                                  !isWrongPick &&
                                  "opacity-60",
                              )}
                            >
                              <span
                                className={cn(
                                  "grid size-7 shrink-0 place-items-center rounded-full bg-secondary text-xs font-bold text-muted-foreground transition-colors",
                                  isPicked && "bg-topic text-topic-foreground",
                                  isAnswer &&
                                    "bg-success text-success-foreground",
                                  isWrongPick &&
                                    "bg-destructive text-destructive-foreground",
                                )}
                              >
                                {isAnswer ? (
                                  <Check className="size-4" />
                                ) : isWrongPick ? (
                                  <X className="size-4" />
                                ) : (
                                  "ABCD"[i]
                                )}
                              </span>
                              <Tex
                                tex={c}
                                className="min-w-0 overflow-x-auto"
                              />
                            </button>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="mt-6">
                        <Label
                          htmlFor="answer"
                          className="text-sm text-muted-foreground"
                        >
                          Your answer
                        </Label>
                        <Input
                          id="answer"
                          value={typed}
                          onChange={(e) => setTyped(e.target.value)}
                          disabled={locked}
                          inputMode="text"
                          autoComplete="off"
                          placeholder="Type a number, e.g. 12, -3.5 or 3/4"
                          className={cn(
                            "mt-1.5 h-14 rounded-xl border-2 bg-card text-lg transition-colors focus-visible:border-topic focus-visible:ring-topic/30 md:text-lg",
                            status === "correct" &&
                              "animate-pop border-success bg-success-soft disabled:opacity-100",
                            status === "wrong" &&
                              "border-destructive bg-destructive-soft disabled:opacity-100",
                          )}
                        />
                      </div>
                    )}
                  </div>

                  <div className="mt-5 flex flex-wrap items-center gap-3">
                    <Button
                      ref={submitRef}
                      type="submit"
                      size="lg"
                      disabled={!answered && !canSubmit}
                      className="h-11 rounded-full bg-topic px-7 text-base text-topic-foreground transition-all hover:bg-topic/90 hover:shadow-md active:scale-95"
                    >
                      {locked ? "Next Problem" : "Check Answer"}
                    </Button>
                    <Button
                      type="button"
                      size="lg"
                      variant="outline"
                      aria-expanded={showHint}
                      onClick={() => setShowHint((v) => !v)}
                      className="h-11 rounded-full text-base transition-all active:scale-95"
                    >
                      <Lightbulb className="size-4 text-hint" />
                      {showHint ? "Hide Hint" : "Show Hint"}
                    </Button>
                    <div className="flex items-center gap-2 sm:ml-auto">
                      <Switch
                        id="solution"
                        checked={showSolution}
                        className="data-checked:bg-topic"
                        onCheckedChange={(v) => {
                          setShowSolution(v);
                          if (v && !answered) setSolutionSeen(true);
                        }}
                      />
                      <Label
                        htmlFor="solution"
                        className="cursor-pointer text-sm font-medium"
                      >
                        Step-by-Step Solution
                      </Label>
                    </div>
                  </div>

                  <div aria-live="polite" className="mt-5 flex flex-col gap-3">
                    {status === "correct" && (
                      <div
                        data-testid="feedback"
                        className="flex animate-rise flex-wrap items-center gap-3 rounded-xl border border-success/40 bg-success-soft p-4"
                      >
                        <span className="grid size-7 shrink-0 place-items-center rounded-full bg-success text-success-foreground">
                          <Check className="size-4" />
                        </span>
                        <p className="min-w-0 flex-1 font-medium">
                          Correct!{" "}
                          <span className="font-normal text-muted-foreground">
                            {counted
                              ? `+${POINTS[difficulty]} points.`
                              : "No points this time, because the solution was open."}
                          </span>
                        </p>
                        {counted && score.streak > 0 && (
                          <span
                            key={score.streak}
                            className="flex items-center gap-1.5 rounded-full border border-hint/60 bg-hint-soft px-3 py-1 text-sm font-bold text-foreground animate-glow"
                          >
                            <Flame className="size-4 text-hint" />
                            {score.streak} in a row
                            {score.streak % STREAK_MILESTONE === 0 && (
                              <span className="font-semibold text-muted-foreground">
                                · milestone!
                              </span>
                            )}
                          </span>
                        )}
                      </div>
                    )}
                    {wrong && (
                      <div
                        data-testid="feedback"
                        className="flex animate-rise flex-wrap items-center gap-3 rounded-xl border border-destructive/40 bg-destructive-soft p-4"
                      >
                        <span className="grid size-7 shrink-0 place-items-center rounded-full bg-destructive text-destructive-foreground">
                          <X className="size-4" />
                        </span>
                        <p className="min-w-0 flex-1 font-medium">
                          Not quite&mdash;try again!
                        </p>
                        <Button
                          type="button"
                          variant="outline"
                          onClick={revealAnswer}
                          className="rounded-full active:scale-95"
                        >
                          Show Answer
                        </Button>
                      </div>
                    )}

                    {revealed && (
                      <div
                        data-testid="revealed"
                        className="flex animate-rise items-center gap-3 rounded-xl border border-destructive/40 bg-destructive-soft p-4"
                      >
                        <span className="grid size-7 shrink-0 place-items-center rounded-full bg-destructive text-destructive-foreground">
                          <X className="size-4" />
                        </span>
                        <p className="min-w-0 flex-1 font-medium">
                          No problem&mdash;the correct answer is{" "}
                          <Tex tex={correctAnswerLatex(problem)} />.
                        </p>
                      </div>
                    )}

                    {showHint && (
                      <div
                        data-testid="hint"
                        className="flex animate-rise items-start gap-3 rounded-xl border border-hint/30 bg-hint-soft p-4"
                      >
                        <Lightbulb className="mt-0.5 size-5 shrink-0 text-hint" />
                        <p className="min-w-0 leading-relaxed">
                          <span className="font-semibold">Hint: </span>
                          <MathText text={problem.hint} />
                        </p>
                      </div>
                    )}

                    {showSolution && (
                      <div
                        data-testid="solution"
                        className="animate-rise rounded-xl border bg-secondary/60 p-4 sm:p-5"
                      >
                        <h2 className="font-display text-lg font-semibold">
                          Step-by-step solution
                        </h2>
                        {solutionSeen && !answered && (
                          <p className="mt-1 text-sm text-muted-foreground">
                            {
                              "You opened the solution before answering, so this problem won't change your score or streak."
                            }
                          </p>
                        )}
                        <ol className="mt-3 flex flex-col gap-3">
                          {problem.steps.map((s, i) => (
                            <li
                              key={i}
                              className="grid grid-cols-[auto_minmax(0,1fr)] gap-3"
                            >
                              <span className="grid size-6 place-items-center rounded-full bg-topic text-xs font-bold text-topic-foreground">
                                {i + 1}
                              </span>
                              <span className="overflow-x-auto leading-relaxed">
                                <MathText text={s} />
                              </span>
                            </li>
                          ))}
                        </ol>
                      </div>
                    )}
                  </div>
                </form>
              )}
            </>
          )}
        </section>
      </main>
      )}
    </div>
  );
}
