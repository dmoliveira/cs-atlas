import applicationTitles from 'virtual:application-titles'
import { downloadFile } from './files.js'
import { Chapter, CourseNotes, PrintReview, ReaderBar } from './Reader.jsx'
import { Application, CaseLinks } from './Application.jsx'
import Checkpoint from './Checkpoint.jsx'
import PdfDownload from './PdfDownload.jsx'
import { bookLink, bookPage, bookPath, fileFor } from './editions.js'
import { hasApplication, hasChapter, readChapter } from './library.js'
import React, { use, useState, useEffect, Suspense, lazy, useRef, useSyncExternalStore } from 'react'
import { createProgressStore } from './progressStore.js'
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
  ChartNoAxesColumn,
  Download,
  Upload,
  WifiOff,
  NotebookPen,
  Headphones,
  MessagesSquare,
  CodeXml,
  Heart,
  CircleCheck,
  FolderKanban,
  Route,
  MessageCircleQuestion,
  Lightbulb,
  ListChecks,
  Trophy,
} from 'lucide-react'
import '@fontsource-variable/dm-sans'
import '@fontsource-variable/manrope'
import './style.css'
import { courses, lessons, lessonById, years, repo, support } from './catalog.js'
import { parseBackup, merge, toggle, dueLessons, variants } from './study.js'
import reading from './data/reading.json'
import { labs } from './models.js'
import { terms as termList } from './data/terms.js'
import {
  CourseStart,
  CourseTrail,
  IllustratedHeading,
  LessonStatus,
  nextLesson,
  Overview,
  Resume,
  ResultArt,
  Spotlight,
} from './Journey.jsx'
import Term, { TermGrid } from './Terms.jsx'
const Labs = lazy(() => import('./Labs.jsx'))
import { challenges } from './challenges.js'
const Trace = lazy(() => import('./Trace.jsx'))
const Offline = lazy(() => import('./Offline.jsx'))
const Drills = lazy(() => import('./Drills.jsx'))
import { paths, pathContext } from './paths.js'
const Paths = lazy(() => import('./Paths.jsx'))
const Studio = lazy(() => import('./Studio.jsx'))
const Code = lazy(() => import('./Code.jsx'))

import { Study, useStudy, href, Back, Heading, Art, tones } from './shared.jsx'
import { glossary, prepareSearch, sectionKind, sectionResults } from './reference.js'
const Glossary = lazy(() => import('./Glossary.jsx'))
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
  ...termList.map((t) => ({
    key: 'term/' + t.number,
    title: t.title,
    kind: 'Term challenge',
    body: 'Term ' + t.number + ' ' + t.brief + ' ' + t.deliver,
  })),
  ...lessons.map((l) => ({
    key: 'lesson/' + l.slug,
    title: l.title,
    kind: 'Lesson',
    body: l.course.name + ' ' + l.slug + ' ' + l.idea + ' ' + l.example,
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
    body: 'Workshop experiment report ' + c.name + ' ' + c.project.build + ' ' + c.project.verify,
  })),
  ...paths.map((p) => ({
    key: 'path/' + p.id,
    title: p.title,
    kind: 'Guided path',
    body: [p.summary, ...p.steps.map((t) => t.title + ' ' + t.course.name)].join(' '),
  })),
  ...glossary,
  ...lessons.map((l) => ({
    key: 'drill/' + l.slug,
    title: l.title,
    kind: 'Calculation drill',
    body: l.course.name + ' · Practice with four numerical variations',
  })),
]
const search = prepareSearch(index)
const kinds = [...new Set(index.map((i) => i.kind)), sectionKind]
let fullSearch
function extendSearch() {
  fullSearch ??= import('virtual:reading-index')
    .then(({ default: rows }) => prepareSearch([...index, ...sectionResults(rows)]))
    .catch(() => {
      fullSearch = undefined
      return null
    })
  return fullSearch
}

