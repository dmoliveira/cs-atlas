import React, { useEffect, useRef, useState } from 'react'
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Box,
  Check,
  ChevronRight,
  FlaskConical,
  Link2,
  Maximize2,
  Minimize2,
  MousePointer2,
  Pause,
  Play,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Video,
} from 'lucide-react'
import { labs } from './models.js'
import { draw } from './draw.js'
import { lessons } from './catalog.js'
import { labLink, labSettings, labSubject, seconds, subjects } from './labSettings.js'
import demos from './data/demos.json'
import chapters from './data/chapters.json'
import { Back, Heading, href } from './shared.jsx'
import './labs.css'

const hints = {
  cube: 'Drag to rotate the cube.',
  descent3d: 'Drag sideways to rotate the surface.',
  triangle: 'Drag the sample around the triangle.',
  bits: 'Tap a bit to flip it.',
  path: 'Tap a row to move the opening.',
  dice: 'Tap a pair to explore its sum.',
  gates: 'Tap an input wire to toggle its bit.',
}
const clamp = (n, min, max) => Math.min(max, Math.max(min, n))
function Canvas({ a, values, change, playing }) {
  const ref = useRef(null),
    drag = useRef(null)
  const [summary, describe] = useState('')
  const direct = Boolean(change && hints[a.id])
  const scale = change ? 2 : 1
  useEffect(() => {
    let live = true
    const paint = () => {
      if (!live) return
      const ctx = ref.current.getContext('2d')
      ctx.setTransform(scale, 0, 0, scale, 0, 0)
      describe(draw(ctx, a.id, values))
    }
    paint()
    if (document.fonts.status !== 'loaded') document.fonts.ready.then(paint)
    return () => {
      live = false
    }
  }, [a, values, scale])
  function pointer(e, first = false) {
    if (!direct || !e.isPrimary) return
    const el = e.currentTarget
    if (first) {
      el.setPointerCapture(e.pointerId)
      drag.current = [e.clientX, e.clientY, ...values]
    }
    if (!drag.current || !el.hasPointerCapture(e.pointerId)) return
    const [startX, startY, u, v, w, s] = drag.current
    const rect = el.getBoundingClientRect()
    const x = (800 * (e.clientX - rect.left)) / rect.width,
      y = (320 * (e.clientY - rect.top)) / rect.height
    const angle = (n) => ((Math.round(n + e.clientX - startX) % 360) + 360) % 360
    if (a.id === 'cube') change([angle(u), clamp(Math.round(v + e.clientY - startY), -80, 80), w, s])
    if (a.id === 'descent3d') change([u, v, angle(w)])
    if (a.id === 'triangle' && x <= 380)
      change([clamp(Math.round((x - 53) / 28), 0, 10), clamp(Math.round((300 - y) / 28), 0, 10)])
    if (a.id === 'path' && x < 480) change([u, v, clamp(Math.round((y - 39) / 48), 0, 5)])
    if (!first) return
    if (a.id === 'bits' && x >= 40 && x <= 760 && y >= 87 && y <= 212) {
      const bit = clamp(Math.round((x - 85) / 90), 0, 7)
      change([u ^ (128 >> bit)])
    }
    if (a.id === 'gates' && x >= 120 && x <= 340) change([u ^ (y % 100 < 60 ? 2 : 1)])
    if (a.id === 'dice' && x >= 43 && y >= 40 && x < 283 && y < 280) {
      change([2 + Math.floor(((x - 43) * v) / 240) + Math.floor(((y - 40) * v) / 240), v])
    }
  }
  return (
    <>
      <canvas
        ref={ref}
        width={800 * scale}
        height={320 * scale}
        role="img"
        aria-label={a.title + '. ' + summary}
        className={direct ? 'drag ' + (a.is3D ? 'rotate' : 'tap') : ''}
        onPointerDown={(e) => pointer(e, true)}
        onPointerMove={(e) => pointer(e)}
        onPointerUp={() => (drag.current = null)}
        onPointerCancel={() => (drag.current = null)}
        onLostPointerCapture={() => (drag.current = null)}
      />
      {change && (
        <div className="readout" aria-live={playing ? 'off' : 'polite'}>
          {summary}
        </div>
      )}
    </>
  )
}

