import React, { useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calculator,
  Check,
  ChevronRight,
  CircleCheck,
} from 'lucide-react'
import { courses, lessons, lessonById, years } from './catalog.js'
import { drills } from './drills.js'
import { drillCount, drillKey, drillLink, matchAnswer, variants } from './study.js'
import { Back, Heading, href, Art, tones, useStudy } from './shared.jsx'
import { IllustratedHeading } from './Journey.jsx'
import './drills.css'

function Catalog({ year }) {
  const { s } = useStudy()
  const list = courses.filter((c) => c.year === year)
  const topics = lessons.filter((l) => l.course.year === year)
  const next = topics.find((l) => drillCount(s, l) < variants.length)
  const done = topics.reduce((sum, l) => sum + drillCount(s, l), 0)
  return (
    <>
      <Back path="practice">Practice</Back>
      <Heading
        tag="Practice by topic"
        title="Calculation drills"
        desc="Work through four variations of each lesson. Check your reasoning with different numbers. Your drill results stay separate from lesson reviews."
      />
      <div className="split drillTools">
        <select
          aria-label="Choose drill year"
          value={year}
          onChange={(e) => (location.hash = href('drills/' + e.target.value))}
        >
          {years.map((name, i) => (
            <option key={name} value={i + 1}>
              Year {i + 1} · {name}
            </option>
          ))}
        </select>
        <span>
          {done} of {topics.length * variants.length} solved
        </span>
        <a className="btn primary" href={href(drillLink(s, next || topics[0]))}>
          {next ? (done ? 'Continue drills' : 'Start drills') : 'Review drills'} <ArrowRight />
        </a>
      </div>
      <div className="drillGrid">
        {list.map((c) => (
          <section key={c.id} className={'drillCourse panel tone' + tones[c.art]}>
            <div className="drillTitle">
              <div className="thumb">
                <Art n={c.art} />
              </div>
              <div>
                <small>Course {String(c.number).padStart(2, '0')}</small>
                <h2>{c.name}</h2>
              </div>
            </div>
            {c.lessons.map((item) => {
              const l = lessonById[item.slug]
              const count = drillCount(s, l)
              return (
                <a key={l.slug} href={href(drillLink(s, l))}>
                  <span>{l.title}</span>
                  <span
                    role="img"
                    aria-label={count + ' of ' + variants.length + ' solved'}
                    className={'drillDots ' + (count === variants.length ? 'green' : '')}
                  >
                    {count === variants.length ? (
                      <CircleCheck size={18} />
                    ) : (
                      count + ' / ' + variants.length
                    )}
                  </span>
                  <ChevronRight size={16} />
                </a>
              )
            })}
          </section>
        ))}
      </div>
    </>
  )
}

function Drill({ l, number, children }) {
  const { s, update } = useStudy()
  const c = l.course
  const [n] = useState(() => number || Number(drillLink(s, l).split('/')[2]))
  const [question, answer, why] = drills[l.slug](n)
  const key = drillKey(l.slug, n)
  const [input, type] = useState('')
  const [feedback, tell] = useState('')
  const [revealed, reveal] = useState(false)
  const complete = s.drills.includes(key),
    correct = feedback === 'right'
  const remaining = [...variants.slice(n), ...variants.slice(0, n - 1)].find(
    (i) => !s.drills.includes(drillKey(l.slug, i)),
  )
  const next = lessons[lessons.indexOf(l) + 1]
  function submit(e) {
    e.preventDefault()
    if (!matchAnswer(input, answer)) {
      tell('miss')
      return
    }
    tell('right')
    update((v) => (v.drills.includes(key) ? v : { ...v, drills: [...v.drills, key] }))
  }
  return (
    <>
      <Back path={'drills/' + c.year}>All calculation drills</Back>
      <IllustratedHeading compact c={c} tag={'Year ' + c.year + ' / ' + c.name} title={l.title}>
        {children}
      </IllustratedHeading>
      <div className="columns drillPage">
        <div>
          <div className="variantList" role="navigation" aria-label="Practice variations">
            <small>
              <Calculator size={18} />
              Variation
            </small>
            {variants.map((i) => {
              const solved = s.drills.includes(drillKey(l.slug, i))
              return (
                <a
                  key={i}
                  href={href('drill/' + drillKey(l.slug, i))}
                  aria-label={'Variation ' + i + (solved ? ', solved' : '')}
                  aria-current={n === i ? 'step' : undefined}
                  className={solved ? 'solved' : ''}
                >
                  {i}
                  {solved && <Check size={14} />}
                </a>
              )
            })}
          </div>
          <section className="panel quiz drillQuestion">
            <small>
              {complete ? (
                <>
                  <CircleCheck size={18} />
                  Solved
                </>
              ) : (
                'Calculation drill'
              )}{' '}
              · {n} of {variants.length}
            </small>
            <h2>{question}</h2>
            <form className="actions" onSubmit={submit}>
              <input
                required
                aria-label="Drill answer"
                autoComplete="off"
                placeholder="Your answer (number)"
                value={input}
                onChange={(e) => {
                  type(e.target.value)
                  tell('')
                }}
              />
              <button className="btn primary">Check answer</button>
            </form>
            <div role="status">
              {correct ? (
                <p className="green">
                  <b>Correct. </b>
                  {why}
                </p>
              ) : (
                feedback === 'miss' && (
                  <p className="miss">Try again. Check the units and enter a number alone.</p>
                )
              )}
            </div>
            {!correct && (
              <button className="textLink" aria-expanded={revealed} onClick={() => reveal(!revealed)}>
                {revealed ? 'Hide solution' : 'Show solution'}
              </button>
            )}
            {revealed && !correct && (
              <p>
                <b>{answer}. </b>
                {why}
              </p>
            )}
          </section>
          <div className="split drillNext">
            <a href={href('lesson/' + l.slug)} className="textLink">
              <BookOpen />
              Read lesson
            </a>
            {remaining ? (
              <a className="btn secondary" href={href('drill/' + drillKey(l.slug, remaining))}>
                Next variation <ArrowRight />
              </a>
            ) : next ? (
              <a className="btn primary" href={href(drillLink(s, next))}>
                Next topic <ArrowRight />
              </a>
            ) : (
              <a className="btn primary" href="#/progress">
                My progress <ArrowRight />
              </a>
            )}
          </div>
        </div>
        <aside className="panel">
          <small>{c.name}</small>
          {c.lessons.map((other) => (
            <a
              className={'outlineLink ' + (other.slug === l.slug ? 'active' : '')}
              aria-current={other.slug === l.slug ? 'page' : undefined}
              key={other.slug}
              href={href(drillLink(s, other))}
            >
              <span>{other.title}</span>
              <b>
                {drillCount(s, other)}/{variants.length}
              </b>
            </a>
          ))}
          <a className="textLink" href={href('practice/' + c.id)}>
            <ArrowLeft />
            Concept questions
          </a>
        </aside>
      </div>
    </>
  )
}
export default function Drills({ year, l, number, children }) {
  const { s } = useStudy()
  return l ? (
    <Drill l={l} number={number}>
      {children}
    </Drill>
  ) : (
    <Catalog year={year || s.year} />
  )
}
