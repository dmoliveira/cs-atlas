import React, { useEffect, useLayoutEffect, useState, useRef } from 'react'
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  Download,
  Printer,
  ListOrdered,
  Lightbulb,
  PencilLine,
  ScanSearch,
  RotateCcw,
  Link2,
} from 'lucide-react'
import Example from './Example.jsx'
import Figure from './figures/Figure.jsx'
import Highlight from './Highlight.jsx'
import { useStudy } from './shared.jsx'
import { readChapter } from './library.js'
import { lessonById } from './catalog.js'
import { chapterFile, courseFile, parts, applicationParts } from './chapters.js'
import { downloadFile } from './files.js'
import { guides } from './practice.js'
import './reader.css'

export function Inline({ text }) {
  return text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g).map((value, i) => {
    if (i % 2 === 0) return value
    return value.startsWith('`') ? (
      <code key={i}>{value.slice(1, -1)}</code>
    ) : (
      <strong key={i}>{value.slice(2, -2)}</strong>
    )
  })
}

export function Prose({ blocks }) {
  return blocks.map((block, i) =>
    typeof block === 'string' ? (
      <p key={i}>
        <Inline text={block} />
      </p>
    ) : block.trial ? (
      <Example key={i} listing={block} />
    ) : (
      <pre key={i}>
        <code>{block.language === 'js' ? <Highlight code={block.code} /> : block.code}</code>
      </pre>
    ),
  )
}

export function CourseNotes({ course }) {
  const [status, set] = useState('')
  async function save() {
    set('loading')
    try {
      const chapters = await Promise.all(course.lessons.map((l) => readChapter(lessonById[l.slug])))
      if (chapters.some((chapter) => !chapter?.application)) throw Error('Incomplete course')
      const data = courseFile(course, chapters, guides)
      downloadFile(course.id + '-course.md', data, 'text/markdown;charset=utf-8')
      set('saved')
    } catch {
      set('error')
    }
  }
  return (
    <div className="courseNotes">
      <div className="split">
        <h2>Lessons</h2>
        <button
          type="button"
          onClick={save}
          disabled={status === 'loading'}
          className="textLink"
          title="All six lessons with the answer key at the end · Markdown"
        >
          <Download size={17} />
          Download course notes
        </button>
      </div>
      <div role="status">
        {status === 'loading'
          ? 'Preparing six lessons…'
          : status === 'error'
            ? 'A lesson could not load. Reload the page when connected and try again.'
            : status === 'saved'
              ? 'Six lessons and the project are in the Markdown file. Answers are at the end.'
              : ''}
      </div>
    </div>
  )
}

export function jump(part) {
  const node = document.getElementById('read-' + part)
  if (!node) return
  node.focus({ preventScroll: true })
  node.scrollIntoView({ block: 'start' })
}

