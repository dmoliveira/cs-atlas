import React, { useState } from 'react'
import { ArrowRight, ChevronRight, CircleCheck, Lightbulb, ListChecks } from 'lucide-react'
import { useStudy, href } from './shared.jsx'
import { numericAnswer, record, dueLessons, drillLink, drillCount, variants } from './study.js'

function FollowUp({ check }) {
  return (
    <div className="checkFollowUp">
      <small>Follow-up</small>
      <p>{check.followUp}</p>
      <details>
        <summary className="textLink">
          <ChevronRight size={17} /> Compare your reasoning
        </summary>
        <p>{check.explanation}</p>
      </details>
    </div>
  )
}

export default function Checkpoint({ l, check }) {
  const { s, update } = useStudy()
  const [answer, setAnswer] = useState('')
  const [attempt, setAttempt] = useState(null)
  const [hint, setHint] = useState(false)
  const [revealed, show] = useState(false)
  const complete = s.completed[l.slug]
  const [review] = useState(() => complete?.due <= Date.now())
  const due = dueLessons(s).filter((item) => item.slug !== l.slug)
  const correct = attempt?.value === l.answer
  const specific = check?.retry[attempt?.value]
  const displayHint = check && !correct && !revealed && hint

  function submit(event) {
    event.preventDefault()
    const value = numericAnswer(answer)
    setAttempt({ value })
    show(false)
    if (value === l.answer) {
      update((v) => record(v, l.slug))
    } else if (value !== null && !check?.retry[value]) {
      setHint(true)
    }
  }

  return (
    <section className="panel quiz lessonCheck" aria-labelledby="knowledge-question">
      <small>
        <ListChecks size={19} /> {review ? 'Scheduled review' : 'Knowledge check'}
      </small>
      <h3 id="knowledge-question">{l.question}</h3>
      <form className="actions" onSubmit={submit}>
        <input
          required
          aria-label="Numeric answer"
          aria-describedby="knowledge-question"
          autoComplete="off"
          value={answer}
          onChange={(e) => {
            setAnswer(e.target.value)
            setAttempt(null)
            show(false)
          }}
          placeholder="Your answer (number)"
        />
        <button className="btn primary">Check answer</button>
      </form>
      <div role="status" aria-atomic="true">
        {correct ? (
          <p className="green">
            <b>Correct. </b>
            {l.why}
          </p>
        ) : attempt && !revealed ? (
          <p className="retryNote">
            <b className="miss">Try again. </b>
            {attempt.value === null
              ? 'Enter a number alone, with a decimal point if needed. Leave out units and percent signs.'
              : specific ||
                (check
                  ? 'Use the hint below to check your setup.'
                  : 'Check the steps in the worked example.')}
          </p>
        ) : null}
        {displayHint && (
          <p className="checkHint">
            <b>Hint. </b>
            {check.hint}
          </p>
        )}
      </div>
      {!correct && (
        <div className="checkTools">
          {check && !revealed && (
            <button
              type="button"
              className="textLink"
              aria-expanded={Boolean(displayHint)}
              onClick={() => {
                if (displayHint && attempt && !specific && attempt.value !== null) setAttempt(null)
                setHint(!displayHint)
              }}
            >
              <Lightbulb size={17} /> {displayHint ? 'Hide check hint' : 'Show check hint'}
            </button>
          )}
          <button
            type="button"
            className="textLink"
            aria-expanded={revealed}
            onClick={() => show(!revealed)}
          >
            {revealed ? 'Hide solution' : 'Show solution'}
          </button>
        </div>
      )}
      {revealed && !correct && (
        <p>
          <b>{l.answer}. </b>
          {l.why}
        </p>
      )}
      {check && (correct || revealed) && <FollowUp check={check} />}
      {complete && (
        <p className="status">
          <CircleCheck size={17} />
          Completed ·{' '}
          {complete.due <= Date.now()
            ? 'Review due'
            : 'Next review ' + new Date(complete.due).toLocaleDateString()}
        </p>
      )}
      {complete && (
        <a className="textLink" href={href(drillLink(s, l))}>
          Practice variations · {drillCount(s, l)} / {variants.length} solved <ArrowRight />
        </a>
      )}
      {review && correct && due.length > 0 && (
        <a className="textLink" href={href('lesson/' + due[0].slug)}>
          Next review <ArrowRight />
        </a>
      )}
    </section>
  )
}
