import React, { useState, useEffect, Suspense, lazy, useRef } from 'react'
import { createRoot } from 'react-dom/client'
import {
  Search,
  Bookmark,
  ArrowRight,
  ArrowLeft,
  ArrowUpRight,
  BookOpen,
  ChevronRight,
  Check,
  Menu,
  X,
  GraduationCap,
  FlaskConical,
  Box,
  ChartNoAxesColumn,
  Download,
  Upload,
  NotebookPen,
  Headphones,
  MessagesSquare,
  CodeXml,
  Heart,
  CircleCheck,
  RotateCcw,
  FolderKanban,
  MessageCircleQuestion,
  Lightbulb,
  ListChecks,
  Trophy,
  Video,
  SlidersHorizontal,
} from 'lucide-react'
import '@fontsource-variable/dm-sans'
import '@fontsource-variable/manrope'
import './style.css'
import { courses, lessons, lessonById, years, repo, support } from './catalog.js'
import {
  storageKey,
  blank,
  parseBackup,
  merge,
  matchAnswer,
  toggle,
  record,
  dueLessons,
  projectSteps,
} from './study.js'
import reading from './data/reading.json'
import { labs } from './models.js'
import { draw } from './draw.js'
import { challenges } from './challenges.js'
const Code = lazy(() => import('./Code.jsx'))

