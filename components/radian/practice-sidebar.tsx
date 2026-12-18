import { Tex } from '@/components/math'
import { DIFFICULTIES, TOPICS, type Difficulty, type Topic } from '@/lib/problems'
import { POINTS } from '@/lib/score'
import { cn } from '@/lib/utils'

export function PracticeSidebar({
  topic,
  difficulty,
  onTopic,
  onDifficulty,
}: {
  topic: Topic
  difficulty: Difficulty
  onTopic: (t: Topic) => void
  onDifficulty: (d: Difficulty) => void
}) {
  return (
    <aside className="flex flex-col gap-6">
      <section aria-labelledby="topic-heading">
        <h2 id="topic-heading" className="mb-2 text-xs font-semibold tracking-widest text-muted-foreground uppercase">
          Topic
        </h2>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-1">
          {TOPICS.map((t) => {
            const active = t.id === topic
            return (
              <button
                key={t.id}
                type="button"
                data-topic={t.id}
                aria-pressed={active}
                onClick={() => onTopic(t.id)}
                className={cn(
                  'group flex items-center gap-2 rounded-xl border-2 border-transparent bg-card p-2 text-left shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-topic/50 active:scale-[0.98] focus-visible:ring-3 focus-visible:ring-topic/40 focus-visible:outline-hidden sm:gap-3 sm:p-2.5',
                  active && 'border-topic bg-topic-soft shadow-sm',
                )}
              >
                <span
                  className={cn(
                    'grid size-9 shrink-0 place-items-center rounded-lg bg-topic-soft text-topic-ink transition-colors sm:size-10',
                    active && 'bg-topic text-topic-foreground',
                  )}
                >
                  <Tex tex={t.symbol} />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-[15px] font-semibold sm:text-base">{t.label}</span>
                  <span className="hidden truncate text-xs text-muted-foreground lg:block">{t.blurb}</span>
                </span>
              </button>
            )
          })}
        </div>
      </section>

      <section aria-labelledby="difficulty-heading">
        <h2 id="difficulty-heading" className="mb-2 text-xs font-semibold tracking-widest text-muted-foreground uppercase">
          Difficulty
        </h2>
        <div className="grid grid-cols-3 gap-1 rounded-xl border bg-card p-1">
          {DIFFICULTIES.map((d) => {
            const active = d.id === difficulty
            return (
              <button
                key={d.id}
                type="button"
                aria-pressed={active}
                onClick={() => onDifficulty(d.id)}
                className={cn(
                  'rounded-lg px-2 py-2 text-sm font-semibold text-muted-foreground transition-all hover:text-foreground active:scale-95 focus-visible:ring-3 focus-visible:ring-topic/40 focus-visible:outline-hidden',
                  active && 'bg-topic text-topic-foreground hover:text-topic-foreground',
                )}
              >
                {d.label}
                <span className="block text-[11px] font-medium opacity-80">+{POINTS[d.id]} pts</span>
              </button>
            )
          })}
        </div>
      </section>
    </aside>
  )
}
