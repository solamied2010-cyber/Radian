'use client'

import { useId, useMemo, useRef, useState, type PointerEvent } from 'react'

import type { Diagram } from '@/lib/problems'
import { cn } from '@/lib/utils'

const W = 360
const H = 240

function Frame({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <figure className="mt-5 overflow-hidden rounded-2xl border bg-topic-soft/50 p-3">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} className="mx-auto block h-auto w-full max-w-md font-sans select-none">
        {children}
      </svg>
    </figure>
  )
}

const labelClass = 'fill-foreground text-[15px] font-semibold'

function RectangleDiagram({ width, height }: { width: string; height: string }) {
  return (
    <Frame label={`Rectangle with width ${width} and height ${height}`}>
      <rect x={80} y={50} width={200} height={130} rx={4} className="fill-topic-soft stroke-topic" strokeWidth={3} />
      <text x={180} y={205} textAnchor="middle" className={labelClass}>
        {width}
      </text>
      <text x={62} y={120} textAnchor="end" className={labelClass}>
        {height}
      </text>
    </Frame>
  )
}

function CircleDiagram({ radius }: { radius: string }) {
  return (
    <Frame label={`Circle with ${radius}`}>
      <circle cx={180} cy={120} r={90} className="fill-topic-soft stroke-topic" strokeWidth={3} />
      <line x1={180} y1={120} x2={270} y2={120} className="stroke-foreground" strokeWidth={2} strokeDasharray="5 4" />
      <circle cx={180} cy={120} r={4} className="fill-foreground" />
      <text x={225} y={110} textAnchor="middle" className={labelClass}>
        {radius}
      </text>
    </Frame>
  )
}

function RightTriangleDiagram({ legA, legB, hyp, showAngle }: { legA: string; legB: string; hyp: string; showAngle?: boolean }) {
  const A = { x: 70, y: 195 }
  const B = { x: 300, y: 195 }
  const C = { x: 70, y: 45 }
  return (
    <Frame label={`Right triangle with legs ${legA} and ${legB} and hypotenuse ${hyp}${showAngle ? ', angle theta opposite the vertical leg' : ''}`}>
      <polygon points={`${A.x},${A.y} ${B.x},${B.y} ${C.x},${C.y}`} className="fill-topic-soft stroke-topic" strokeWidth={3} strokeLinejoin="round" />
      <path d={`M${A.x + 16},${A.y} V${A.y - 16} H${A.x}`} fill="none" className="stroke-foreground" strokeWidth={1.5} />
      {showAngle && (
        <>
          <path d={`M${B.x - 38},${B.y} A38,38 0 0,1 ${B.x - 31.8},${B.y - 20.7}`} fill="none" className="stroke-topic-ink" strokeWidth={2} />
          <text x={B.x - 58} y={B.y - 8} className="fill-topic-ink text-[16px] font-bold italic">
            θ
          </text>
        </>
      )}
      <text x={A.x - 14} y={(A.y + C.y) / 2 + 5} textAnchor="end" className={labelClass}>
        {legA}
      </text>
      <text x={(A.x + B.x) / 2} y={A.y + 26} textAnchor="middle" className={labelClass}>
        {legB}
      </text>
      <text x={(B.x + C.x) / 2 + 14} y={(B.y + C.y) / 2 - 10} className={labelClass}>
        {hyp}
      </text>
    </Frame>
  )
}