import { Study, useStudy, href, Back, Heading, Art, tones } from './shared.jsx'
const Practice = lazy(() => import('./Practice.jsx'))
const LessonPractice = lazy(() => import('./Practice.jsx').then((m) => ({ default: m.LessonPractice })))
const discussions = repo + '/discussions'
const pad = (n) => String(n).padStart(2, '0')
const doneCount = (s, list) => list.filter((l) => s.completed[l.slug]).length
const menu = [
  ['', 'Home'],
  ['curriculum', 'Curriculum'],
  ['labs', 'Labs'],
  ['practice', 'Practice'],
  ['projects', 'Projects'],
  ['community', 'Community'],
]
const index = [
  ...courses.map((c) => ({ key: 'course/' + c.id, title: c.name, kind: 'Course', body: c.summary })),
  ...lessons.map((l) => ({
    key: 'lesson/' + l.slug,
    title: l.title,
    kind: 'Lesson',
    body: l.course.name + ' ' + l.idea + ' ' + l.example,
  })),
  ...courses.map((c) => ({
    key: 'code/' + c.id,
    title: challenges[c.id].title,
    kind: 'Code',
    body: 'JavaScript coding exercise ' + c.name + ' ' + challenges[c.id].task,
  })),
  ...labs.map((a) => ({ key: 'lab/' + a.id, title: a.title, kind: 'Lab', body: a.summary })),
  ...courses.map((c) => ({
    key: 'project/' + c.id,
    title: c.project.title,
    kind: 'Project',
    body: c.name + ' ' + c.project.build,
  })),
]
function Results({ items }) {
  const { s } = useStudy()
  return (
    <div className="rows">
      {items.map(({ key, title, kind, body }) => (
        <a className="row" key={key} href={href(key)}>
          <div>
            <small>
              {kind}
              {kind === 'Lesson' ? ' · ' + lessonById[key.slice(7)].course.name : ''}
            </small>
            <strong>{title}</strong>
          </div>
          {kind === 'Lesson' && s.completed[key.slice(7)] ? (
            <CircleCheck className="green" />
          ) : (
            <ChevronRight />
          )}
        </a>
      ))}
    </div>
  )
}
function SearchBox({ close }) {
  const dialog = useRef(null)
  const [q, set] = useState('')
  useEffect(() => {
    dialog.current.showModal()
    dialog.current.querySelector('input').focus()
  }, [])
  const terms = q.trim().toLowerCase().split(/\s+/)
  const result = q.trim()
    ? index
        .filter((i) => terms.every((t) => (i.title + ' ' + i.body).toLowerCase().includes(t)))
        .sort(
          (a, b) =>
            Number(b.title.toLowerCase().includes(terms[0])) -
            Number(a.title.toLowerCase().includes(terms[0])),
        )
    : index.slice(0, 6)
  return (
    <dialog
      aria-label="Search CS Atlas"
      ref={dialog}
      onCancel={close}
      onClick={(e) => {
        if (e.target === dialog.current || e.target.closest('a')) close()
      }}
    >
      <div>
        <div className="searchInput">
          <Search />
          <input
            aria-label="Search the atlas"
            placeholder="Search courses, lessons, labs and projects"
            value={q}
            onChange={(e) => set(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && result.length) {
                location.hash = href(result[0].key)
                close()
              }
            }}
          />
          <button className="icon" aria-label="Close search" onClick={close}>
            <X />
          </button>
        </div>
        <div className="scroll">
          <p role="status">{q ? result.length + ' matches' : 'Year 1 courses'}</p>
          <Results items={result} />
        </div>
      </div>
    </dialog>
  )
}
function Brand() {
  return (
    <a href="#/" className="brand">
      <img width="37" height="39" alt="" src="./mark.svg" />
      CS Atlas
    </a>
  )
}
function Header({ section }) {
  const [search, setSearch] = useState(false),
    [open, setOpen] = useState(false)
  const { s } = useStudy()
  const active =
    { course: 'curriculum', lesson: 'curriculum', lab: 'labs', project: 'projects', code: 'projects' }[
      section
    ] ?? section
  useEffect(() => {
    function handle(e) {
      if (e.key.toLowerCase() === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        setSearch(true)
      }
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', handle)
    return () => window.removeEventListener('keydown', handle)
  }, [])
  return (
    <>
      <header
        onClick={(e) => {
          if (e.target.closest('a')) setOpen(false)
        }}
      >
        <div className="wrap bar">
          <Brand />
          <nav aria-label="Main" className={open ? 'open' : ''}>
            {menu.map(([url, label]) => (
              <a key={url} href={href(url)} aria-current={active === url ? 'page' : undefined}>
                {label}
              </a>
            ))}
          </nav>
          <div className="tools">
            <button
              aria-label="Search ⌘ K"
              aria-keyshortcuts="Meta+k Control+k"
              className="search"
              onClick={() => {
                setOpen(false)
                setSearch(true)
              }}
            >
              <Search size={18} />
              <span>Search</span>
              <kbd>⌘ K</kbd>
            </button>
            <a href="#/saved" aria-label="Bookmarks" title="Bookmarks" className="icon">
              <Bookmark size={21} fill={s.saved.length ? 'currentColor' : 'none'} />
            </a>
            <a href="#/progress" className="progressLink" aria-label="My progress">
              <ChartNoAxesColumn size={18} strokeWidth={2.7} />
              <span>My progress</span>
            </a>
            <button
              aria-label="Navigation menu"
              aria-expanded={open}
              className="menu icon"
              onClick={() => setOpen(!open)}
            >
              {open ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </header>
      {search && <SearchBox close={() => setSearch(false)} />}
    </>
  )
}
function Save({ item }) {
  const { s, update } = useStudy()
  const saved = s.saved.includes(item),
    name = index.find((i) => i.key === item).title
  return (
    <button
      className="save icon"
      title={saved ? 'Remove bookmark' : 'Bookmark'}
      aria-label={(saved ? 'Remove bookmark for ' : 'Bookmark ') + name}
      aria-pressed={saved}
      onClick={() => update((v) => ({ ...v, saved: toggle(v.saved, item) }))}
    >
      <Bookmark fill={saved ? 'currentColor' : 'none'} size={19} />
    </button>
  )
}
function CourseCard({ c }) {
  const { s } = useStudy(),
    count = doneCount(s, c.lessons)
  return (
    <article className={'card tone' + tones[c.art]}>
      <div className="cover">
        <span className="num">{pad(c.number)}</span>
        <Art n={c.art} />
        <Save item={'course/' + c.id} />
      </div>
      <div className="cardBody">
        <h3>
          <a href={href('course/' + c.id)}>{c.name}</a>
          <ArrowUpRight size={20} />
        </h3>
        <p>{c.summary}</p>
        <div className="meta">
          <BookOpen />{' '}
          {count ? count + ' / ' + c.lessons.length + ' complete' : c.lessons.length + ' lessons'}
          <i />
          <FolderKanban /> 1 project
        </div>
        {count > 0 && (
          <progress aria-label={c.name + ' progress'} value={count} max={c.lessons.length} />
        )}
      </div>
    </article>
  )
}
function YearTabs() {
  const { s, patch } = useStudy()
  return (
    <div className="years" aria-label="Select year">
      {years.map((name, i) => (
        <button
          key={name}
          aria-pressed={s.year === i + 1}
          title={name}
          onClick={() => patch({ year: i + 1 })}
        >
          Year {i + 1}
        </button>
      ))}
    </div>
  )
}
function Home() {
  const { s } = useStudy()
  const current = lessonById[s.last]
  const next =
    lessons.slice(Math.max(0, lessons.indexOf(current))).find((l) => !s.completed[l.slug]) ||
    lessons.find((l) => !s.completed[l.slug])
  return (
    <>
      <section className="hero">
        <div className="heroText">
          <div className="eyebrow">
            <GraduationCap size={20} /> Open learning platform
          </div>
          <h1>
            Computer Science
            <br />
            <em>&amp; Engineering</em>
          </h1>
          <p>
            From first principles to advanced systems. Learn by doing with interactive lessons, labs, and
            real-world projects.
          </p>
          <div className="actions">
            <a className="btn primary" href={next ? href('lesson/' + next.slug) : '#/progress'}>
              {next ? (current ? 'Continue learning' : 'Start learning') : 'Review progress'}{' '}
              <ArrowRight />
            </a>
            <a className="btn secondary" href="#/labs">
              <FlaskConical />
              Explore labs
            </a>
          </div>
        </div>
      </section>
      <div className="pathHead">
        <h2>Learning path</h2>
        <YearTabs />
      </div>
      <div className="grid">
        {courses
          .filter((c) => c.year === s.year)
          .map((c) => (
            <CourseCard key={c.id} c={c} />
          ))}
      </div>
      <div className="center">
        <a className="btn secondary" href="#/curriculum">
          Full curriculum <ArrowRight />
        </a>
      </div>
      <div className="band">
        <div>
          <h2>Build alongside other learners</h2>
          <p>Compare solutions, ask questions, and share your projects.</p>
        </div>
        <a className="btn primary" href="#/community">
          <MessagesSquare />
          Community
        </a>
      </div>
    </>
  )
}
function Curriculum({ projects }) {
  const { s } = useStudy()
  return (
    <>
      <Heading
        tag={projects ? 'Project studio' : 'Four-year path'}
        title={projects ? 'Projects' : 'Curriculum'}
        desc={
          projects
            ? 'Build something for each course. Track the build, verification and extension separately.'
            : courses.length +
              ' courses, ' +
              lessons.length +
              ' lessons and ' +
              courses.length +
              ' projects. Follow the sequence or jump to any subject.'
        }
      />
      {projects && (
        <a className="codeInvite" href="#/code">
          <span className="square">
            <CodeXml />
          </span>
          <div>
            <strong>JavaScript exercises</strong>
            <p>
              Try a smaller piece of each project in your browser. {s.solved.length} of {courses.length}{' '}
              solved.
            </p>
          </div>
          <ArrowRight />
        </a>
      )}
      <YearTabs />
      <h2 className="sectionTitle">{years[s.year - 1]}</h2>
      {!projects && (
        <details className="panel pace">
          <summary>
            Suggested schedule for terms {2 * s.year - 1} and {2 * s.year}
          </summary>
          <p>
            Allow 15 weeks for each term. Give each course five weeks. Study two lessons a week for three
            weeks, combining the reading with practice. Build your project in week four. In week five,
            run the verification cases, attempt the extension and present your results.
          </p>
          {[0, 1].map((offset) => (
            <div key={offset}>
              <h3>Term {2 * s.year - 1 + offset}</h3>
              {courses
                .filter((c) => c.year === s.year)
                .slice(3 * offset, 3 * offset + 3)
                .map((c, j) => (
                  <a className="textLink" key={c.id} href={href('course/' + c.id)}>
                    Weeks {j * 5 + 1}–{j * 5 + 5} · {c.name}
                    <ChevronRight />
                  </a>
                ))}
            </div>
          ))}
        </details>
      )}
      {projects ? (
        <div className="grid">
          {courses
            .filter((c) => c.year === s.year)
            .map((c) => (
              <article key={c.id} className="panel linkCard">
                <div className="split">
                  <small>{c.name}</small>
                  <Save item={'project/' + c.id} />
                </div>
                <h3>
                  <a href={href('project/' + c.id)}>{c.project.title}</a>
                </h3>
                <p>{c.project.build}</p>
                <strong>
                  {s.milestones.filter((k) => k.startsWith(c.id + '/')).length} / 3 milestones{' '}
                  <ArrowRight />
                </strong>
              </article>
            ))}
        </div>
      ) : (
        <div className="rows">
          {courses
            .filter((c) => c.year === s.year)
            .map((c) => (
              <a className="row courseRow" href={href('course/' + c.id)} key={c.id}>
                <Art n={c.art} />
                <div>
                  <small>
                    Course {pad(c.number)} · {doneCount(s, c.lessons)} / {c.lessons.length}
                  </small>
                  <h3>{c.name}</h3>
                  <p>{c.lessons.map((l) => l.title).join(' · ')}</p>
                </div>
                <ChevronRight />
              </a>
            ))}
        </div>
      )}
    </>
  )
}
function Course({ c }) {
  const book = reading[c.id]
  const { s } = useStudy()
  const linked = labs.filter((a) => c.lessons.some((l) => l.lab === a.id))
  return (
    <>
      <Back path="curriculum">Curriculum</Back>
      <Heading tag={'Year ' + c.year + ' / Course ' + pad(c.number)} title={c.name} desc={c.summary}>
        <Save item={'course/' + c.id} />
      </Heading>
      <div className="columns">
        <div>
          <h2>Lessons</h2>
          <div className="rows">
            {c.lessons.map((l, i) => (
              <a key={l.slug} className="row" href={href('lesson/' + l.slug)}>
                <span className="square">{s.completed[l.slug] ? <Check /> : pad(i + 1)}</span>
                <div>
                  <strong>{l.title}</strong>
                  <p>{l.idea.split('. ')[0]}.</p>
                </div>
                <ChevronRight />
              </a>
            ))}
          </div>
        </div>
        <aside>
          <div className="panel">
            <small>
              <ListChecks size={18} /> Course practice
            </small>
            <p>
              Test your reasoning across all {c.lessons.length} lessons. Get feedback after each
              question.
            </p>
            <a className="textLink" href={href('practice/' + c.id)}>
              Practice this course <ArrowRight />
            </a>
          </div>
          <div className="panel">
            <small>Course project</small>
            <h3>{c.project.title}</h3>
            <p>{c.project.build}</p>
            <a className="textLink" href={href('project/' + c.id)}>
              Open project <ArrowRight />
            </a>
            <a className="textLink" href={href('code/' + c.id)}>
              <CodeXml /> Try the coding exercise
            </a>
          </div>
          <div className="panel">
            <small>Further reading</small>
            <a className="textLink" href={book.url}>
              {book.title}
              <ArrowUpRight />
            </a>
            <p>{book.task}</p>
          </div>
          {linked.length > 0 && (
            <div className="panel">
              <h3>Related labs</h3>
              {linked.map((a) => (
                <a key={a.id} className="textLink" href={href('lab/' + a.id)}>
                  <FlaskConical />
                  {a.title}
                </a>
              ))}
            </div>
          )}
        </aside>
      </div>
    </>
  )
}
function Checkpoint({ l }) {
  const { s, update } = useStudy(),
    [answer, setAnswer] = useState(''),
    [result, setResult] = useState('')
  const complete = s.completed[l.slug],
    correct = result === 'correct'
  const due = dueLessons(s).filter((item) => item.slug !== l.slug)
  const [review] = useState(() => complete?.due <= Date.now())
  const [revealed, show] = useState(false)
  function submit(e) {
    e.preventDefault()
    if (!matchAnswer(answer, l.answer)) {
      setResult('miss')
      return
    }
    setResult('correct')
    update((v) => record(v, l.slug))
  }
  return (
    <section className="panel quiz">
      <small>
        <ListChecks size={19} /> {review ? 'Scheduled review' : 'Knowledge check'}
      </small>
      <h3>{l.question}</h3>
      <form className="actions" onSubmit={submit}>
        <input
          required
          aria-label="Numeric answer"
          autoComplete="off"
          value={answer}
          onChange={(e) => {
            setAnswer(e.target.value)
            setResult('')
          }}
          placeholder="Your answer (number)"
        />
        <button className="btn primary">Check answer</button>
      </form>
      <div role="status">
        {correct ? (
          <p className="green">
            <b>Correct. </b>
            {l.why}
          </p>
        ) : result === 'miss' ? (
          <p className="miss">Try again. Enter a number without units or a percent sign.</p>
        ) : null}
      </div>
      {!correct && (
        <button className="textLink" onClick={() => show(!revealed)}>
          {revealed ? 'Hide solution' : 'Show solution'}
        </button>
      )}
      {revealed && !correct && (
        <p>
          <b>{l.answer}. </b>
          {l.why}
        </p>
      )}
      {complete && (
        <p className="status">
          <CircleCheck size={17} />
          Completed ·{' '}
          {complete.due <= Date.now()
            ? 'Review due'
            : 'Next review ' + new Date(complete.due).toLocaleDateString()}
        </p>
      )}
      {review && correct && due.length > 0 && (
        <a className="textLink" href={href('lesson/' + due[0].slug)}>
          Next review <ArrowRight />
        </a>
      )}
    </section>
  )
}
function Lesson({ l }) {
  const { s, update, patch } = useStudy()
  const c = l.course,
    next = c.lessons[l.number],
    prev = c.lessons[l.number - 2]
  useEffect(() => {
    patch({ last: l.slug, year: c.year })
  }, [l.slug])
  return (
    <>
      <Back path={'course/' + c.id}>{c.name}</Back>
      <Heading
        tag={'Year ' + c.year + ' / Lesson ' + l.number + ' of ' + c.lessons.length}
        title={l.title}
      >
        <Save item={'lesson/' + l.slug} />
      </Heading>
      <div className="columns">
        <div className="reading">
          <p className="lead">{l.idea}</p>
          <div className="listen">
            <span>
              <Headphones size={19} />
              Listen to the introduction
            </span>
            <audio
              aria-label="Lesson introduction"
              controls
              preload="metadata"
              src={'./audio/' + l.slug + '.mp3'}
            />
          </div>
          <div className="example">
            <h2>
              <Lightbulb size={22} /> Worked example
            </h2>
            <p>{l.example}</p>
          </div>
          {l.lab && (
            <a className="labLink" href={href('lab/' + l.lab)}>
              <FlaskConical />
              Try the {labs.find((a) => a.id === l.lab).title} lab <ArrowRight />
            </a>
          )}
          <Checkpoint l={l} />
          <Suspense fallback={<p role="status">Opening practice…</p>}>
            <LessonPractice l={l} />
          </Suspense>
          <label className="note">
            <NotebookPen size={18} />
            My notes
            <textarea
              maxLength={8000}
              rows="4"
              placeholder="Write your reasoning here. Saved in this browser."
              value={s.notes[l.slug] || ''}
              onChange={(e) => {
                const value = e.target.value
                update((v) => ({ ...v, notes: { ...v.notes, [l.slug]: value } }))
              }}
            />
          </label>
          <div className="split">
            <a className="textLink" href={href(prev ? 'lesson/' + prev.slug : 'course/' + c.id)}>
              <ArrowLeft />
              {prev ? 'Previous' : 'Course'}
            </a>
            <a className="btn primary" href={href(next ? 'lesson/' + next.slug : 'project/' + c.id)}>
              {next ? 'Next lesson' : 'Course project'} <ArrowRight />
            </a>
          </div>
        </div>
        <aside>
          <div className="panel">
            <small>In this course</small>
            {c.lessons.map((item, i) => (
              <a
                className={'outlineLink ' + (item.slug === l.slug ? 'active' : '')}
                key={item.slug}
                href={href('lesson/' + item.slug)}
              >
                {s.completed[item.slug] ? <CircleCheck className="green" size={17} /> : pad(i + 1)}{' '}
                {item.title}
              </a>
            ))}
            <a className="outlineLink" href={href('practice/' + c.id)}>
              <ListChecks size={17} /> Course practice
            </a>
            <a className="outlineLink" href={href('project/' + c.id)}>
              <FolderKanban size={17} />
              Project
            </a>
            <a className="outlineLink" href={href('code/' + c.id)}>
              <CodeXml size={17} /> Coding exercise
            </a>
          </div>
          <div className="panel">
            <h3>Stuck on a step?</h3>
            <p>Share the lesson link, what you tried, and where your prediction changed.</p>
            <a className="textLink" href={discussions + '/categories/q-a'}>
              Ask the community <ArrowUpRight />
            </a>
          </div>
        </aside>
      </div>
    </>
  )
}
function Project({ c }) {
  const { s, update } = useStudy()
  const next = courses[c.number]
  return (
    <>
      <Back path="projects">All projects</Back>
      <Heading tag={c.name} title={c.project.title} desc="Check off each milestone as you work.">
        <Save item={'project/' + c.id} />
      </Heading>
      <div className="columns">
        <div className="reading">
          <a className="codeInvite" href={href('code/' + c.id)}>
            <span className="square">
              <CodeXml />
            </span>
            <div>
              <small>{s.solved.includes(c.id) ? 'Exercise solved' : 'Try it in your browser'}</small>
              <strong>{challenges[c.id].title}</strong>
            </div>
            <ArrowRight />
          </a>
          {projectSteps.map((step, i) => {
            const key = c.id + '/' + step
            return (
              <label key={key} className="panel milestone">
                <input
                  type="checkbox"
                  checked={s.milestones.includes(key)}
                  onChange={() => update((v) => ({ ...v, milestones: toggle(v.milestones, key) }))}
                />
                <span>
                  <b>{['Build', 'Verify', 'Extend'][i]}</b>
                  {c.project[step]}
                </span>
              </label>
            )
          })}
          <div className="actions">
            <a className="btn primary" href={discussions + '/categories/show-and-tell'}>
              Share your work <ArrowUpRight />
            </a>
            {next ? (
              <a className="btn secondary" href={href('course/' + next.id)}>
                Next course <ArrowRight />
              </a>
            ) : (
              <a className="btn secondary" href="#/progress">
                My progress
              </a>
            )}
          </div>
        </div>
        <aside className="panel">
          <h2>Prepare a walkthrough</h2>
          <p>
            Include a working example, one failed test you fixed, and a decision you would revisit with
            more time.
          </p>
          <a className="textLink" href={href('course/' + c.id)}>
            Revisit lessons <ArrowRight />
          </a>
        </aside>
      </div>
    </>
  )
}
function Canvas({ lab, values, onChange }) {
  const ref = useRef(null),
    start = useRef(null)
  const [summary, setSummary] = useState('')
  const drag = lab.id === 'cube' && onChange
  useEffect(() => {
    let live = true
    const paint = () => {
      if (!live) return
      const ctx = ref.current.getContext('2d')
      ctx.setTransform(2, 0, 0, 2, 0, 0)
      setSummary(draw(ctx, lab.id, values))
    }
    paint()
    document.fonts.ready.then(paint)
    return () => {
      live = false
    }
  }, [lab, values])
  return (
    <>
      <canvas
        className={drag ? 'drag' : ''}
        ref={ref}
        width="1600"
        height="640"
        role="img"
        aria-label={lab.title + '. ' + summary}
        onPointerDown={(e) => {
          if (drag) {
            e.currentTarget.setPointerCapture(e.pointerId)
            start.current = [e.clientX, e.clientY, ...values]
          }
        }}
        onPointerUp={() => (start.current = null)}
        onPointerCancel={() => (start.current = null)}
        onPointerMove={(e) => {
          if (start.current && e.currentTarget.hasPointerCapture(e.pointerId)) {
            const [x, y, yaw, pitch, d, o] = start.current
            onChange([
              ((Math.round(yaw + e.clientX - x) % 360) + 360) % 360,
              Math.min(80, Math.max(-80, Math.round(pitch + e.clientY - y))),
              d,
              o,
            ])
          }
        }}
      />
      {onChange && (
        <div className="readout" aria-live="polite">
          {summary}
        </div>
      )}
    </>
  )
}
function Labs() {
  return (
    <>
      <Heading
        tag="Interactive experiments"
        title="Labs"
        desc="Change a parameter, predict the result, then compare it with the simulation. Each lab includes a short video."
      />
      <div className="grid">
        {labs.map((a) => (
          <article className="card linkCard" key={a.id}>
            <Canvas lab={a} values={a.initial} />
            <div className="cardBody">
              <h2>
                <a href={href('lab/' + a.id)}>{a.title}</a>
                <ArrowUpRight size={19} />
              </h2>
              <p>{a.summary}</p>
              <div className="meta">
                {a.id === 'cube' ? <Box /> : <SlidersHorizontal />}
                {a.id === 'cube' ? '3D' : '2D'}
                <i />
                <Video />
                Video
              </div>
            </div>
          </article>
        ))}
      </div>
    </>
  )
}
function Lab({ a }) {
  const [values, set] = useState(a.initial)
  return (
    <>
      <Back path="labs">All labs</Back>
      <Heading tag={a.id === 'cube' ? '3D lab' : '2D lab'} title={a.title} desc={a.summary}>
        <Save item={'lab/' + a.id} />
      </Heading>
      <div className="columns">
        <div>
          <div className="panel simulation">
            <Canvas lab={a} values={values} onChange={set} />
            <div className="controls">
              {a.controls.map(([label, min, max, , opts], i) => (
                <label key={label}>
                  {label}
                  {opts ? (
                    <select
                      value={values[i]}
                      onChange={(e) => set(values.map((v, k) => (k === i ? Number(e.target.value) : v)))}
                    >
                      {opts.map((o, k) => (
                        <option key={o} value={k}>
                          {o}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <>
                      <output>{values[i]}</output>
                      <input
                        aria-label={label}
                        type="range"
                        min={min}
                        max={max}
                        value={values[i]}
                        onChange={(e) =>
                          set(values.map((v, k) => (k === i ? Number(e.target.value) : v)))
                        }
                      />
                    </>
                  )}
                </label>
              ))}
            </div>
            <button className="textLink" onClick={() => set(a.initial)}>
              <RotateCcw />
              Reset lab
            </button>
          </div>
          <h2 className="sectionTitle">Watch the experiment</h2>
          <p>
            Silent demonstration with on-screen values. Change {a.controls[0][0].toLowerCase()} above to
            repeat the steps at your own pace.
          </p>
          <video
            controls
            playsInline
            preload="metadata"
            aria-label={a.title + ' demonstration'}
            src={'./video/' + a.id + '.mp4'}
          />
        </div>
        <aside>
          <div className="panel tint">
            <small>Lab challenge</small>
            <h3>{a.challenge}</h3>
          </div>
          <div className="panel">
            <small>Related lessons</small>
            {lessons
              .filter((l) => l.lab === a.id)
              .map((l) => (
                <a key={l.slug} className="outlineLink" href={href('lesson/' + l.slug)}>
                  <BookOpen size={17} />
                  {l.title}
                </a>
              ))}
          </div>
        </aside>
      </div>
    </>
  )
}
function Community() {
  return (
    <>
      <Heading
        title="Community"
        tag="GitHub Discussions"
        desc="Learn with other readers. Browse openly or sign in to GitHub to post. Your notes stay private until you choose to share them."
      />
      <div className="grid">
        {[
          [
            MessageCircleQuestion,
            'Ask a question',
            'Include the lesson link, your attempt and the first step that surprised you.',
            'q-a',
          ],
          [
            Trophy,
            'Show and tell',
            'Share a project, a diagram or a different solution. Include instructions for trying it.',
            'show-and-tell',
          ],
          [
            Lightbulb,
            'Suggest an idea',
            'Describe a new lab or an improvement that would make a topic easier to grasp.',
            'ideas',
          ],
        ].map(([Icon, title, body, slug]) => (
          <article key={title} className="panel linkCard">
            <span className="square">
              <Icon />
            </span>
            <h2>
              <a href={discussions + '/categories/' + slug}>{title}</a> <ArrowUpRight />
            </h2>
            <p>{body}</p>
          </article>
        ))}
      </div>
      <div className="band">
        <div>
          <h2>Contribute to CS Atlas</h2>
          <p>Read the contribution guide or report a mistake in a lesson.</p>
        </div>
        <div className="actions">
          <a className="btn secondary" href={repo + '/issues/new'}>
            Report an issue
          </a>
          <a className="btn primary" href={repo + '/blob/main/CONTRIBUTING.md'}>
            Contribution guide <ArrowUpRight />
          </a>
        </div>
      </div>
    </>
  )
}
function Saved() {
  const { s } = useStudy()
  return (
    <>
      <Heading
        title="Bookmarks"
        desc="Your saved courses, lessons, labs, coding exercises and projects."
      />
      {s.saved.length ? (
        <Results
          items={s.saved
            .slice()
            .reverse()
            .map((k) => index.find((i) => i.key === k))}
        />
      ) : (
        <div className="panel empty">
          <Bookmark />
          <h2>Save your first topic</h2>
          <p>Use the bookmark icon to keep a course, lesson, lab or project here.</p>
          <a className="btn primary" href="#/curriculum">
            Browse curriculum <ArrowRight />
          </a>
        </div>
      )}
    </>
  )
}
function Backup() {
  const { s, update } = useStudy()
  const [message, setMessage] = useState('')
  function download() {
    const link = document.createElement('a')
    link.href = URL.createObjectURL(new Blob([JSON.stringify(s, null, 2)], { type: 'application/json' }))
    link.download = 'cs-atlas-progress.json'
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 2000)
  }
  async function restore(e) {
    const file = e.target.files?.[0]
    if (!file) return
    e.target.value = ''
    try {
      if (file.size > 6000000) throw Error()
      const incoming = parseBackup(await file.text())
      update((v) => merge(v, incoming))
      setMessage('Backup merged. Existing notes and code drafts were kept.')
    } catch {
      setMessage('Could not read this CS Atlas backup. Your data is unchanged.')
    }
  }
  return (
    <section className="panel">
      <h3>Take your progress with you</h3>
      <p>
        Data lives in this browser. Export before clearing site data or changing devices. Import combines
        progress and bookmarks, keeping existing notes and code drafts on conflicts.
      </p>
      <div className="actions">
        <button className="btn secondary" onClick={download}>
          <Download />
          Export
        </button>
        <label className="btn secondary upload">
          <Upload />
          Import
          <input aria-label="Import backup" type="file" accept=".json" onChange={restore} />
        </label>
      </div>
      <p role="status">{message}</p>
    </section>
  )
}
function Progress() {
  const { s } = useStudy()
  const due = dueLessons(s),
    count = doneCount(s, lessons)
  const [view, set] = useState('Review')
  const next = lessons.find((l) => !s.completed[l.slug])
  const groups = {
    Review: due,
    Completed: lessons.filter((l) => s.completed[l.slug]),
    Notes: lessons.filter((l) => s.notes[l.slug]?.trim()),
  }
  return (
    <>
      <Heading
        title="My progress"
        desc="Answer a lesson check correctly to complete it. Review it after 1, 3, 7, 14 and then every 30 days."
      />
      <div className="columns">
        <div>
          <section className="panel stats">
            <div className="split">
              <h2>
                {count} / {lessons.length} lessons
              </h2>
              <strong>{Math.round((count / lessons.length) * 100)}%</strong>
            </div>
            <progress aria-label="Course completion" max={lessons.length} value={count} />
            <p>
              {s.milestones.length} / {courses.length * projectSteps.length} project milestones ·{' '}
              {s.saved.length} bookmarks
            </p>
            {next && (
              <a className="textLink" href={href('lesson/' + next.slug)}>
                Next up · {next.title} <ArrowRight />
              </a>
            )}
          </section>
          <div className="years views">
            {Object.keys(groups).map((key) => (
              <button key={key} aria-pressed={view === key} onClick={() => set(key)}>
                {key} ({groups[key].length})
              </button>
            ))}
          </div>
          <div className="rows">
            {groups[view].map((l) => (
              <a key={l.slug} className="row" href={href('lesson/' + l.slug)}>
                <div>
                  <strong>{l.title}</strong>
                  <p>
                    {view === 'Notes'
                      ? s.notes[l.slug]
                      : 'Review ' + new Date(s.completed[l.slug].due).toLocaleDateString()}
                  </p>
                </div>
                <ChevronRight />
              </a>
            ))}
          </div>
          {!groups[view].length && (
            <p>
              {view === 'Review'
                ? 'No reviews due today.'
                : view === 'Completed'
                  ? 'Finish a knowledge check to add a lesson.'
                  : 'Write notes on a lesson to see them here.'}
            </p>
          )}
        </div>
        <aside>
          <section className="panel">
            <h3>Coursework by year</h3>
            {years.map((year, i) => (
              <p className="split" key={year}>
                {year}
                <strong>
                  {doneCount(
                    s,
                    lessons.filter((l) => l.course.year === i + 1),
                  )}
                  /{lessons.filter((l) => l.course.year === i + 1).length}
                </strong>
              </p>
            ))}
          </section>
          <section className="panel">
            <small>
              <ListChecks size={18} /> Concept practice
            </small>
            <p>
              {Object.keys(s.concepts).length} of {lessons.length} questions tried ·{' '}
              {Object.values(s.concepts).filter((a) => !a.correct).length} to revisit
            </p>
            <a
              className="textLink"
              href={
                Object.values(s.concepts).some((a) => !a.correct) ? '#/practice/missed' : '#/practice'
              }
            >
              Open practice <ArrowRight />
            </a>
          </section>
          <section className="panel">
            <small>
              <CodeXml size={18} /> JavaScript
            </small>
            <p>
              {s.solved.length} of {courses.length} coding exercises solved
            </p>
            <a className="textLink" href="#/code">
              Open coding exercises <ArrowRight />
            </a>
          </section>
          <Backup />
        </aside>
      </div>
    </>
  )
}
function route(path) {
  const [section, id] = path.split('/')
  const c = courses.find((c) => c.id === id),
    l = Object.hasOwn(lessonById, id) && lessonById[id],
    a = labs.find((a) => a.id === id)
  switch (section) {
    case '':
      return [<Home />, 'Computer Science & Engineering']
    case 'curriculum':
      return [<Curriculum />, 'Curriculum']
    case 'projects':
      return [<Curriculum projects />, 'Projects']
    case 'labs':
      return [<Labs />, 'Labs']
    case 'practice':
      if (!id || c || ['missed', 'saved', 'all', 'studied', '1', '2', '3', '4'].includes(id))
        return [<Practice scope={id || ''} />, 'Practice']
      break
    case 'progress':
      return [<Progress />, 'My progress']
    case 'saved':
      return [<Saved />, 'Bookmarks']
    case 'community':
      return [<Community />, 'Community']
    case 'course':
      if (c) return [<Course c={c} />, c.name]
      break
    case 'lesson':
      if (l) return [<Lesson l={l} />, l.title]
      break
    case 'project':
      if (c) return [<Project c={c} />, c.project.title]
      break
    case 'code':
      if (!id) return [<Code />, 'Coding exercises']
      if (c)
        return [
          <Code c={c}>
            <Save item={'code/' + c.id} />
          </Code>,
          challenges[c.id].title,
        ]
      break
    case 'lab':
      if (a) return [<Lab a={a} />, a.title]
  }
  return [
    <>
      <Heading title="Page not found" />
      <Back />
    </>,
    'Page not found',
  ]
}
function load() {
  try {
    const raw = localStorage.getItem(storageKey)
    return { initial: raw ? parseBackup(raw) : blank(), failed: false }
  } catch {
    return { initial: blank(), failed: true }
  }
}
function App() {
  const [{ initial, failed }] = useState(load)
  const [s, update] = useState(initial),
    [error, setError] = useState(failed)
  const patch = (fields) => update((v) => ({ ...v, ...fields }))
  const [path, go] = useState(location.hash.slice(2))
  const main = useRef(null)
  const [page, title] = route(path)
  useEffect(() => {
    function change() {
      go(location.hash.slice(2))
    }
    const sync = (e) => {
      if (e.key === storageKey && e.newValue)
        try {
          update(parseBackup(e.newValue))
        } catch {
          setError(true)
        }
    }
    addEventListener('storage', sync)
    addEventListener('hashchange', change)
    return () => {
      removeEventListener('hashchange', change)
      removeEventListener('storage', sync)
    }
  }, [])
  useEffect(() => {
    if (failed) return
    try {
      const text = JSON.stringify(s)
      if (localStorage.getItem(storageKey) !== text) localStorage.setItem(storageKey, text)
      setError(false)
    } catch {
      setError(true)
    }
  }, [s])
  useEffect(() => {
    document.title = title + ' · CS Atlas'
    window.scrollTo(0, 0)
    main.current.focus({ preventScroll: true })
  }, [path])
  return (
    <Study.Provider value={{ s, update, patch, error }}>
      <a
        className="skip"
        href="#content"
        onClick={(e) => {
          e.preventDefault()
          main.current.focus()
        }}
      >
        Skip to content
      </a>
      <Header section={path.split('/')[0]} />
      {error && (
        <div className="warning" role="alert">
          Browser storage unavailable. Export your progress before leaving.
        </div>
      )}
      <main
        ref={main}
        id="content"
        tabIndex="-1"
        className={'wrap ' + (!path ? 'home' : 'inner')}
        key={path}
      >
        <Suspense fallback={<p role="status">Opening study material…</p>}>{page}</Suspense>
      </main>
      <footer>
        <div className="wrap">
          <Brand />
          <a href={repo}>
            <CodeXml /> GitHub
          </a>
          <a href={discussions}>
            <MessagesSquare /> Discussions
          </a>
          <a href={support}>
            <Heart /> Support CS Atlas
          </a>
        </div>
      </footer>
    </Study.Provider>
  )
}
createRoot(document.getElementById('root')).render(<App />)
