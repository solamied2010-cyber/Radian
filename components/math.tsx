import katex from 'katex'
import { Fragment, useMemo } from 'react'

import { cn } from '@/lib/utils'

export function Tex({ tex, block = false, className }: { tex: string; block?: boolean; className?: string }) {
  const html = useMemo(
    () => katex.renderToString(tex, { displayMode: block, throwOnError: false, strict: 'ignore' }),
    [tex, block],
  )
  return <span className={cn(block ? 'block' : 'inline-block', className)} dangerouslySetInnerHTML={{ __html: html }} />
}

/**
 * Renders prose with inline math written between \( and \).
 * We avoid $...$ delimiters on purpose: a stray or unpaired "$" used to leak into
 * the prompt as raw text, which made trig problems hard to read.
 */
export function MathText({ text }: { text: string }) {
  const parts = useMemo(() => text.split(/\\\((.+?)\\\)/g), [text])
  return (
    <>
      {parts.map((part, i) =>
        i % 2 === 1 ? <Tex key={i} tex={part} /> : <Fragment key={i}>{part}</Fragment>,
      )}
    </>
  )
}