function PrismDiagram({ length, width, height }: { length: string; width: string; height: string }) {
  const x = 70
  const y = 95
  const w = 170
  const h = 105
  const dx = 62
  const dy = -48
  const front = `${x},${y} ${x + w},${y} ${x + w},${y + h} ${x},${y + h}`
  const top = `${x},${y} ${x + dx},${y + dy} ${x + w + dx},${y + dy} ${x + w},${y}`
  const side = `${x + w},${y} ${x + w + dx},${y + dy} ${x + w + dx},${y + h + dy} ${x + w},${y + h}`
  return (
    <Frame label={`Rectangular prism with length ${length}, width ${width} and height ${height}`}>
      <line x1={x} y1={y + h} x2={x + dx} y2={y + h + dy} className="stroke-topic/50" strokeWidth={1.5} strokeDasharray="5 4" />
      <line x1={x + dx} y1={y + h + dy} x2={x + w + dx} y2={y + h + dy} className="stroke-topic/50" strokeWidth={1.5} strokeDasharray="5 4" />
      <line x1={x + dx} y1={y + dy} x2={x + dx} y2={y + h + dy} className="stroke-topic/50" strokeWidth={1.5} strokeDasharray="5 4" />
      <polygon points={top} className="fill-topic/25 stroke-topic" strokeWidth={2.5} strokeLinejoin="round" />
      <polygon points={side} className="fill-topic/35 stroke-topic" strokeWidth={2.5} strokeLinejoin="round" />
      <polygon points={front} className="fill-topic-soft stroke-topic" strokeWidth={2.5} strokeLinejoin="round" />
      <text x={x + w / 2} y={y + h + 24} textAnchor="middle" className={labelClass}>
        {length}
      </text>
      <text x={x - 12} y={y + h / 2 + 5} textAnchor="end" className={labelClass}>
        {height}
      </text>
      <text x={x + w + dx / 2 + 12} y={y + h + dy / 2 + 18} className={labelClass}>
        {width}
      </text>
    </Frame>
  )
}

function TriangleDiagram({ angles, right, isosceles }: { angles: [string, string, string]; right?: boolean; isosceles?: boolean }) {
  const A = { x: 60, y: 205 }
  const B = { x: 300, y: 205 }
  const C = right ? { x: 60, y: 40 } : isosceles ? { x: 180, y: 32 } : { x: 215, y: 40 }
  const pts = [A, B, C]
  const cx = (A.x + B.x + C.x) / 3
  const cy = (A.y + B.y + C.y) / 3
  const inward = (p: { x: number; y: number }, dist: number) => {
    const vx = cx - p.x
    const vy = cy - p.y
    const n = Math.hypot(vx, vy)
    return { x: p.x + (vx / n) * dist, y: p.y + (vy / n) * dist }
  }
  const names = ['bottom left', 'bottom right', 'top']
  return (
    <Frame label={`Triangle with angles: ${angles.map((a, i) => `${names[i]} ${a === '?' ? 'unknown' : a.replace('°', ' degrees')}`).join(', ')}`}>
      <polygon points={pts.map((p) => `${p.x},${p.y}`).join(' ')} className="fill-topic-soft stroke-topic" strokeWidth={3} strokeLinejoin="round" />
      {right && <path d={`M${A.x + 18},${A.y} V${A.y - 18} H${A.x}`} fill="none" className="stroke-foreground" strokeWidth={1.5} />}
      {isosceles && (
        <>
          <line x1={118} y1={112} x2={128} y2={124} className="stroke-foreground" strokeWidth={2} />
          <line x1={232} y1={124} x2={242} y2={112} className="stroke-foreground" strokeWidth={2} />
        </>
      )}
      {pts.map((p, i) => {
        const pos = inward(p, i === 2 ? 46 : 52)
        const unknown = angles[i] === '?'
        return (
          <text
            key={i}
            x={pos.x}
            y={pos.y + 5}
            textAnchor="middle"
            className={cn('text-[15px] font-bold', unknown ? 'fill-topic-ink italic' : 'fill-foreground')}
          >
            {unknown ? 'x' : angles[i]}
          </text>
        )
      })}
    </Frame>
  )
}

