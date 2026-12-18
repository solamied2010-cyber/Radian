import { ArrowRight, BookOpen, Compass, Heart, Infinity as InfinityIcon, Shapes } from 'lucide-react'

import { Tex } from '@/components/math'
import { Logo } from '@/components/radian/app-header'
import { Button } from '@/components/ui/button'
import { SUBTOPICS, TOPICS, type Topic } from '@/lib/problems'

const TOPIC_DETAILS: Record<Topic, { grades: string; description: string }> = {
  arithmetic: { grades: 'Grades 1–5', description: 'Add, subtract, multiply, divide and work with fractions, one skill at a time.' },
  algebra: { grades: 'Grades 6–9', description: 'Solve equations, evaluate expressions and factor your first quadratics.' },
  geometry: { grades: 'Grades 7–10', description: 'Area, perimeter, circles, volume and angles, with labeled diagrams and units.' },
  trigonometry: { grades: 'Grades 9–11', description: 'The unit circle, SOH-CAH-TOA and converting between degrees and radians.' },
  precalculus: { grades: 'Grades 10–12', description: 'Functions, exponents and logarithms to get you ready for calculus.' },
  calculus: { grades: 'Grades 11–12', description: 'Derivatives, tangent lines and integrals, traced on interactive graphs.' },
}

const HIGHLIGHTS = [
  { icon: BookOpen, text: 'Quick lessons before you start' },
  { icon: InfinityIcon, text: 'Endless fresh problems' },
  { icon: Shapes, text: 'Diagrams and graphs built in' },
]

export function HomeView({ onStart, onOpenTopic }: { onStart: () => void; onOpenTopic: (topic: Topic) => void }) {
  return (
    <main className="mx-auto flex max-w-6xl flex-col gap-14 px-4 py-10 sm:px-6 lg:py-16">
      <section aria-labelledby="hero-title" className="flex animate-rise flex-col items-center gap-6 text-center">
        <Logo className="size-16 sm:size-20" />
        <div className="flex flex-col gap-3">
          <h1 id="hero-title" className="font-display text-4xl font-extrabold tracking-tight text-balance sm:text-6xl">
            Math practice, arithmetic to calculus
          </h1>
          <p className="mx-auto max-w-xl text-lg leading-relaxed text-pretty text-muted-foreground">
            Bite-sized lessons to learn the idea, then infinite practice to make it stick. Pick a skill, read a one-minute intro, and start solving.
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Button
            size="lg"
            onClick={onStart}
            className="group h-12 rounded-full bg-topic px-8 text-base text-topic-foreground transition-all hover:bg-topic/90 hover:shadow-md active:scale-95"
          >
            Start Learning
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
          </Button>
          <a
            href="#topics"
            className="flex h-12 items-center rounded-full border bg-card px-6 text-base font-medium shadow-xs transition-all hover:border-topic/60 active:scale-95 focus-visible:ring-3 focus-visible:ring-ring/40 focus-visible:outline-hidden"
          >
            Browse topics
          </a>
        </div>
        <ul className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
          {HIGHLIGHTS.map(({ icon: Icon, text }) => (
            <li key={text} className="flex items-center gap-2">
              <Icon className="size-4 text-topic-ink" aria-hidden="true" />
              {text}
            </li>
          ))}
        </ul>
      </section>

      <section id="topics" aria-labelledby="topics-title" className="flex scroll-mt-24 flex-col gap-6">
        <div className="flex flex-col gap-1">
          <h2 id="topics-title" className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
            Choose Your Topic
          </h2>
          <p className="text-muted-foreground">Each topic opens with a quick lesson, then straight into practice.</p>
        </div>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {TOPICS.map((t, i) => {
            const details = TOPIC_DETAILS[t.id]
            return (
              <li key={t.id} data-topic={t.id} className="animate-rise" style={{ animationDelay: `${i * 60}ms` }}>
                <button
                  type="button"
                  onClick={() => onOpenTopic(t.id)}
                  className="group flex h-full w-full flex-col gap-4 rounded-2xl border-2 border-border bg-card p-5 text-left shadow-xs transition-all duration-200 hover:-translate-y-1 hover:border-topic hover:shadow-[0_16px_32px_-20px_var(--topic)] focus-visible:border-topic focus-visible:ring-3 focus-visible:ring-topic/30 focus-visible:outline-hidden active:translate-y-0"
                >
                  <div className="flex items-start justify-between gap-3">
                    <span className="grid size-12 place-items-center rounded-xl bg-topic text-xl text-topic-foreground" aria-hidden="true">
                      <Tex tex={t.symbol} />
                    </span>
                    <span className="rounded-full bg-topic-soft px-3 py-1 text-xs font-semibold text-topic-ink">{details.grades}</span>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <h3 className="font-display text-xl font-bold">{t.label}</h3>
                    <p className="text-sm leading-relaxed text-muted-foreground">{details.description}</p>
                  </div>
                  <div className="mt-auto flex items-center justify-between gap-2 border-t pt-3 text-sm">
                    <span className="text-muted-foreground">{SUBTOPICS[t.id].length} skills</span>
                    <span className="flex items-center gap-1 font-semibold text-topic-ink">
                      Start
                      <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                    </span>
                  </div>
                </button>
              </li>
            )
          })}
        </ul>
      </section>

      <section aria-labelledby="mission-title" className="flex justify-center">
        <div className="flex w-full max-w-3xl flex-col gap-4 rounded-3xl border-2 border-hint/30 bg-hint-soft p-6 shadow-xs sm:p-8">
          <p className="flex items-center gap-2 text-xs font-semibold tracking-widest text-hint uppercase">
            <Heart className="size-4" aria-hidden="true" />
            Our Mission &amp; Story
          </p>
          <h2 id="mission-title" className="font-display text-2xl font-bold tracking-tight text-balance sm:text-3xl">
            Built by a student, for every student
          </h2>
          <div className="flex flex-col gap-3 leading-relaxed text-pretty">
            <p>
              Radian was created by an 11th-grade student with one goal: to make math accessible, engaging, and exploratory for everyone — from 1st
              graders just learning addition to high schoolers mastering calculus.
            </p>
            <p className="text-muted-foreground">
              Because math was never meant to be a wall of repetitive drills. It is about curiosity and exploration — the joy of asking "what happens
              if…" and finding out for yourself.
            </p>
          </div>
          <p className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
            <Compass className="size-4 text-topic-ink" aria-hidden="true" />
            Explore a topic above and see where your curiosity takes you.
          </p>
        </div>
      </section>
    </main>
  )
}
