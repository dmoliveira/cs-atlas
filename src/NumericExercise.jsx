import React, { useState } from 'react'
import { CircleCheck } from 'lucide-react'
import { useStudy } from './shared.jsx'
import { matchAnswer } from './study.js'
import './drills.css'

export default function NumericExercise({
  id,
  collection,
  question,
  answer,
  why,
  label,
  caption,
  detail,
}) {
  const { s, update } = useStudy()
  const [input, type] = useState('')
  const [feedback, tell] = useState('')
  const [revealed, reveal] = useState(false)
  const complete = s[collection].includes(id),
    correct = feedback === 'right'
  function submit(e) {
    e.preventDefault()
    if (!matchAnswer(input, answer)) {
      tell('miss')
      return
    }
    tell('right')
    update((v) => (v[collection].includes(id) ? v : { ...v, [collection]: [...v[collection], id] }))
  }

  return (
    <section className="panel quiz drillQuestion">
      <small>
        {complete ? (
          <>
            <CircleCheck size={18} />
            Solved
          </>
        ) : (
          caption
        )}
        {detail}
      </small>
      <h2>{question}</h2>
      <form className="actions" onSubmit={submit}>
        <input
          required
          aria-label={label}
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
  )
}
