import React, { lazy, Suspense, useId, useState } from 'react'
import {
  ArrowRight,
  ChevronRight,
  CircleCheck,
  CodeXml,
  Lightbulb,
  PenLine,
  FlaskConical,
} from 'lucide-react'
import { numericAnswer } from './study.js'
import { useStudy } from './shared.jsx'
import Highlight from './Highlight.jsx'
import Experiment from './Experiment.jsx'
import { Part, Prose, Inline, jump } from './Reader.jsx'
import './application.css'

const LessonEditor = lazy(() => import('./LessonEditor.jsx'))

function Prediction({ slug, item }) {
  const { s, update } = useStudy()
  const id = slug + '/' + item.part
  const saved = s.predictions.includes(id)
  const label = useId()
  const [input, type] = useState('')
  const [feedback, show] = useState('')
  const [hint, revealHint] = useState(false)
  const [answer, revealAnswer] = useState(false)
  const choice = typeof item.expected === 'string'
  const count = item.expected.length
  const correct = feedback === 'correct'

  function submit(value) {
    let right = value === item.expected
    if (!choice) {
      const numbers = value.split(',').map(numericAnswer)
      if (numbers.length !== count || numbers.includes(null)) {
        show('format')
        return
      }
      right = numbers.every((n, i) => n === item.expected[i])
    }
    show(right ? 'correct' : 'retry')
    if (right)
      update((v) => (v.predictions.includes(id) ? v : { ...v, predictions: [...v.predictions, id] }))
  }

  return (
    <div className="prediction">
      <small>
        {saved ? <CircleCheck size={17} /> : <PenLine size={17} />}
        {saved ? 'Prediction checked' : 'Make a prediction'}
      </small>
      <p id={label}>
        <Inline text={item.prompt} />
      </p>
      <div className="predictionControls">
        {choice ? (
          <div className="actions" role="group" aria-labelledby={label}>
            {['yes', 'no'].map((value) => (
              <button
                type="button"
                key={value}
                className="btn secondary"
                onClick={() => {
                  type(value)
                  submit(value)
                }}
                aria-pressed={input === value}
              >
                {value === 'yes' ? 'Yes' : 'No'}
              </button>
            ))}
          </div>
        ) : (
          <form
            className="actions"
            onSubmit={(e) => {
              e.preventDefault()
              submit(input)
            }}
          >
            <input
              type="text"
              required
              maxLength={120}
              aria-label="Your prediction"
              aria-describedby={label}
              autoComplete="off"
              placeholder={count === 1 ? 'Enter a number' : 'Separate with commas'}
              value={input}
              onChange={(e) => {
                type(e.target.value)
                show('')
              }}
            />
            <button className="btn primary">Check prediction</button>
          </form>
        )}
        <div role="status" aria-atomic="true">
          {feedback === 'format' && (
            <p className="miss">
              {count === 1
                ? 'Enter one number without units.'
                : 'Enter ' + count + ' numbers separated by commas.'}
            </p>
          )}
          {feedback === 'retry' && (
            <p className="miss">Try again. Use the hint to check your reasoning.</p>
          )}
          {correct && (
            <p className="green">
              <b>Correct. </b>
              <Inline text={item.explanation} />
            </p>
          )}
        </div>
        {!correct && (
          <div className="checkTools">
            <button
              type="button"
              className="textLink"
              aria-expanded={hint}
              onClick={() => revealHint(!hint)}
            >
              <Lightbulb size={16} /> {hint ? 'Hide hint' : 'Show hint'}
            </button>
            <button
              type="button"
              className="textLink"
              aria-expanded={answer}
              onClick={() => revealAnswer(!answer)}
            >
              {answer ? 'Hide answer' : 'Check the reasoning'}
            </button>
          </div>
        )}
        {hint && !correct && (
          <p className="caseHint">
            <Inline text={item.hint} />
          </p>
        )}
        {answer && !correct && (
          <p>
            <Inline text={item.answer} />
          </p>
        )}
      </div>
      <div className="paperAnswer">
        <p>
          <strong>Hint. </strong>
          <Inline text={item.hint} />
        </p>
        <p>
          <Inline text={item.answer} />
        </p>
      </div>
    </div>
  )
}

