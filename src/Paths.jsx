import React, { useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Check,
  ChevronRight,
  CircleCheck,
  Download,
  FlaskConical,
  FileText,
  Lightbulb,
  Route,
} from 'lucide-react'
import { paths, pathCount, stepCount, resumeStep } from './paths.js'
import { investigations } from './data/investigations.js'
import { lessonUrl, experimentUrl, worksheet } from './worksheet.js'
import { labs } from './models.js'
import { downloadFile } from './files.js'
import { IllustratedHeading } from './Journey.jsx'
import { useStudy, Back, Heading, href, Art, tones } from './shared.jsx'
import NumericExercise from './NumericExercise.jsx'
import './paths.css'

function Workbook() {
  const [status, show] = useState('')
  async function download(e) {
    // Some engines bypass the service worker for a native download link.
    // Fetch the response in-page when the offline library is active.
    if (!navigator.serviceWorker?.controller || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    if (status === 'Preparing workbook…') return
    show('Preparing workbook…')
    try {
      const response = await fetch('./workbook.pdf')
      if (!response.ok) throw Error()
      const file = await response.blob()
      if ((await file.slice(0, 5).text()) !== '%PDF-') throw Error()
      downloadFile('cs-atlas-workbook.pdf', file, 'application/pdf')
      show('')
    } catch {
      show('Reconnect or update your offline copy to get the workbook.')
    }
  }
  return (
    <div className="workbookDownload">
      <a
        className="btn secondary"
        href="./workbook.pdf"
        download="cs-atlas-workbook.pdf"
        onClick={download}
      >
        <Download />
        Workbook PDF
      </a>
      <span role="status">{status}</span>
    </div>
  )
}
function Library({ Save }) {
  const { s } = useStudy()
  return (
    <>
      <Back path="curriculum">Curriculum</Back>
      <Heading
        tag="Study by goal"
        title="Guided paths"
        desc="Choose a project and follow it across four years. Each stage pairs two lessons with a lab and a prediction. Lessons you’ve already completed count here too."
      >
        <Workbook />
      </Heading>
      <div className="grid pathLibrary">
        {paths.map((p) => {
          const count = pathCount(s, p)
          return (
            <article key={p.id} className={'card tone' + tones[p.art]}>
              <div className="cover">
                <span className="num">
                  <Route size={17} />
                </span>
                <Art n={p.art} />
                <Save item={'path/' + p.id} />
              </div>
              <div className="cardBody">
                <h2>
                  <a href={href('path/' + p.id)}>{p.title}</a>
                  <ArrowUpRight size={19} />
                </h2>
                <p>{p.summary}</p>
                {count ? (
                  <div className="pathScore">
                    <b>{count} / 12 checks</b>
                    <progress aria-label={p.title} value={count} max={12} />
                  </div>
                ) : (
                  <div className="meta">
                    <BookOpen />8 lessons
                    <i />
                    <FlaskConical />4 labs
                  </div>
                )}
              </div>
            </article>
          )
        })}
      </div>
    </>
  )
}

function Roadmap({ path, step }) {
  const { s } = useStudy()
  const count = pathCount(s, path)
  return (
    <nav aria-label="Path stages" className="panel roadmap">
      <div className="split">
        <small>
          <Route size={18} />
          Path progress
        </small>
        <strong>{count} / 12</strong>
      </div>
      <progress aria-label="Path checks passed" value={count} max={12} />
      <div className="routeSteps">
        {path.steps.map((t) => {
          const n = stepCount(s, t)
          return (
            <a key={t.key} href={href('path/' + t.key)} aria-current={t === step ? 'step' : undefined}>
              <span className={'stepNumber ' + (n === 3 ? 'done' : '')}>
                <span className="visuallyHidden">Stage </span>
                {t.number}
                {n === 3 && <Check size={13} />}
              </span>
              <div>
                <b>{t.title}</b>
                <span>{n} of 3 checks</span>
              </div>
            </a>
          )
        })}
      </div>
    </nav>
  )
}

function Investigation({ path, number, Save }) {
  const { s } = useStudy()
  const [step] = useState(() => (number ? path.steps[number - 1] : resumeStep(s, path)))
  const { stages, goal } = investigations[path.id]
  const task = stages[step.number - 1]
  const lab = labs.find((l) => l.id === step.lab)
  const before = path.steps[step.number - 2],
    after = path.steps[step.number]
  const complete = pathCount(s, path) === 12
  const sheetPage = paths.indexOf(path) * 4 + step.number
  function takeWorksheet() {
    const base = new URL('./', location.href).href
    downloadFile(path.id + '-worksheet.md', worksheet(path, base), 'text/markdown;charset=utf-8')
  }
  return (
    <>
      <Back path="paths">All guided paths</Back>
      <IllustratedHeading compact c={path} tag="Guided path" title={path.title}>
        <Save item={'path/' + path.id} />
      </IllustratedHeading>
      <div className="columns pathLayout">
        <Roadmap path={path} step={step} />
        <div className="stageBody">
          <small>
            Stage {step.number} of 4 · {step.course.name}
          </small>
          <h2>{step.title}</h2>
          <p>{task.context}</p>
          <div className="stageLessons">
            {step.lessons.map((l) => (
              <a href={lessonUrl(path, l)} key={l.slug}>
                {s.completed[l.slug] ? (
                  <>
                    <CircleCheck className="green" size={20} />
                    <span className="visuallyHidden">Completed</span>
                  </>
                ) : (
                  <BookOpen size={20} />
                )}
                {l.title}
                <ChevronRight size={17} />
              </a>
            ))}
          </div>
          <section className={'pathLab tone' + tones[step.course.art]}>
            <span>
              <FlaskConical size={23} />
            </span>
            <div>
              <h3>{lab.title}</h3>
              <p>{task.experiment}</p>
              <a href={experimentUrl(path, step)} className="textLink">
                Open lab with these settings <ArrowRight />
              </a>
            </div>
          </section>
          <NumericExercise
            collection="pathChecks"
            id={step.key}
            label="Prediction"
            caption="Check your prediction"
            question={task.question}
            answer={task.answer}
            why={task.why}
          />
          <div className="extension">
            <small>
              <Lightbulb size={18} />
              Take it further
            </small>
            <p>{task.extend}</p>
          </div>
          <div className="split stageFooter">
            <a className="textLink" href={before ? href('path/' + before.key) : '#/paths'}>
              <ArrowLeft />
              {before ? 'Previous stage' : 'All paths'}
            </a>
            {after ? (
              <a className="btn primary" href={href('path/' + after.key)}>
                Next stage
                <ArrowRight />
              </a>
            ) : complete ? (
              <a className="btn primary" href="#/community">
                Share your work
                <ArrowRight />
              </a>
            ) : resumeStep(s, path) !== step ? (
              <a className="btn primary" href={href('path/' + resumeStep(s, path).key)}>
                Unfinished stage
                <ArrowRight />
              </a>
            ) : (
              <a className="btn primary" href="#/progress">
                My progress
                <ArrowRight />
              </a>
            )}
          </div>
        </div>
        <div className="panel pathGoal">
          <small>
            {complete ? (
              <>
                <CircleCheck size={19} />
                All checks passed
              </>
            ) : (
              'Your project'
            )}
          </small>
          <p>{goal}</p>
          <button className="btn secondary" onClick={takeWorksheet}>
            <Download />
            Get worksheet
          </button>
          <p className="sheetFormat">All 4 stages · Markdown</p>
          <a
            className="textLink workbookLink"
            href={'./workbook.pdf#page=' + sheetPage}
            target="_blank"
            rel="noreferrer"
          >
            <FileText /> Workbook PDF · Page {sheetPage} <ArrowUpRight />
          </a>
        </div>
      </div>
    </>
  )
}

export default function Paths(props) {
  return props.path ? <Investigation {...props} /> : <Library {...props} />
}
