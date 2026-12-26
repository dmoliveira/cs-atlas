import React from 'react'
import {
  ArrowRight,
  BookOpen,
  Check,
  ChevronRight,
  Clock3,
  CodeXml,
  FlaskConical,
  Layers,
  Lightbulb,
  Route,
} from 'lucide-react'
import { courses, lessons, lessonById, years } from './catalog.js'
import { dueLessons, projectSteps } from './study.js'
import { paths } from './paths.js'
import { Art, href, tones, useStudy } from './shared.jsx'
import './journey.css'

const stats = (s, c) => c.lessons.filter((l) => s.completed[l.slug]).length
export function nextLesson(s) {
  const current = lessonById[s.last]
  return (
    lessons.slice(Math.max(0, lessons.indexOf(current))).find((l) => !s.completed[l.slug]) ||
    lessons.find((l) => !s.completed[l.slug])
  )
}
export function IllustratedHeading({ c, tag, title, desc, children, compact = false }) {
  return (
    <div className={'illustrated tone' + tones[c.art] + (compact ? ' compact' : '')}>
      <div>
        <div className="eyebrow">{tag}</div>
        <h1>{title}</h1>
        {desc && <p>{desc}</p>}
      </div>
      <Art n={c.art} />
      {children}
    </div>
  )
}
export function Resume() {
  const { s } = useStudy()
  const current = lessonById[s.last]
  const due = dueLessons(s)
  if (!current && !due.length) return null
  const next = nextLesson(s)
  const c = next?.course ?? current?.course ?? due[0].course
  return (
    <div className={'resume tone' + tones[c.art]}>
      <div className="thumb">
        <Art n={c.art} />
      </div>
      <a className="resumeTitle" href={next ? href('lesson/' + next.slug) : '#/progress'}>
        <small>{next ? 'Next up · ' + c.name : 'All lessons complete'}</small>
        <strong>
          {next?.title || 'Review your progress'}
          <ChevronRight size={17} />
        </strong>
      </a>
      <div className="resumeCount">
        <span>
          {stats(s, c)} of {c.lessons.length} lessons
        </span>
        <progress aria-label={c.name + ' lessons complete'} max={c.lessons.length} value={stats(s, c)} />
      </div>
      {due.length ? (
        <a className="btn secondary" href={href('lesson/' + due[0].slug)}>
          <Clock3 /> {due.length} due for review
        </a>
      ) : (
        <a className="btn secondary" href={href('practice/' + c.id)}>
          <Lightbulb /> Practice course
        </a>
      )}
    </div>
  )
}
export function Spotlight() {
  const { s } = useStudy()
  const picks = [
    [
      CodeXml,
      'Write JavaScript',
      'Run a small part of a project and check your solution against examples.',
      'code',
      'Open editor',
      0,
    ],
    [
      Layers,
      'Practice concepts',
      'Build a question set from a course, your bookmarks, or past mistakes.',
      'practice',
      'Start a round',
      1,
    ],
    [
      Route,
      'Try a challenge',
      'Combine three courses in a campus case study with a downloadable dataset.',
      'term/' + (2 * s.year - 1),
      'Open term ' + (2 * s.year - 1),
      2,
    ],
  ]
  return (
    <section className="more">
      <h2>Learn by doing</h2>
      <div className="grid">
        {picks.map(([Icon, title, desc, key, action, tone]) => (
          <a key={key} className={'feature tone' + tone} href={href(key)}>
            <span className="square">
              <Icon />
            </span>
            <h3>{title}</h3>
            <p>{desc}</p>
            <strong>
              {action}
              <ArrowRight size={17} />
            </strong>
          </a>
        ))}
      </div>
    </section>
  )
}
export function CourseStart({ c }) {
  const { s } = useStudy()
  const completed = stats(s, c)
  const next = c.lessons.find((l) => !s.completed[l.slug])
  return (
    <div className="courseStart panel">
      <div>
        <small>
          {completed === c.lessons.length
            ? 'Course lessons complete'
            : completed
              ? 'In progress'
              : 'Getting started'}
        </small>
        <strong>
          {completed} / {c.lessons.length}
        </strong>
      </div>
      <progress max={c.lessons.length} value={completed} aria-label={c.name + ' lessons complete'} />
      <a className="btn primary" href={next ? href('lesson/' + next.slug) : href('project/' + c.id)}>
        {next ? (completed ? 'Continue course' : 'Start course') : 'Start project'} <ArrowRight />
      </a>
    </div>
  )
}
export function CourseTrail({ c }) {
  const prev = courses[c.number - 2],
    next = courses[c.number]
  const term = Math.ceil(c.number / 3)
  return (
    <div className="panel trail">
      <small>
        <Route size={17} /> Term {term}
      </small>
      {prev && (
        <a href={href('course/' + prev.id)} className="outlineLink">
          <span>Previous course</span>
          {prev.name}
        </a>
      )}
      {next && (
        <a href={href('course/' + next.id)} className="outlineLink">
          <span>Next course</span>
          {next.name}
        </a>
      )}
      <a className="textLink" href={href('term/' + term)}>
        Term challenge <ArrowRight />
      </a>
    </div>
  )
}
export function Overview() {
  const { s } = useStudy()
  const count = Object.keys(s.completed).length,
    percent = Math.round((count * 100) / lessons.length)
  const next = nextLesson(s),
    due = dueLessons(s)
  const source = due[0] || next
  return (
    <section className="overview">
      <div className="overviewTop">
        <div className="ring">
          <svg viewBox="0 0 100 100" aria-hidden="true">
            <circle cx="50" cy="50" r="43" fill="none" stroke="#e6defe" strokeWidth="8" />
            <circle
              cx="50"
              cy="50"
              r="43"
              fill="none"
              stroke="#6941de"
              strokeWidth="8"
              strokeLinecap="round"
              pathLength="100"
              opacity={count ? 1 : 0}
              strokeDasharray={(count * 100) / lessons.length + ' 100'}
              transform="rotate(-90 50 50)"
            />
          </svg>
          <strong>{percent}%</strong>
        </div>
        <div>
          <small>Learning path</small>
          <h2>
            {count} / {lessons.length} lessons
          </h2>
          <p>
            {s.milestones.length} / {courses.length * projectSteps.length} project milestones ·{' '}
            {s.saved.length} bookmarks
          </p>
        </div>
        {source && (
          <a href={href('lesson/' + source.slug)} className="btn primary">
            {due.length ? 'Start review' : s.last ? 'Continue learning' : 'Start learning'}{' '}
            <ArrowRight />
          </a>
        )}
      </div>
      <div className="overviewYears">
        {years.map((name, i) => {
          const list = lessons.filter((l) => l.course.year === i + 1)
          const n = list.filter((l) => s.completed[l.slug]).length
          return (
            <a key={name} href={href('curriculum/' + (i + 1))}>
              <div>
                <span>Year {i + 1}</span>
                <span>
                  {n}/{list.length}
                </span>
              </div>
              <strong>{name}</strong>
              <progress value={n} max={list.length} aria-label={name + ' completion'} />
            </a>
          )
        })}
      </div>
    </section>
  )
}
export function LessonStatus({ c, l }) {
  const { s } = useStudy()
  return (
    <div className="lessonPath" aria-label="Lessons in this course">
      {c.lessons.map((lesson, i) => (
        <a
          key={lesson.slug}
          href={href('lesson/' + lesson.slug)}
          title={lesson.title}
          aria-label={i + 1 + ' · ' + lesson.title + (s.completed[lesson.slug] ? ', completed' : '')}
          aria-current={l.slug === lesson.slug ? 'step' : undefined}
          className={s.completed[lesson.slug] ? 'done' : ''}
        >
          {s.completed[lesson.slug] ? <Check size={15} /> : i + 1}
        </a>
      ))}
    </div>
  )
}
export function ResultArt({ item }) {
  const [kind, id] = item.split('/')
  const c =
    kind === 'path'
      ? paths.find((p) => p.id === id)
      : ['lesson', 'glossary', 'drill'].includes(kind)
        ? lessonById[id]?.course
        : courses.find((v) => v.id === id)
  if (c)
    return (
      <div className={'thumb tone' + tones[c.art]}>
        <Art n={c.art} />
      </div>
    )
  return <span className="square">{kind === 'lab' ? <FlaskConical /> : <BookOpen />}</span>
}