function Implementation({ slug, item, initial }) {
  const { s } = useStudy()
  const [open, setOpen] = useState(initial === 'implementation')
  const [solution, reveal] = useState(false)
  const [hint, help] = useState(false)
  return (
    <>
      <Part name={item.part} title={item.title} icon={CodeXml} label="Write the code">
        <Prose blocks={item.content} />
        {s.implemented.includes(slug) && (
          <small className="green">
            <CircleCheck size={17} /> Tests passed
          </small>
        )}
        {!open && (
          <button type="button" className="btn primary openLessonEditor" onClick={() => setOpen(true)}>
            <CodeXml size={18} /> {Object.hasOwn(s.lessonDrafts, slug) ? 'Resume coding' : 'Open editor'}{' '}
            · {item.cases.length} tests
          </button>
        )}
        <div className="paperAnswer">
          <pre>
            <code>{item.starter}</code>
          </pre>
          <p>
            <strong>Test cases</strong>
          </p>
          <pre>
            <code>
              {item.cases
                .map(
                  ([args, expected]) =>
                    item.name +
                    '(' +
                    args.map((a) => JSON.stringify(a)).join(', ') +
                    ') → ' +
                    JSON.stringify(expected),
                )
                .join('\n')}
            </code>
          </pre>
        </div>
      </Part>
      {open && (
        <Suspense fallback={<p role="status">Opening the editor…</p>}>
          <LessonEditor slug={slug} exercise={item} />
        </Suspense>
      )}
      <div className="chapter codingHelp">
        <div className="checkTools">
          <button type="button" className="textLink" aria-expanded={hint} onClick={() => help(!hint)}>
            <Lightbulb size={17} /> {hint ? 'Hide coding hint' : 'Show coding hint'}
          </button>
          <button className="textLink" aria-expanded={solution} onClick={() => reveal(!solution)}>
            <ChevronRight size={17} /> {solution ? 'Hide reference solution' : 'Show reference solution'}
          </button>
        </div>
        <div className={hint ? 'caseHint' : 'paperAnswer'}>
          <p>
            <Inline text={item.hint} />
          </p>
        </div>
        <div className={solution ? 'workedCode' : 'paperAnswer'}>
          <pre>
            <code>
              <Highlight code={item.solution} />
            </code>
          </pre>
          <Prose blocks={item.reasoning} />
        </div>
      </div>
    </>
  )
}

export function CaseLinks({ application }) {
  const [first, , implementation, experiment] = application.sections
  return (
    <nav className="caseLinks" aria-label="Applied lesson">
      <button type="button" onClick={() => jump(first.part)}>
        <ArrowRight size={17} /> {first.title}
      </button>
      <button type="button" onClick={() => jump(implementation.part)}>
        <CodeXml size={18} /> {implementation.title}
      </button>
      {experiment && (
        <button type="button" onClick={() => jump(experiment.part)}>
          <FlaskConical size={18} /> {experiment.title}
        </button>
      )}
    </nav>
  )
}

export function Application({ slug, application, initial }) {
  const [first, second, exercise, experiment] = application.sections
  return (
    <>
      {[first, second].map((item) => (
        <Part
          key={item.part}
          name={item.part}
          title={item.title}
          icon={item === first ? PenLine : ArrowRight}
          label={item === first ? 'Worked case' : 'Change the rules'}
        >
          <Prose blocks={item.content} />
          <Prediction slug={slug} item={item} />
        </Part>
      ))}
      <Implementation slug={slug} item={exercise} initial={initial} />
      {experiment && (
        <Experiment slug={slug} program={exercise} item={experiment}>
          <Prediction slug={slug} item={experiment} />
        </Experiment>
      )}
    </>
  )
}
