import React from 'react'
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CodeXml,
  Download,
  FileJson,
  FlaskConical,
  Lightbulb,
  ListChecks,
  NotebookPen,
} from 'lucide-react'
import { courses, repo } from './catalog.js'
import { challenges } from './challenges.js'
import { projectSteps, toggle } from './study.js'
import { workshops, starterFile, projectData, reportFile } from './workshops.js'
import { DataTable, Back, href, useStudy } from './shared.jsx'
import { IllustratedHeading } from './Journey.jsx'
import './studio.css'

const projectLink = (c, view = '') => href('project/' + c.id + (view ? '?view=' + view : ''))
const share = repo + '/discussions/categories/show-and-tell'

function download(name, text, type) {
  const url = URL.createObjectURL(new Blob([text], { type }))
  const link = document.createElement('a')
  link.href = url
  link.download = name
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 2000)
}

function Resources({ c }) {
  return (
    <section className="panel resources">
      <small>
        <Download size={17} />
        Project files
      </small>
      <h2>Work offline</h2>
      <p>
        Use the data in any language. The optional JavaScript starter includes tests for the course
        exercise.
      </p>
      <button
        className="textLink"
        onClick={() => download(c.id + '-inputs.json', projectData(c), 'application/json')}
      >
        <FileJson />
        Download inputs
      </button>
      <button
        className="textLink"
        onClick={() => download(c.id + '-starter.mjs', starterFile(c), 'text/javascript')}
      >
        <CodeXml />
        Download starter
      </button>
      <p>With Node.js installed, edit the function and run</p>
      <code>node {c.id}-starter.mjs</code>
    </section>
  )
}

function Brief({ c }) {
  const { s, update } = useStudy()
  const next = courses[c.number]
  return (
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
        <a href={projectLink(c, 'workshop')} className="btn primary">
          Start workshop <ArrowRight />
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
  )
}

function Workshop({ c, w }) {
  const [args, expected] = w.sample
  return (
    <article className="workshop">
      <h2>{w.title}</h2>
      <p>{w.concept}</p>
      <DataTable title={w.title} columns={w.columns} rows={w.rows} />
      <p>{w.explain}</p>
      <section className="pitfall">
        <h3>
          <Lightbulb size={20} /> A mistake to test
        </h3>
        <p>{w.pitfall}</p>
      </section>
      <section className="studioSample">
        <small>
          <CodeXml size={18} />
          Exercise example
        </small>
        <pre>
          <code>
            {challenges[c.id].name + '(' + args.map((v) => JSON.stringify(v)).join(', ') + ')'}
          </code>
        </pre>
        <p>
          Expected result <code>{JSON.stringify(expected)}</code>
        </p>
        <a className="textLink" href={href('code/' + c.id + '?example=project')}>
          Open input in editor <ArrowRight />
        </a>
      </section>
      <h3>Run your own experiment</h3>
      <p>{w.experiment}</p>
      <p>
        <strong>{w.prompt}</strong>
      </p>
      <a className="btn primary" href={projectLink(c, 'report')}>
        Write my report <ArrowRight />
      </a>
    </article>
  )
}

function Journal({ c, w }) {
  const { s, update, error } = useStudy()
  const journal = s.journals[c.id]
  const fields = [
    ['prediction', 'Prediction', 'What should happen on the smallest interesting input?'],
    ['evidence', 'Evidence', 'Record one observed result and the steps needed to reproduce it.'],
    ['reflection', 'Reflection', w.prompt],
  ]
  function change(key, text) {
    update((v) => {
      const entries = { ...v.journals[c.id] }
      if (text) entries[key] = text
      else delete entries[key]
      const journals = { ...v.journals }
      if (Object.keys(entries).length) journals[c.id] = entries
      else delete journals[c.id]
      return { ...v, journals }
    })
  }
  return (
    <section className="journal">
      <h2>My report</h2>
      <p>
        {error
          ? 'Browser storage is unavailable. Download your report before leaving.'
          : 'Your writing stays in this browser. Progress backups include every project report.'}
      </p>
      {fields.map(([id, label, prompt]) => (
        <label key={id}>
          <strong>{label}</strong>
          <span>{prompt}</span>
          <textarea
            rows={4}
            maxLength={4000}
            value={journal?.[id] || ''}
            onChange={(e) => change(id, e.target.value)}
          />
        </label>
      ))}
      <div className="actions">
        <button
          className="btn primary"
          onClick={() =>
            download(c.id + '-report.md', reportFile(c, journal, s.milestones), 'text/markdown')
          }
        >
          <Download />
          Download report
        </button>
        <a className="btn secondary" href={projectLink(c, 'workshop')}>
          Revisit workshop <ArrowRight />
        </a>
      </div>
      <p>
        The Markdown file includes this project’s milestones, experiment and answers. Review it before
        sharing.
      </p>
    </section>
  )
}

export default function Studio({ c, view, children }) {
  const { s } = useStudy()
  const w = workshops[c.id]
  const tabs = [
    ['', ListChecks, 'Brief'],
    ['workshop', FlaskConical, 'Workshop'],
    ['report', NotebookPen, 'My report'],
  ]
  return (
    <>
      <Back path={'projects/' + c.year}>All projects</Back>
      <IllustratedHeading
        c={c}
        tag={c.name}
        title={c.project.title}
        desc={s.milestones.filter((k) => k.startsWith(c.id + '/')).length + ' of 3 milestones complete'}
      >
        {children}
      </IllustratedHeading>
      <div role="navigation" aria-label="Project sections" className="studioNav">
        {tabs.map(([key, Icon, label]) => (
          <a key={key} href={projectLink(c, key)} aria-current={key === view ? 'page' : undefined}>
            <Icon size={18} />
            {label}
          </a>
        ))}
      </div>
      <div className="columns studio">
        {view === 'workshop' ? (
          <Workshop c={c} w={w} />
        ) : view === 'report' ? (
          <Journal c={c} w={w} />
        ) : (
          <Brief c={c} />
        )}
        <aside>
          {!view && (
            <section className="panel workshopIntro">
              <small>
                <FlaskConical size={18} />
                Worked example
              </small>
              <h2>{w.title}</h2>
              <a className="textLink" href={projectLink(c, 'workshop')}>
                Open workshop <ArrowRight />
              </a>
            </section>
          )}
          {view === 'report' && (
            <section className="panel workshopIntro">
              <small>
                <FlaskConical size={18} />
                Experiment
              </small>
              <p>{w.experiment}</p>
            </section>
          )}
          <Resources c={c} />
          <section className="panel">
            <small>
              <BookOpen size={17} />
              Peer review
            </small>
            <p>Show a working example, a test you fixed and one design decision you would revisit.</p>
            <a className="textLink" href={share}>
              Share your work <ArrowUpRight />
            </a>
            <a className="textLink" href={href('course/' + c.id)}>
              Revisit lessons <ArrowRight />
            </a>
            <a className="textLink" href={href('term/' + Math.ceil(c.number / 3))}>
              Try the term challenge <ArrowRight />
            </a>
          </section>
        </aside>
      </div>
    </>
  )
}