const featured = ['cube', 'graph', 'wave', 'bits', 'descent3d', 'sort', 'triangle', 'tree', 'shuttle']
const sorted = [...labs].sort(
  (a, b) =>
    (featured.indexOf(a.id) < 0 ? 100 : featured.indexOf(a.id)) -
    (featured.indexOf(b.id) < 0 ? 100 : featured.indexOf(b.id)),
)
export function LabCard({ a }) {
  const length = chapters[a.id]?.at(-1)
  return (
    <article className="card linkCard labCard">
      <Canvas a={a} values={a.initial} />
      <div className="cardBody">
        <h2>
          <a href={href('lab/' + a.id)}>{a.title}</a>
          <ArrowUpRight size={19} />
        </h2>
        <p>{a.summary}</p>
        <div className="meta">
          {a.is3D ? <Box /> : <SlidersHorizontal />}
          {a.is3D ? '3D' : '2D'}
          <i />
          <Video />
          {length ? seconds(Math.ceil(length)) : 'Video'}
          <i />
          {labSubject[a.id]}
        </div>
      </div>
    </article>
  )
}
function Gallery() {
  const [topic, select] = useState('All labs')
  const [q, find] = useState('')
  const results = sorted.filter(
    (a) =>
      (topic === 'All labs' || (topic === '3D' ? a.is3D : labSubject[a.id] === topic)) &&
      q
        .trim()
        .toLowerCase()
        .split(/\s+/)
        .every((t) =>
          [
            a.title,
            a.summary,
            a.challenge,
            labSubject[a.id],
            ...lessons.filter((l) => l.lab === a.id).map((l) => l.title),
          ]
            .join(' ')
            .toLowerCase()
            .includes(t),
        ),
  )
  return (
    <>
      <Heading
        tag="Interactive experiments"
        title="Labs"
        desc={
          'Explore ' +
          labs.length +
          ' simulations. Change the inputs, test a prediction or follow a narrated demonstration.'
        }
      />
      <div className="labTools">
        <div className="filters">
          {['All labs', ...Object.keys(subjects), '3D'].map((key) => (
            <button key={key} aria-pressed={topic === key} onClick={() => select(key)}>
              {key}
            </button>
          ))}
        </div>
        <div className="labSearch">
          <Search size={17} />
          <input
            type="search"
            aria-label="Filter labs"
            placeholder="Find a lab"
            value={q}
            onChange={(e) => find(e.target.value)}
          />
        </div>
      </div>
      <div role="status" className="visuallyHidden">
        {results.length} {results.length === 1 ? 'lab' : 'labs'} found
      </div>
      {results.length ? (
        <div className="grid">
          {results.map((a) => (
            <LabCard key={a.id} a={a} />
          ))}
        </div>
      ) : (
        <section className="panel empty">
          <Search />
          <h2>No matching labs</h2>
          <p>Try another word or clear the subject filter.</p>
          <button
            className="btn secondary"
            onClick={() => {
              find('')
              select('All labs')
            }}
          >
            Clear filters
          </button>
        </section>
      )}
    </>
  )
}