function UnitCircleDiagram({ degrees }: { degrees: number }) {
  const cx = 180
  const cy = 125
  const r = 92
  const rad = (degrees * Math.PI) / 180
  const px = cx + r * Math.cos(rad)
  const py = cy - r * Math.sin(rad)
  const arcR = 28
  const ax = cx + arcR * Math.cos(rad)
  const ay = cy - arcR * Math.sin(rad)
  const labelAngle = rad / 2
  return (
    <Frame label={`Unit circle with an angle of ${degrees} degrees measured from the positive x-axis`}>
      <line x1={cx - r - 22} y1={cy} x2={cx + r + 22} y2={cy} className="stroke-muted-foreground" strokeWidth={1.5} />
      <line x1={cx} y1={cy - r - 18} x2={cx} y2={cy + r + 10} className="stroke-muted-foreground" strokeWidth={1.5} />
      <circle cx={cx} cy={cy} r={r} fill="none" className="stroke-topic" strokeWidth={2.5} />
      {degrees > 0 && (
        <path
          d={`M${cx},${cy} L${cx + arcR},${cy} A${arcR},${arcR} 0 ${degrees > 180 ? 1 : 0},0 ${ax},${ay} Z`}
          className="fill-topic/25 stroke-topic-ink"
          strokeWidth={2}
        />
      )}
      <line x1={px} y1={py} x2={px} y2={cy} className="stroke-topic-ink" strokeWidth={1.5} strokeDasharray="4 4" />
      <line x1={cx} y1={cy} x2={px} y2={py} className="stroke-foreground" strokeWidth={2.5} strokeLinecap="round" />
      <circle cx={px} cy={py} r={6} className="fill-topic stroke-card" strokeWidth={2} />
      <text
        x={cx + 48 * Math.cos(labelAngle) + (degrees > 0 ? 0 : 6)}
        y={cy - 48 * Math.sin(labelAngle) + (degrees > 0 ? 5 : -10)}
        textAnchor="middle"
        className="fill-topic-ink text-[14px] font-bold"
      >
        {degrees}°
      </text>
      <text x={cx + r + 26} y={cy + 5} className="fill-muted-foreground text-[13px] italic">x</text>
      <text x={cx + 6} y={cy - r - 8} className="fill-muted-foreground text-[13px] italic">y</text>
      <text x={cx + r + 4} y={cy + 18} className="fill-muted-foreground text-[12px]">1</text>
    </Frame>
  )
}