function Results({ items }) {
  const { s } = useStudy()
  return (
    <div className="rows">
      {items.map(({ key, title, kind, lesson }) => (
        <a className="row" key={key} href={href(key)}>
          <ResultArt item={key.split('?')[0]} />
          <div>
            <small>
              {kind}
              {kind === 'Lesson' ? ' · ' + lessonById[key.slice(7)].course.name : ''}
              {kind === sectionKind ? ' · ' + lesson.title : ''}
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
  const [kind, filter] = useState('')
  const [lookup, setLookup] = useState(undefined)
  const [limit, setLimit] = useState(32)
  const needsSections = !kind || kind === sectionKind
  useEffect(() => {
    let closed = false
    extendSearch().then((fn) => {
      if (!closed) setLookup(() => fn)
    })
    return () => {
      closed = true
    }
  }, [])
  useEffect(() => {
    setLimit(32)
    dialog.current.querySelector('.scroll').scrollTop = 0
  }, [q, kind])
  useEffect(() => {
    dialog.current.showModal()
    dialog.current.querySelector('input').focus()
  }, [])
  const active = q.trim() || kind
  const result = active ? (lookup || search)(q, kind) : index.slice(0, 6)
  const waiting = active && needsSections && lookup === undefined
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
            placeholder="Search topics, sections and activities"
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
          <div className="split searchTypes">
            <p role="status">
              {waiting
                ? 'Searching lessons…'
                : active
                  ? result.length + (result.length === 1 ? ' match' : ' matches')
                  : 'Year 1 courses'}
            </p>
            <select value={kind} onChange={(e) => filter(e.target.value)} aria-label="Result type">
              <option value="">All results</option>
              {kinds.map((k) => (
                <option key={k} value={k}>
                  {k}
                </option>
              ))}
            </select>
          </div>
          {lookup === null && needsSections && (
            <p role="alert">Full text is unavailable. You can still search the catalog.</p>
          )}
          {!waiting && !result.length && <p>Try a shorter search or select All results.</p>}
          <Results items={result.slice(0, limit)} />
          {result.length > limit && (
            <button className="textLink moreMatches" onClick={() => setLimit((n) => n + 32)}>
              Show more results
            </button>
          )}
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
    {
      course: 'curriculum',
      paths: 'curriculum',
      path: 'curriculum',
      term: 'curriculum',
      terms: 'curriculum',
      glossary: 'practice',
      drills: 'practice',
      drill: 'practice',
      lesson: 'curriculum',
      lab: 'labs',
      project: 'projects',
      code: 'projects',
    }[section] ?? section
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
function YearTabs({ section }) {
  const { s, patch } = useStudy()
  return (
    <div className="years" aria-label="Select year">
      {years.map((name, i) => (
        <button
          key={name}
          aria-pressed={s.year === i + 1}
          title={name}
          onClick={() => {
            patch({ year: i + 1 })
            if (section) location.hash = href(section + '/' + (i + 1))
          }}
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
  const next = nextLesson(s)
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
            Trace a program, simulate a processor, and build a route planner through hands-on lessons and
            labs.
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
      <Resume />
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
      <div className="center actions">
        <a className="btn secondary" href="#/curriculum">
          Full curriculum <ArrowRight />
        </a>
        <a className="btn secondary" href="#/paths">
          <Route />
          Guided paths
        </a>
      </div>
      <Spotlight />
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
function Curriculum({ projects, year }) {
  const { s, patch } = useStudy()
  useEffect(() => {
    if (year >= 1 && year <= 4) patch({ year: Number(year) })
  }, [year])
  return (
    <>
      <Heading
        tag={projects ? 'Project studio' : 'Four-year path'}
        title={projects ? 'Projects' : 'Curriculum'}
        desc={
          projects
            ? 'Follow a worked example, download starter files and record your results for each course.'
            : courses.length +
              ' courses, ' +
              lessons.length +
              ' lessons and ' +
              courses.length +
              ' projects. Follow the sequence or jump to any subject.'
        }
      >
        {!projects && (
          <div className="libraryLinks">
            <a className="btn secondary" href="#/paths">
              <Route />
              Guided paths
            </a>
            <a className="btn secondary" href="#/glossary">
              <BookOpen />
              Glossary
            </a>
          </div>
        )}
      </Heading>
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
      <YearTabs section={projects ? 'projects' : 'curriculum'} />
      <div className="yearTitle">
        <h2 className="sectionTitle">{years[s.year - 1]}</h2>
        {!projects && (
          <PdfDownload
            key={s.year}
            path={bookPath(s.year)}
            filename={fileFor(s.year)}
            styleName="volumeDownload"
            linkClass="textLink"
            title="192 pages with projects and an answer key"
          >
            <Download size={18} /> Year {s.year} book · PDF <span>192 pages</span>
          </PdfDownload>
        )}
      </div>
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
              <article key={c.id} className={'panel linkCard projectCard tone' + tones[c.art]}>
                <div className="projectArt">
                  <Art n={c.art} />
                </div>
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
      <TermGrid year={s.year} />
    </>
  )
}
function Course({ c }) {
  const guided = paths.find((p) => p.steps.some((t) => t.course === c))
  const stage = guided?.steps.find((t) => t.course === c)
  const book = reading[c.id]
  const { s, patch } = useStudy()
  useEffect(() => {
    patch({ year: c.year })
  }, [c.year])
  const linked = labs.filter((a) => c.lessons.some((l) => l.lab === a.id))
  return (
    <>
      <Back path={'curriculum/' + c.year}>Year {c.year} curriculum</Back>
      <IllustratedHeading
        c={c}
        tag={'Year ' + c.year + ' / Course ' + pad(c.number)}
        title={c.name}
        desc={c.summary}
      >
        <Save item={'course/' + c.id} />
      </IllustratedHeading>
      <div className="columns">
        <div>
          <CourseNotes key={c.id} course={c} />
          <div className="rows">
            {c.lessons.map((l, i) => {
              const [worked, , coding, experiment] = applicationTitles[l.slug]
              const link = 'lesson/' + l.slug
              return (
                <div key={l.slug} className="courseLesson">
                  <a className="row" href={href(link)}>
                    <span className="square">{s.completed[l.slug] ? <Check /> : pad(i + 1)}</span>
                    <div>
                      <strong>{l.title}</strong>
                      <p>{l.idea.match(/^.*?[.!?](?= |$)/)?.[0] || l.idea}</p>
                    </div>
                    <ChevronRight />
                  </a>
                  <div className="caseLinks">
                    <a href={href(link + '?part=case')}>
                      <ArrowRight size={17} /> {worked}
                    </a>
                    <a href={href(link + '?part=implementation')}>
                      {s.implemented.includes(l.slug) ? (
                        <CircleCheck size={18} className="green" aria-label="Tests passed" />
                      ) : (
                        <CodeXml size={18} />
                      )}
                      {coding}
                    </a>
                    {experiment && (
                      <a href={href(link + '?part=experiment')}>
                        {s.predictions.includes(l.slug + '/experiment') ? (
                          <CircleCheck size={18} className="green" aria-label="Prediction checked" />
                        ) : (
                          <FlaskConical size={18} />
                        )}
                        {experiment}
                      </a>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
        <aside>
          <CourseStart c={c} />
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
            <a className="textLink" href={href('glossary?scope=' + c.id)}>
              Course flashcards <ArrowRight />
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
          {stage && (
            <div className="panel">
              <small>
                <Route size={18} />
                Guided path · Stage {stage.number}
              </small>
              <a className="textLink" href={href('path/' + stage.key)}>
                {guided.title}
                <ArrowRight />
              </a>
              <p>{guided.summary}</p>
            </div>
          )}
          <div className="panel">
            <small>Further reading</small>
            <a className="textLink coursePDF" href={bookLink(c)} target="_blank" rel="noopener">
              <BookOpen size={17} /> Year {c.year} PDF · p. {bookPage(c)} <ArrowUpRight size={16} />
            </a>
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
          <CourseTrail c={c} />
        </aside>
      </div>
    </>
  )
}
function LessonTerm({ lesson }) {
  const entry = glossary.find((term) => term.lesson === lesson)
  return (
    <details className="lessonTerm">
      <summary>
        <BookOpen size={19} />
        <span>Key term</span>
        <strong>{entry.title}</strong>
        <ChevronRight size={18} />
      </summary>
      <p>{entry.definition}</p>
      <p>
        <b>Example.</b> {entry.example}
      </p>
      <div className="split">
        <a className="textLink" href={href(entry.key)}>
          Open glossary entry <ArrowRight />
        </a>
        <Save item={entry.key} />
      </div>
    </details>
  )
}
function Lesson({ l, via, initial }) {
  const chapter = hasChapter(l) ? use(readChapter(l)) : null
  const pathPage = via && 'path/' + via.step.key
  const second =
    via?.step.lessons[0] === l ? 'lesson/' + via.step.lessons[1].slug + '?path=' + via.path.id : null
  const { s, update, patch } = useStudy()
  const c = l.course,
    next = c.lessons[l.number],
    prev = c.lessons[l.number - 2]
  useEffect(() => {
    patch({ last: l.slug, year: c.year })
  }, [l.slug])
  return (
    <>
      {via ? (
        <Back path={pathPage}>
          {via.path.title} · Stage {via.step.number}
        </Back>
      ) : (
        <Back path={'course/' + c.id}>{c.name}</Back>
      )}
      <IllustratedHeading
        c={c}
        compact
        tag={'Year ' + c.year + ' / Lesson ' + l.number + ' of ' + c.lessons.length}
        title={l.title}
      >
        <Save item={'lesson/' + l.slug} />
      </IllustratedHeading>
      <div className="columns">
        <div className="reading">
          {chapter && <ReaderBar l={l} chapter={chapter} initial={initial} />}
          {hasChapter(l) && !chapter && (
            <p role="alert">
              The full reading could not load. Reopen this lesson while connected to get the latest
              version. The short review is available below.
            </p>
          )}
          <p id="read-start" tabIndex={-1} className="lead readerTarget">
            {l.idea}
          </p>
          {chapter && !chapter.application && (
            <p role="alert">
              The worked cases and exercise could not load. Reload this lesson when connected.
            </p>
          )}
          {chapter?.application && <CaseLinks application={chapter.application} />}
          <div className="lessonTools">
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
            <LessonTerm lesson={l} />
          </div>
          {chapter && <Chapter chapter={chapter} l={l} />}
          {chapter?.application && (
            <Application application={chapter.application} slug={l.slug} initial={initial} />
          )}
          <div id="read-checks" tabIndex={-1} className="example readerTarget">
            <h2>
              <Lightbulb size={22} /> Worked example
            </h2>
            <p>{l.example}</p>
          </div>
          <div className="reviewItems">
            {c.id === 'programming' && (
              <Suspense fallback={<p role="status">Loading the example…</p>}>
                <Trace id={l.slug} />
              </Suspense>
            )}
            {l.lab && (
              <a
                className="labLink"
                href={href('lab/' + l.lab + (via?.step.lab === l.lab ? '?path=' + via.path.id : ''))}
              >
                <FlaskConical />
                Try the {labs.find((a) => a.id === l.lab).title} lab <ArrowRight />
              </a>
            )}
            <Checkpoint l={l} check={chapter?.check} />
            <Suspense fallback={<p role="status">Opening practice…</p>}>
              <LessonPractice l={l} />
            </Suspense>
          </div>
          {chapter && <PrintReview l={l} check={chapter.check} />}
          <label id="read-notes" tabIndex={-1} className="note readerTarget">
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
          {via ? (
            <div className="split actions">
              <a className="textLink" href={href('course/' + c.id)}>
                <BookOpen />
                Full course
              </a>
              <a className="btn primary" href={href(second || pathPage)}>
                {second ? 'Next path lesson' : 'Return to path'} <ArrowRight />
              </a>
            </div>
          ) : (
            <div className="split">
              <a className="textLink" href={href(prev ? 'lesson/' + prev.slug : 'course/' + c.id)}>
                <ArrowLeft />
                {prev ? 'Previous' : 'Course'}
              </a>
              <a className="btn primary" href={href(next ? 'lesson/' + next.slug : 'project/' + c.id)}>
                {next ? 'Next lesson' : 'Course project'} <ArrowRight />
              </a>
            </div>
          )}
        </div>
        <aside>
          <div className="panel">
            <small>In this course</small>
            <LessonStatus c={c} l={l} />
            {c.lessons.map((item, i) => (
              <a
                className={'outlineLink ' + (item.slug === l.slug ? 'active' : '')}
                key={item.slug}
                aria-current={item.slug === l.slug ? 'page' : undefined}
                href={href('lesson/' + item.slug)}
              >
                {s.completed[item.slug] ? <CircleCheck className="green" size={17} /> : pad(i + 1)}{' '}
                {item.title}
              </a>
            ))}
            <a className="outlineLink" href={href('practice/' + c.id)}>
              <ListChecks size={17} /> Course practice
            </a>
            <a className="outlineLink" href={href('glossary?scope=' + c.id)}>
              <BookOpen size={17} /> Course flashcards
            </a>
            <a className="outlineLink" href={href('project/' + c.id)}>
              <FolderKanban size={17} />
              Project
            </a>
            <a className="outlineLink" href={href('code/' + c.id)}>
              <CodeXml size={17} /> Coding exercise
            </a>
            <a className="outlineLink lessonPDF" href={bookLink(c, l)} target="_blank" rel="noopener">
              <BookOpen size={17} /> Year {c.year} PDF · p. {bookPage(c, l.number)}{' '}
              <ArrowUpRight size={16} />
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
      <Heading title="Bookmarks" desc="Return to saved lessons, exercises, terms and projects." />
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
    downloadFile('cs-atlas-progress.json', JSON.stringify(s, null, 2), 'application/json')
  }
  async function restore(e) {
    const file = e.target.files?.[0]
    if (!file) return
    e.target.value = ''
    try {
      if (file.size > 6000000) throw Error()
      const incoming = parseBackup(await file.text())
      update((v) => merge(v, incoming))
      setMessage('Backup merged. Existing notes, reports and code drafts were kept.')
    } catch {
      setMessage('Could not read this CS Atlas backup. Your data is unchanged.')
    }
  }
  return (
    <section className="panel">
      <h3>Take your progress with you</h3>
      <p>
        Data lives in this browser. Export before clearing site data or changing devices. Import combines
        progress and bookmarks, keeping existing notes, report fields and code drafts on conflicts.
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
function DiagnosisProgress() {
  const { s } = useStudy()
  const available = lessons.filter(hasChapter)
  const next = available.find((l) => !s.diagnosed.includes(l.slug))
  if (!available.length) return null
  return (
    <>
      <p>
        {available.filter((l) => s.diagnosed.includes(l.slug)).length} of {available.length} mistakes
        diagnosed
      </p>
      <a className="textLink" href={href('lesson/' + (next || available[0]).slug + '?part=diagnosis')}>
        {next ? 'Find the next mistake' : 'Review first mistakes'} <ArrowRight />
      </a>
    </>
  )
}
function ApplicationProgress() {
  const { s } = useStudy()
  const available = lessons.filter(hasApplication)
  if (!available.length) return null
  const next =
    available.find((l) => !s.implemented.includes(l.slug) && Object.hasOwn(s.lessonDrafts, l.slug)) ||
    available.find((l) => !s.implemented.includes(l.slug))
  return (
    <section className="panel">
      <small>
        <CodeXml size={18} /> Lesson exercises
      </small>
      <p>
        {s.predictions.length} of{' '}
        {available.reduce((n, l) => n + applicationTitles[l.slug].length - 1, 0)} predictions checked
      </p>
      <p>
        {s.implemented.length} of {available.length} implementations passed
      </p>
      <a
        className="textLink"
        href={href('lesson/' + (next || available[0]).slug + '?part=implementation')}
      >
        {next ? applicationTitles[next.slug][2] : 'Revisit the first exercise'} <ArrowRight />
      </a>
    </section>
  )
}
function Progress() {
  const { s } = useStudy()
  const due = dueLessons(s)
  const [view, set] = useState('Review')
  const next = nextLesson(s)
  const reports = courses.filter((c) => Object.values(s.journals[c.id] || {}).some((t) => t.trim()))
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
      <Overview />
      <div className="columns">
        <div>
          {next && (
            <a className="row suggested" href={href('lesson/' + next.slug)}>
              <ResultArt item={'lesson/' + next.slug} />
              <div>
                <small>Next up · {next.course.name}</small>
                <strong>{next.title}</strong>
              </div>
              <ChevronRight />
            </a>
          )}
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
            <small>Guided paths</small>
            <p>
              {s.pathChecks.length} of {paths.reduce((n, p) => n + p.steps.length, 0)} predictions
              verified
            </p>
            <a className="textLink" href="#/paths">
              See guided paths <ArrowRight />
            </a>
          </section>
          <section className="panel">
            <small>Term challenges</small>
            <p>
              {s.termChecks.length} of {termList.length * 3} checks passed
            </p>
            <a className="textLink" href="#/terms">
              See all challenges <ArrowRight />
            </a>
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
            <p>
              {s.drills.length} of {lessons.length * variants.length} calculation drills solved
            </p>
            <a className="textLink" href="#/drills">
              Calculation drills <ArrowRight />
            </a>
            <DiagnosisProgress />
          </section>
          <ApplicationProgress />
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
          {reports.length > 0 && (
            <section className="panel">
              <small>
                <NotebookPen size={18} /> Project reports
              </small>
              {reports.map((c) => (
                <a className="textLink" key={c.id} href={href('project/' + c.id + '?view=report')}>
                  {c.name}
                  <ArrowRight />
                </a>
              ))}
            </section>
          )}
          <Backup />
          <section className="panel">
            <small>
              <WifiOff size={17} />
              Study offline
            </small>
            <p>Save the complete atlas with lessons, exercises and media on this device.</p>
            <a className="textLink" href="#/offline">
              Manage offline copy <ArrowRight />
            </a>
          </section>
        </aside>
      </div>
    </>
  )
}
function route(path) {
  const [locationPath, query] = path.split('?')
  const [section, id, part, extra] = locationPath.split('/')
  const c = courses.find((c) => c.id === id),
    l = Object.hasOwn(lessonById, id) && lessonById[id],
    a = labs.find((a) => a.id === id)
  switch (section) {
    case '':
      return [<Home />, 'Computer Science & Engineering']
    case 'curriculum':
      if (!id || /^[1-4]$/.test(id)) return [<Curriculum year={id} />, 'Curriculum']
      break
    case 'projects':
      if (!id || /^[1-4]$/.test(id)) return [<Curriculum projects year={id} />, 'Projects']
      break
    case 'labs':
      return [<Labs />, 'Labs']
    case 'paths':
      if (!id) return [<Paths Save={Save} />, 'Guided paths']
      break
    case 'path': {
      const p = paths.find((p) => p.id === id)
      if (p && extra === undefined && (part === undefined || /^[1-4]$/.test(part)))
        return [<Paths path={p} number={Number(part) || undefined} Save={Save} />, p.title]
      break
    }
    case 'drill':
      if (l && extra === undefined && (part === undefined || /^[1-4]$/.test(part)))
        return [
          <Drills l={l} number={Number(part) || undefined}>
            <Save item={'drill/' + id} />
          </Drills>,
          'Calculation drill · ' + l.title,
        ]
      break
    case 'drills':
      if (part === undefined && (!id || /^[1-4]$/.test(id)))
        return [<Drills year={Number(id) || undefined} />, 'Calculation drills']
      break
    case 'glossary': {
      const entry = glossary.find((g) => g.key === 'glossary/' + id)
      const scope = new URLSearchParams(query).get('scope')
      const initial =
        scope && (courses.some((c) => c.id === scope) || ['1', '2', '3', '4', 'saved'].includes(scope))
          ? scope
          : 'all'
      if (!id || entry)
        return [<Glossary entry={entry} initial={initial} Save={Save} />, entry?.title || 'Glossary']
      break
    }
    case 'practice':
      if (!id || c || ['missed', 'saved', 'all', 'studied', '1', '2', '3', '4'].includes(id))
        return [<Practice scope={id || ''} />, 'Practice']
      break
    case 'offline':
      return [<Offline />, 'Study offline']
    case 'progress':
      return [<Progress />, 'My progress']
    case 'saved':
      return [<Saved />, 'Bookmarks']
    case 'term': {
      const t = termList.find((v) => String(v.number) === id)
      if (t)
        return [
          <Term t={t}>
            <Save item={'term/' + t.number} />
          </Term>,
          t.title,
        ]
      break
    }
    case 'terms':
      return [
        <>
          <Back path="curriculum">Curriculum</Back>
          <h1>All eight terms</h1>
          <TermGrid />
        </>,
        'Term challenges',
      ]
    case 'community':
      return [<Community />, 'Community']
    case 'course':
      if (c) return [<Course c={c} />, c.name]
      break
    case 'lesson':
      if (l)
        return [
          <Lesson
            l={l}
            initial={new URLSearchParams(query).get('part')}
            via={pathContext(query, 'lesson', id)}
          />,
          l.title,
        ]
      break
    case 'project': {
      const section = new URLSearchParams(query).get('view')
      const view = ['workshop', 'report'].includes(section) ? section : ''
      if (c)
        return [
          <Studio c={c} view={view}>
            <Save item={'project/' + c.id} />
          </Studio>,
          (view ? (view === 'workshop' ? 'Workshop · ' : 'My report · ') : '') + c.project.title,
        ]
      break
    }
    case 'code':
      if (!id) return [<Code />, 'Coding exercises']
      if (c)
        return [
          <Code c={c} project={new URLSearchParams(query).get('example') === 'project'}>
            <Save item={'code/' + c.id} />
          </Code>,
          challenges[c.id].title,
        ]
      break
    case 'lab':
      if (a)
        return [
          <Labs a={a} query={query} via={pathContext(query, 'lab', id)}>
            <Save item={'lab/' + a.id} />
          </Labs>,
          a.title,
        ]
  }
  return [
    <>
      <Heading title="Page not found" />
      <Back />
    </>,
    'Page not found',
  ]
}
function App() {
  const [store] = useState(() => createProgressStore())
  const { s, error } = useSyncExternalStore(store.subscribe, store.snapshot)
  const update = store.update
  const patch = (fields) => update((v) => ({ ...v, ...fields }))
  const [path, go] = useState(location.hash.slice(2))
  const main = useRef(null)
  const [page, title] = route(path)
  useEffect(() => {
    function change() {
      go(location.hash.slice(2))
    }
    addEventListener('hashchange', change)
    return () => removeEventListener('hashchange', change)
  }, [])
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
      <Header section={path.split(/[/?]/)[0]} />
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
          <a href="#/offline">
            <WifiOff />
            Study offline
          </a>
          <a href="#/glossary">
            <BookOpen />
            Glossary
          </a>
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