function Simulation({ a, values, change, playing, run, expanded, expand }) {
  const [copied, setCopied] = useState('')
  const link = location.href.split('#')[0] + labLink(a.id, values)
  useEffect(() => {
    setCopied('')
  }, [values])
  async function copy() {
    try {
      await navigator.clipboard.writeText(link)
      setCopied('Link copied')
    } catch {
      setCopied('Copy this link')
    }
  }
  return (
    <section className="panel simulation">
      <div className="labBar">
        <small>
          <FlaskConical size={18} /> Interactive lab
        </small>
        <button
          className="icon"
          aria-label={expanded ? 'Exit expanded view' : 'Expand lab'}
          title={expanded ? 'Exit expanded view' : 'Expand lab'}
          onClick={expand}
        >
          {expanded ? <Minimize2 /> : <Maximize2 />}
        </button>
      </div>
      {expanded && (
        <p className="zoomNote">Swipe sideways for the full diagram. Adjust the controls below.</p>
      )}
      <Canvas a={a} values={values} change={change} playing={playing} />
      {hints[a.id] && !expanded && (
        <p className="directHint">
          <MousePointer2 size={16} />
          {hints[a.id]}
        </p>
      )}
      <div className="controls">
        {a.controls.map(([label, min, max, , opts], i) => {
          const set = (e) => change(values.map((v, k) => (k === i ? Number(e.target.value) : v)))
          return (
            <label key={label}>
              {label}
              {opts ? (
                <select aria-label={label} value={values[i]} onChange={set}>
                  {opts.map((o, k) => (
                    <option key={o} value={k}>
                      {o}
                    </option>
                  ))}
                </select>
              ) : (
                <>
                  <output aria-live="off">{values[i]}</output>
                  <input
                    aria-label={label}
                    type="range"
                    min={min}
                    max={max}
                    value={values[i]}
                    onChange={set}
                  />
                </>
              )}
            </label>
          )
        })}
      </div>
      <div className="labActions">
        <button className="btn primary" onClick={run}>
          {playing ? (
            <>
              <Pause /> Pause
            </>
          ) : (
            <>
              <Play /> Animate
            </>
          )}
        </button>
        <button className="btn secondary" onClick={() => change(a.initial)}>
          <RotateCcw />
          Reset lab
        </button>
        <button className="textLink" disabled={playing} onClick={copy}>
          {copied === 'Link copied' ? <Check /> : <Link2 />}
          {copied || 'Share settings'}
        </button>
      </div>
      <span className="visuallyHidden" role="status">
        {copied}
      </span>
      {copied === 'Copy this link' && (
        <input aria-label="Simulation link" readOnly value={link} onFocus={(e) => e.target.select()} />
      )}
    </section>
  )
}

