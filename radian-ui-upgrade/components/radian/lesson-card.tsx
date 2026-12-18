import { ArrowRight, BookOpen, Sparkles } from 'lucide-react'

import { MathText, Tex } from '@/components/math'
import { Button } from '@/components/ui/button'
import type { Lesson } from '@/lib/lessons'

export function LessonCard({ lesson, title, onStart }: { lesson: Lesson; title: string; onStart: () => void }) {
  return (
    <article aria-labelledby="lesson-title" className="mt-6 animate-rise">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="flex items-center gap-2 text-xs font-semibold tracking-widest text-topic-ink uppercase">
            <BookOpen className="size-4" />
            Quick Lesson
          </p>
          <h1 id="lesson-title" className="mt-1 font-display text-2xl font-semibold text-balance sm:text-3xl">
            {title}
          </h1>
        </div>
        <Button type="button" variant="ghost" onClick={onStart} className="shrink-0 rounded-full text-muted-foreground hover:text-foreground">
          Skip
        </Button>
      </div>

      <section aria-label="Did you know?" className="mt-5 flex gap-3 rounded-2xl border border-hint/30 bg-hint-soft p-4 sm:p-5">
        <Sparkles className="mt-0.5 size-5 shrink-0 text-hint" />
        <div className="min-w-0">
          <h2 className="font-semibold">Did you know?</h2>
          <p className="mt-1 leading-relaxed text-pretty">
            <MathText text={lesson.fact} />
          </p>
        </div>
      </section>

      <section aria-label="Explanation" className="mt-5 flex flex-col gap-2">
        {lesson.explain.map((line, i) => (
          <p key={i} className="leading-relaxed text-pretty">
            <MathText text={line} />
          </p>
        ))}
      </section>

      <section aria-label="Worked example" className="mt-5 rounded-2xl border border-dashed border-topic/40 bg-topic-soft/60 p-4 sm:p-5">
        <h2 className="text-xs font-semibold tracking-widest text-muted-foreground uppercase">Worked example</h2>
        <div className="mt-3 overflow-x-auto text-center text-xl">
          <Tex tex={lesson.example.problem} block />
        </div>
        <p className="mt-3 text-center leading-relaxed text-pretty">{lesson.example.solution}</p>
      </section>

      <Button
        type="button"
        size="lg"
        onClick={onStart}
        className="group mt-6 h-11 rounded-full bg-topic px-7 text-base text-topic-foreground transition-all hover:bg-topic/90 hover:shadow-md active:scale-95"
      >
        Start Practicing
        <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
      </Button>
    </article>
  )
}