export function ReaderBar({ l, chapter, initial }) {
  const [active, mark] = useState('start')
  const [share, show] = useState(null)
  const bar = useRef(null)
  const sections = parts.filter(
    (id) =>
      !applicationParts.includes(id) || chapter.application?.sections.some((item) => item.part === id),
  )
  const titles = [
    'Introduction',
    chapter.question,
    ...chapter.topics.map((t) => t.title),
    'Walkthrough · ' + chapter.walk.title,
    'Find the first mistake',
    'Challenge · ' + chapter.challenge.title,
    ...(chapter.application?.sections.map((item) => item.title) ?? []),
    'Example and checks',
    'My notes',
  ]
  useEffect(() => {
    let frame
    const measure = () => {
      frame = undefined
      const offset = bar.current.offsetHeight + 25
      const visible = sections.filter(
        (id) => document.getElementById('read-' + id)?.getBoundingClientRect().top <= offset,
      )
      const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 3
      mark(atEnd ? 'notes' : visible.at(-1) || 'start')
    }
    const schedule = () => {
      frame ??= requestAnimationFrame(measure)
    }
    const observer = new ResizeObserver(schedule)
    observer.observe(bar.current.parentElement)
    addEventListener('scroll', schedule, { passive: true })
    if (sections.includes(initial))
      frame = requestAnimationFrame(() => {
        jump(initial)
        measure()
      })
    else schedule()
    return () => {
      observer.disconnect()
      removeEventListener('scroll', schedule)
      cancelAnimationFrame(frame)
    }
  }, [initial])
  useEffect(() => {
    if (!share) return
    const timer = setTimeout(() => show(null), share.copied ? 2400 : 12000)
    return () => clearTimeout(timer)
  }, [share])
  function download() {
    downloadFile(
      l.slug + '-lesson.md',
      chapterFile(l, chapter, guides[l.slug]),
      'text/markdown;charset=utf-8',
    )
  }
  async function copy() {
    const path = location.hash.split('?')[0]
    const q = new URLSearchParams(location.hash.split('?')[1])
    q.set('part', active)
    const url = new URL(path + '?' + q, location.href).href
    try {
      await navigator.clipboard.writeText(url)
      show({ copied: true })
    } catch {
      show({ url })
    }
  }
  return (
    <nav ref={bar} className="readerBar" aria-label="Lesson sections">
      <div className="readerActions">
        <label className="jumpSelect">
          <BookOpen size={17} />
          <select
            aria-label="Jump to lesson section"
            value={active}
            onChange={(e) => jump(e.target.value)}
          >
            {sections.map((p, i) => (
              <option key={p} value={p}>
                {titles[i]}
              </option>
            ))}
          </select>
        </label>
        <span className="readingTime" title="Estimated reading time before exercises">
          {Math.ceil((chapter.words + (chapter.application?.words ?? 0)) / 200)} min read
        </span>
        <button type="button" title="Copy section link" aria-label="Copy section link" onClick={copy}>
          <Link2 />
        </button>
        <button
          type="button"
          title="Download public lesson notes as Markdown"
          aria-label="Download lesson notes"
          onClick={download}
        >
          <Download />
        </button>
        <button
          type="button"
          title="Print lesson"
          aria-label="Print lesson"
          onClick={() => window.print()}
        >
          <Printer />
        </button>
      </div>
      {share && (
        <div className="copyStatus" role="status">
          {share.copied ? (
            'Section link copied'
          ) : (
            <input
              readOnly
              aria-label="Section link"
              value={share.url}
              onFocus={(e) => e.target.select()}
            />
          )}
        </div>
      )}
    </nav>
  )
}
export function Part({ name, label, icon: Icon, title, children }) {
  return (
    <section className={'chapter part-' + name} aria-labelledby={'heading-' + name}>
      <div id={'read-' + name} className="readerTarget" tabIndex={-1}>
        {label && (
          <small>
            <Icon size={17} />
            {label}
          </small>
        )}
        <h2 id={'heading-' + name}>{title}</h2>
      </div>
      {children}
    </section>
  )
}