function Lab({ a, query, children, via }) {
  const [values, set] = useState(() => labSettings(a, query))
  const [playing, play] = useState(false)
  const [selected, select] = useState(null)
  const [current, show] = useState(0)
  const [expanded, expand] = useState(false)
  const sim = useRef(null),
    dialog = useRef(null),
    video = useRef(null)
  const steps = demos[a.id],
    times = chapters[a.id]
  const [, min, max] = a.controls[0]
  const jump = Math.max(1, Math.ceil((max - min) / 80))
  function change(next) {
    play(false)
    video.current?.pause()
    select(null)
    set(next)
  }
  useEffect(() => {
    if (!playing) return
    if (values[0] >= max) {
      play(false)
      return
    }
    const timer = setTimeout(
      () => set((v) => [Math.min(max, v[0] + jump), ...v.slice(1)]),
      Math.max(55, Math.min(750, (6500 * jump) / (max - min))),
    )
    return () => clearTimeout(timer)
  }, [playing, values, min, max, jump])
  useEffect(() => {
    if (expanded) {
      video.current?.pause()
      dialog.current.showModal()
      const frame = dialog.current.querySelector('.simulation')
      frame.scrollLeft = Math.max(0, (frame.scrollWidth - frame.clientWidth) / 2)
    } else if (dialog.current.open) {
      dialog.current.close()
      sim.current.querySelector('.labBar button')?.focus({ preventScroll: true })
    }
  }, [expanded])
  function run() {
    select(null)
    video.current?.pause()
    if (!playing && values[0] === max) set([min, ...values.slice(1)])
    play(!playing)
  }
  function load(i) {
    change(steps[i].values)
    select(i)
    sim.current.focus({ preventScroll: true })
    sim.current.scrollIntoView({ block: 'start' })
  }
  function seek(i) {
    if (!times) return
    play(false)
    video.current.currentTime = times[i]
    video.current.focus({ preventScroll: true })
    video.current.scrollIntoView({ block: 'center' })
    video.current.play().catch(() => {})
  }
  const panel = (
    <Simulation
      a={a}
      values={values}
      change={change}
      playing={playing}
      run={run}
      expanded={expanded}
      expand={() => expand(!expanded)}
    />
  )
  return (
    <>
      {via ? (
        <Back path={'path/' + via.step.key}>
          {via.path.title} · Stage {via.step.number}
        </Back>
      ) : (
        <Back path="labs">All labs</Back>
      )}
      <Heading
        title={a.title}
        tag={(a.is3D ? '3D' : '2D') + ' lab / ' + labSubject[a.id]}
        desc={a.summary}
      >
        {children}
      </Heading>
      <div className="columns labStage">
        <div>
          <div ref={sim} tabIndex={-1} className="liveLab">
            {!expanded && panel}
            {selected !== null && (
              <div className="lessonStep">
                <small>
                  Step {selected + 1} · {steps[selected].title}
                </small>
                <p>{steps[selected].lines.join(' ')}</p>
                <button className="textLink" onClick={() => load((selected + 1) % steps.length)}>
                  {selected === 3 ? 'Back to step 1' : 'Load next step'}
                  <ArrowRight />
                </button>
              </div>
            )}
          </div>
          <dialog
            className="labDialog"
            aria-label={a.title + ' expanded'}
            ref={dialog}
            onCancel={(e) => {
              e.preventDefault()
              expand(false)
            }}
          >
            {expanded && panel}
          </dialog>
          <div className="watch">
            <h2 className="sectionTitle">Watch the experiment</h2>
            <video
              controls
              playsInline
              preload="metadata"
              aria-label={a.title + ' demonstration'}
              ref={video}
              src={'./video/' + a.id + '.mp4'}
              onPlay={() => play(false)}
              onTimeUpdate={(e) => {
                if (times)
                  show(
                    Math.min(
                      3,
                      times.findLastIndex((t) => t <= e.currentTarget.currentTime),
                    ),
                  )
              }}
            >
              <track kind="captions" srcLang="en" label="English" src={'./video/' + a.id + '.vtt'} />
            </video>
            <details className="transcript">
              <summary>Video transcript</summary>
              {steps.map((step, i) => (
                <section key={step.title} className={current === i ? 'current' : ''}>
                  <button className="textLink" onClick={() => seek(i)}>
                    <Play size={15} />
                    {seconds(times?.[i] || 0)} · {step.title}
                  </button>
                  <p>{step.lines.join(' ')}</p>
                  <button className="textLink" onClick={() => load(i)}>
                    Try step {i + 1} <ArrowRight />
                  </button>
                </section>
              ))}
            </details>
          </div>
        </div>
        <aside>
          <section className="panel steps">
            <small>
              <SlidersHorizontal size={18} /> Guided steps
            </small>
            <h2>Try each setting</h2>
            <p>Load an example in the lab, then change one input.</p>
            {steps.map((step, i) => (
              <button
                className="preset"
                key={step.title}
                aria-pressed={selected === i}
                onClick={() => load(i)}
              >
                <span>{i + 1}</span>
                {step.title}
                <ChevronRight size={17} />
              </button>
            ))}
          </section>
          <section className="panel tint">
            <small>Lab challenge</small>
            <h3>{a.challenge}</h3>
          </section>
          <section className="panel">
            <small>Related lessons</small>
            {lessons
              .filter((l) => l.lab === a.id)
              .map((l) => (
                <a key={l.slug} className="outlineLink" href={href('lesson/' + l.slug)}>
                  <BookOpen size={17} />
                  {l.title}
                </a>
              ))}
          </section>
        </aside>
      </div>
    </>
  )
}

export default function Labs(props) {
  return props.a ? <Lab {...props} /> : <Gallery />
}
