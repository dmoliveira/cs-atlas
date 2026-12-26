import React, { useEffect, useState } from 'react'
import {
  ArrowRight,
  BookOpen,
  Check,
  CircleCheck,
  Download,
  FlaskConical,
  Lightbulb,
  MessagesSquare,
  Route,
} from 'lucide-react'
import { terms } from './data/terms.js'
import { courses, lessonById, repo } from './catalog.js'
import { matchAnswer } from './study.js'
import { Back, Art, tones, href, useStudy } from './shared.jsx'
import { IllustratedHeading } from './Journey.jsx'
import './terms.css'

const anchor = (t) => courses[t.number * 3 - 1]
const checked = (s, t) => s.termChecks.filter((k) => k.startsWith(t.number + '/')).length

export function TermGrid({ year }) {
  const { s } = useStudy()
  return (
    <section className="termSection">
      <h2>Term challenges</h2>
      <p>
        Bring three courses together in one case study. Download the data, check your results and explain
        your design.
      </p>
      <div className="termChoices">
        {terms
          .filter((t) => !year || t.year === year)
          .map((t) => {
            const n = anchor(t).art
            return (
              <a className={'termChoice tone' + tones[n]} href={href('term/' + t.number)} key={t.number}>
                <div>
                  <small>
                    Term {t.number} · {checked(s, t)} / 3
                  </small>
                  <strong>{t.title}</strong>
                  <span>
                    Open challenge <ArrowRight size={16} />
                  </span>
                </div>
                <Art n={n} />
              </a>
            )
          })}
      </div>
    </section>
  )
}
function download(t) {
  const { table, rows, title, brief, setup, deliver, extension } = t
  const data = {
    title,
    brief,
    setup,
    columns: table,
    rows,
    questions: t.checks.map((c) => c[1]),
    deliver,
    extension,
  }
  const blob = new Blob([JSON.stringify(data, null, 2) + '\n'], { type: 'application/json' })
  const link = document.createElement('a')
  link.download = 'cs-atlas-term-' + t.number + '.json'
  link.href = URL.createObjectURL(blob)
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 2000)
}
function Problem({ t, i }) {
  const [slug, question, hint, solution, why] = t.checks[i]
  const l = lessonById[slug],
    id = t.number + '/' + i
  const { s, update } = useStudy()
  const [answer, type] = useState('')
  const [result, feedback] = useState('')
  const passed = s.termChecks.includes(id)
  function submit(e) {
    e.preventDefault()
    const ok = matchAnswer(answer, solution)
    feedback(ok ? 'right' : 'wrong')
    if (ok) update((v) => (v.termChecks.includes(id) ? v : { ...v, termChecks: [...v.termChecks, id] }))
  }
  return (
    <section className="panel quiz termCheck">
      <small>
        {passed ? <CircleCheck size={19} /> : <span>{i + 1} / 3</span>}
        {l.course.name}
      </small>
      <h3>{question}</h3>
      <form className="actions" onSubmit={submit}>
        <input
          aria-label={'Answer ' + (i + 1)}
          required
          autoComplete="off"
          placeholder="Your answer (number)"
          value={answer}
          onChange={(e) => {
            type(e.target.value)
            feedback('')
          }}
        />
        <button className="btn primary">Check answer</button>
      </form>
      <div role="status">
        {result === 'wrong' && (
          <p className="miss">
            <Lightbulb size={17} /> {hint}
          </p>
        )}
        {result === 'right' && (
          <p className="green">
            <b>Correct. </b>
            {why}
          </p>
        )}
        {!result && passed && (
          <p className="status">
            <Check size={16} /> Passed earlier
          </p>
        )}
      </div>
      {result !== 'right' && (
        <details className="solution">
          <summary>Worked answer</summary>
          <p>
            <b>{solution}.</b> {why}
          </p>
        </details>
      )}
      <a className="textLink" href={href('lesson/' + slug)}>
        <BookOpen /> Review {l.title}
      </a>
    </section>
  )
}
export default function Term({ t, children }) {
  const { s, patch } = useStudy()
  useEffect(() => {
    patch({ year: t.year })
  }, [t.year])
  const next = terms[t.number]
  return (
    <>
      <Back path={'curriculum/' + t.year}>Year {t.year} curriculum</Back>
      <IllustratedHeading
        c={anchor(t)}
        tag={'Year ' + t.year + ' / Term ' + t.number + ' challenge'}
        title={t.title}
        desc={t.brief}
      >
        {children}
      </IllustratedHeading>
      <div className="columns termPage">
        <div>
          <section className="panel dataset">
            <small>Fictional dataset</small>
            <h2>Inputs and assumptions</h2>
            <p>{t.setup}</p>
            <div className="scrollTable" tabIndex={0} role="region" aria-label="Scrollable input table">
              <table className={t.table.length <= 4 ? 'shortTable' : ''} aria-label={t.title + ' data'}>
                <thead>
                  <tr>
                    {t.table.map((h, i) => (
                      <th key={i} scope="col">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {t.rows.map((row, j) => (
                    <tr key={j}>
                      {row.map((val, k) =>
                        k === 0 ? (
                          <th key={k} scope="row">
                            {val}
                          </th>
                        ) : (
                          <td key={k}>{String(val)}</td>
                        ),
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <button className="btn secondary" onClick={() => download(t)}>
              <Download /> Download dataset
            </button>
          </section>
          <h2 className="sectionTitle">Check your reasoning</h2>
          {t.checks.map((q, i) => (
            <Problem key={q[0]} i={i} t={t} />
          ))}
          <section className="panel deliver">
            <small>Build and present</small>
            <h2>What to submit</h2>
            <p>{t.deliver}</p>
            <h3>Take it further</h3>
            <p>{t.extension}</p>
            <a className="textLink" href={repo + '/discussions/categories/show-and-tell'}>
              <MessagesSquare /> Share your results
            </a>
          </section>
        </div>
        <aside>
          <section className="panel">
            <small>
              <Route size={18} /> Term progress
            </small>
            <h3>{checked(s, t)} of 3 checks passed</h3>
            <progress max="3" value={checked(s, t)} aria-label="Term progress" />
            <a className="textLink" href={href('lab/' + t.lab)}>
              <FlaskConical /> Open related lab
            </a>
          </section>
          <section className="panel">
            <small>Before you start</small>
            {t.checks.map(([slug]) => {
              const c = lessonById[slug].course
              return (
                <a key={c.id} className="outlineLink" href={href('course/' + c.id)}>
                  <BookOpen size={17} />
                  {c.name}
                </a>
              )
            })}
          </section>
          <section className="panel">
            <small>Continue the path</small>
            {next && (
              <a className="textLink" href={href('term/' + next.number)}>
                Term {next.number} · {next.title}
                <ArrowRight />
              </a>
            )}
            <a className="textLink" href="#/progress">
              My progress <ArrowRight />
            </a>
          </section>
        </aside>
      </div>
    </>
  )
}