function GraphDiagram({ fn, label, xMin, xMax, tangentAt, tangentSlope, shade }: Extract<Diagram, { type: 'graph' }>) {
  const clipId = useId()
  const svgRef = useRef<SVGSVGElement>(null)
  const [hoverX, setHoverX] = useState<number | null>(null)

  const pad = { l: 34, r: 16, t: 16, b: 26 }
  const { path, yMin, yMax } = useMemo(() => {
    const samples = Array.from({ length: 121 }, (_, i) => {
      const x = xMin + ((xMax - xMin) * i) / 120
      return { x, y: fn(x) }
    })
    let lo = Math.min(0, ...samples.map((s) => s.y))
    let hi = Math.max(0, ...samples.map((s) => s.y))
    if (hi - lo < 1) hi = lo + 1
    const margin = (hi - lo) * 0.12
    lo -= margin
    hi += margin
    const sx = (x: number) => pad.l + ((x - xMin) / (xMax - xMin)) * (W - pad.l - pad.r)
    const sy = (y: number) => pad.t + ((hi - y) / (hi - lo)) * (H - pad.t - pad.b)
    return { path: samples.map((s, i) => `${i ? 'L' : 'M'}${sx(s.x).toFixed(1)},${sy(s.y).toFixed(1)}`).join(' '), yMin: lo, yMax: hi }
  }, [fn, xMin, xMax, pad.l, pad.r, pad.t, pad.b])

  const sx = (x: number) => pad.l + ((x - xMin) / (xMax - xMin)) * (W - pad.l - pad.r)
  const sy = (y: number) => pad.t + ((yMax - y) / (yMax - yMin)) * (H - pad.t - pad.b)

  const xTicks = []
  for (let x = Math.ceil(xMin); x <= Math.floor(xMax); x++) xTicks.push(x)

  let shadePath = ''
  if (shade) {
    const [a, b] = shade
    const pts = Array.from({ length: 41 }, (_, i) => a + ((b - a) * i) / 40)
    shadePath = `M${sx(a)},${sy(0)} ` + pts.map((x) => `L${sx(x).toFixed(1)},${sy(fn(x)).toFixed(1)}`).join(' ') + ` L${sx(b)},${sy(0)} Z`
  }

  function onMove(e: PointerEvent<SVGSVGElement>) {
    const rect = svgRef.current?.getBoundingClientRect()
    if (!rect) return
    const px = ((e.clientX - rect.left) / rect.width) * W
    const x = xMin + ((px - pad.l) / (W - pad.l - pad.r)) * (xMax - xMin)
    setHoverX(Math.min(xMax, Math.max(xMin, x)))
  }

  const hy = hoverX !== null ? fn(hoverX) : 0
  const fmt = (n: number) => (Math.abs(n) < 0.005 ? '0' : n.toFixed(2).replace(/\.?0+$/, ''))

  return (
    <figure className="mt-5 overflow-hidden rounded-2xl border bg-topic-soft/50 p-3">
      <svg
        ref={svgRef}
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={`Graph of ${label} from x = ${xMin} to x = ${xMax}${tangentAt !== undefined ? `, with a tangent line at x = ${tangentAt}` : ''}${shade ? `, with the area from x = ${shade[0]} to x = ${shade[1]} shaded` : ''}`}
        className="mx-auto block h-auto w-full max-w-md touch-none font-sans select-none"
        onPointerMove={onMove}
        onPointerDown={onMove}
        onPointerLeave={() => setHoverX(null)}
      >
        <defs>
          <clipPath id={clipId}>
            <rect x={pad.l} y={pad.t} width={W - pad.l - pad.r} height={H - pad.t - pad.b} />
          </clipPath>
        </defs>
        {xTicks.map((x) => (
          <g key={x}>
            <line x1={sx(x)} y1={pad.t} x2={sx(x)} y2={H - pad.b} className="stroke-border" strokeWidth={1} />
            <text x={sx(x)} y={H - 8} textAnchor="middle" className="fill-muted-foreground text-[11px]">
              {x}
            </text>
          </g>
        ))}
        <line x1={pad.l} y1={sy(0)} x2={W - pad.r} y2={sy(0)} className="stroke-muted-foreground" strokeWidth={1.5} />
        {xMin <= 0 && xMax >= 0 && <line x1={sx(0)} y1={pad.t} x2={sx(0)} y2={H - pad.b} className="stroke-muted-foreground" strokeWidth={1.5} />}
        <g clipPath={`url(#${clipId})`}>
          {shade && <path d={shadePath} className="fill-topic/30" />}
          <path d={path} fill="none" className="stroke-topic" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
          {tangentAt !== undefined && tangentSlope !== undefined && (
            <>
              <line
                x1={sx(xMin)}
                y1={sy(fn(tangentAt) + tangentSlope * (xMin - tangentAt))}
                x2={sx(xMax)}
                y2={sy(fn(tangentAt) + tangentSlope * (xMax - tangentAt))}
                className="stroke-foreground"
                strokeWidth={1.75}
                strokeDasharray="6 5"
              />
              <circle cx={sx(tangentAt)} cy={sy(fn(tangentAt))} r={5.5} className="fill-foreground stroke-card" strokeWidth={2} />
            </>
          )}
          {hoverX !== null && (
            <>
              <line x1={sx(hoverX)} y1={pad.t} x2={sx(hoverX)} y2={H - pad.b} className="stroke-topic-ink/50" strokeWidth={1} />
              <circle cx={sx(hoverX)} cy={sy(hy)} r={5} className="fill-topic-ink stroke-card" strokeWidth={2} />
            </>
          )}
        </g>
        <text x={W - pad.r - 4} y={pad.t + 14} textAnchor="end" className="fill-topic-ink text-[13px] font-semibold italic">
          {label}
        </text>
        {hoverX !== null && (
          <text x={pad.l + 6} y={pad.t + 14} className="fill-foreground text-[12px] font-semibold tabular-nums">
            ({fmt(hoverX)}, {fmt(hy)})
          </text>
        )}
      </svg>
      <figcaption className="mt-1 text-center text-xs text-muted-foreground">Hover or drag across the graph to trace the curve.</figcaption>
    </figure>
  )
}

export function ProblemDiagram({ diagram }: { diagram: Diagram }) {
  switch (diagram.type) {
    case 'rectangle':
      return <RectangleDiagram {...diagram} />
    case 'circle':
      return <CircleDiagram {...diagram} />
    case 'right-triangle':
      return <RightTriangleDiagram {...diagram} />
    case 'prism':
      return <PrismDiagram {...diagram} />
    case 'triangle':
      return <TriangleDiagram {...diagram} />
    case 'unit-circle':
      return <UnitCircleDiagram {...diagram} />
    case 'graph':
      return <GraphDiagram {...diagram} />
  }
}