function Walkthrough({ walk }) {
  const [n, set] = useState(1)
  const length = walk.rows.length
  const stepping = useRef(null)
  function step(event, delta) {
    stepping.current = event.currentTarget.parentElement
    set(n + delta)
  }
  // On a narrow screen each row stacks vertically. Keep the controls beside
  // the new row in view without moving the page on "Show all" or first load.
  useLayoutEffect(() => {
    const footer = stepping.current
    if (!footer) return
    stepping.current = null
    const row = footer.parentElement.querySelector('.activeRow')
    const top = row.getBoundingClientRect().top
    const bottom = footer.getBoundingClientRect().bottom
    if (bottom > innerHeight - 10) scrollBy(0, bottom - innerHeight + 10)
    else if (top < 74) scrollBy(0, top - 74)
  }, [n])
  return (
    <Part name="walkthrough" icon={ListOrdered} label="Step by step" title={walk.title}>
      <Prose blocks={walk.before} />
      <div className="walkTable">
        <div className="rowControls">
          <span role="status" aria-atomic="true">
            {n} of {length} rows
            <span className="visuallyHidden">
              {walk.rows[n - 1].map((cell, i) => walk.columns[i] + ' ' + cell).join('. ')}
            </span>
          </span>
          <button onClick={() => set(n === length ? 1 : length)}>
            {n === length ? 'Start over' : 'Show all rows'}
          </button>
        </div>
        <table aria-label={walk.title}>
          <thead>
            <tr>
              {walk.columns.map((col, j) => (
                <th scope="col" key={j}>
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {walk.rows.map((row, i) => (
              <tr key={i} className={i >= n ? 'laterRow' : i === n - 1 ? 'activeRow' : ''}>
                {row.map((cell, j) =>
                  j === 0 ? (
                    <th scope="row" key={j} data-column={walk.columns[j]}>
                      <span>
                        <Inline text={cell} />
                      </span>
                    </th>
                  ) : (
                    <td key={j} data-column={walk.columns[j]}>
                      <span>
                        <Inline text={cell} />
                      </span>
                    </td>
                  ),
                )}
              </tr>
            ))}
          </tbody>
        </table>
        <div className="rowControls">
          <button onClick={(event) => step(event, -1)} disabled={n === 1}>
            <ChevronLeft size={16} />
            Previous row
          </button>
          <button onClick={(event) => step(event, 1)} disabled={n === length}>
            Next row
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
      <div className={n === length ? 'conclusion' : 'laterRow'}>
        <Prose blocks={walk.after} />
      </div>
    </Part>
  )
}

function Diagnosis({ l, problem }) {
  const { s, update } = useStudy()
  const [pick, select] = useState(null)
  const solved = pick === problem.correct
  function answer(i) {
    if (solved) return
    select(i)
    if (i === problem.correct)
      update((prev) =>
        prev.diagnosed.includes(l.slug) ? prev : { ...prev, diagnosed: [...prev.diagnosed, l.slug] },
      )
  }
  return (
    <Part name="diagnosis" icon={ScanSearch} label="Find the first mistake" title={problem.title}>
      <Prose blocks={problem.prompt} />
      <p className="decisionPrompt">
        Select the earliest incorrect step. Later steps can carry the same mistake forward.
      </p>
      <div className="claims" role="group" aria-labelledby="heading-diagnosis">
        {problem.statements.map((statement, i) => (
          <button
            key={i}
            onClick={() => answer(i)}
            aria-pressed={pick === i}
            aria-disabled={solved}
            className={pick === i ? (solved ? 'valid' : 'invalid') : ''}
          >
            <b>{i + 1}</b>
            <span>
              <Inline text={statement} />
            </span>
          </button>
        ))}
      </div>
      <div role="status" className="diagnosticFeedback">
        {pick !== null && (
          <p>
            <b className={solved ? 'green' : 'miss'}>{solved ? 'You found it.' : 'Try another step.'}</b>{' '}
            <Inline text={problem.feedback[pick]} />
          </p>
        )}
        {pick === null && s.diagnosed.includes(l.slug) && (
          <small className="green">
            <CircleCheck size={16} />
            Previously solved
          </small>
        )}
      </div>
      {solved && (
        <button className="textLink resetDiagnosis" onClick={() => select(null)}>
          <RotateCcw />
          Try again
        </button>
      )}
      <div className="paperAnswer">
        <b>Step {problem.correct + 1}.</b> <Inline text={problem.feedback[problem.correct]} />
      </div>
    </Part>
  )
}

export function Disclosure({ label, blocks }) {
  const [open, set] = useState(false)
  return (
    <div
      className="readerAnswer"
      data-label={
        label === 'a hint' ? 'Hint' : label === 'worked solution' ? 'Worked solution' : 'Model solution'
      }
    >
      <button type="button" aria-expanded={open} onClick={() => set(!open)}>
        <Lightbulb size={18} />
        {open ? 'Hide' : 'Show'} {label}
        <ChevronRight size={17} />
      </button>
      <div className={open ? 'revealedText' : 'paperAnswer'}>
        <Prose blocks={blocks} />
      </div>
    </div>
  )
}

export function Chapter({ l, chapter }) {
  const { challenge, topics } = chapter
  return (
    <>
      <Part name="idea" title={chapter.question}>
        <Prose blocks={chapter.intro} />
      </Part>
      {topics.map(({ title, content }, i) => (
        <Part key={title} name={i === 0 ? 'reasoning' : 'method'} title={title}>
          <Prose blocks={content} />
          {i === 1 && chapter.figure && <Figure model={chapter.figure} />}
        </Part>
      ))}
      <Walkthrough walk={chapter.walk} />
      <Diagnosis l={l} problem={chapter.diagnosis} />
      <Part name="challenge" icon={PencilLine} label="Apply the idea" title={challenge.title}>
        <Prose blocks={challenge.task} />
        <Disclosure label="a hint" blocks={challenge.hint} />
        <Disclosure label="model solution" blocks={challenge.solution} />
      </Part>
    </>
  )
}
export function PrintReview({ l, check }) {
  const guide = guides[l.slug]
  return (
    <div className="paperAnswer paperChecks">
      <h2>Practice questions</h2>
      <p>{l.question}</p>
      {check && <p>{check.followUp}</p>}
      <p>{guide.ask}</p>
      <ol type="A">
        {guide.choices.map((c) => (
          <li key={c}>{c}</li>
        ))}
      </ol>
      <p>{l.task}</p>
      <h2>Check your reasoning</h2>
      <p>
        <b>{l.answer}.</b> {l.why}
      </p>
      {check && (
        <p>
          <b>Follow-up. </b>
          {check.explanation}
        </p>
      )}
      <p>
        <b>{'ABC'[guide.correct]}.</b> {guide.explain}
      </p>
      <p>{guide.walkthrough}</p>
    </div>
  )
}
