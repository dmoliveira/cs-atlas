import React, { useRef, useState, useEffect } from 'react'
import {
  ArrowRight,
  ArrowLeft,
  Check,
  CircleCheck,
  BookOpen,
  RotateCcw,
  X,
  Brain,
  Calculator,
  Lightbulb,
  ChevronRight,
  Shuffle,
  Trophy,
  Bookmark,
} from 'lucide-react'
import { courses, lessons, years } from './catalog.js'
import { useStudy, href, Heading, Art, tones } from './shared.jsx'
import { pick, pool, attempt, guides } from './practice.js'
import './practice.css'

function Question({ l, onAnswer, caption = 'Concept check' }) {
  const { update } = useStudy()
  const [choice, choose] = useState(null)
  const item = guides[l.slug]
  const answered = choice !== null
  const right = choice === item.correct
  function submit(i) {
    if (answered) return
    choose(i)
    update((v) => attempt(v, l.slug, i))
    onAnswer?.(i === item.correct)
  }
  return (
    <section className="panel concept">
      <small>
        <Brain size={20} />
        {caption}
      </small>
      <h2 id="concept-question">{item.ask}</h2>
      <div role="group" aria-labelledby="concept-question" className="choices">
        {item.choices.map((label, i) => {
          const showAnswer = answered && i === item.correct
          const mark = showAnswer ? 'right' : choice === i ? 'wrong' : ''
          return (
            <button
              key={i}
              type="button"
              className={'choice ' + mark}
              aria-disabled={answered}
              aria-pressed={choice === i}
              onClick={() => submit(i)}
            >
              <b>{'ABC'[i]}</b>
              <span>{label}</span>
              {showAnswer ? (
                <Check aria-label="Correct option" />
              ) : (
                mark && <X aria-label="Incorrect option" />
              )}
            </button>
          )
        })}
      </div>
      <div role="status">
        {answered && (
          <div className="reason">
            <b className={right ? 'green' : 'miss'}>
              {right ? 'That’s right.' : 'The answer is ' + 'ABC'[item.correct] + '.'}
            </b>
            <p>{item.explain}</p>
            {!right && (
              <p className="forLater">
                {onAnswer ? (
                  'You can try this question again at the end of the round.'
                ) : (
                  <>
                    Added to <a href="#/practice/missed">Missed questions</a> for another try.
                  </>
                )}
              </p>
            )}
          </div>
        )}
      </div>
      {answered && !onAnswer && (
        <button className="textLink" onClick={() => choose(null)}>
          <RotateCcw /> Try once more
        </button>
      )}
    </section>
  )
}

export function LessonPractice({ l }) {
  return (
    <>
      <Question l={l} />
      <h2>Practice on your own</h2>
      <p>{l.task}</p>
      <details className="solution">
        <summary>
          <Lightbulb size={18} /> See a worked solution <ChevronRight size={18} />
        </summary>
        <p>{guides[l.slug].walkthrough}</p>
      </details>
    </>
  )
}

function Round({ list, restart, exit }) {
  const [answers, answer] = useState([])
  const [i, advance] = useState(0)
  const heading = useRef(null)
  const l = list[i]
  useEffect(() => {
    heading.current?.focus({ preventScroll: true })
    window.scrollTo(0, 0)
  }, [i, list])
  const missed = list.filter((_, j) => answers[j] === false)
  if (!l)
    return (
      <div className="round">
        <section className="panel score">
          <Trophy size={42} />
          <h1 ref={heading} tabIndex={-1}>
            Round complete
          </h1>
          <p>
            You answered{' '}
            <b>
              {list.length - missed.length} of {list.length}
            </b>{' '}
            correctly.
            {missed.length
              ? ' Try the missed questions again or read the linked lessons.'
              : ' Every answer was correct.'}
          </p>
          <div className="actions">
            {missed.length > 0 && (
              <button className="btn primary" onClick={() => restart(missed)}>
                <RotateCcw /> Retry missed ({missed.length})
              </button>
            )}
            <button className={'btn ' + (missed.length ? 'secondary' : 'primary')} onClick={exit}>
              Choose another round <ArrowRight />
            </button>
          </div>
        </section>
        <h2 className="sectionTitle">Review the lessons</h2>
        <div className="rows">
          {list.map((item, j) => (
            <a key={item.slug} href={href('lesson/' + item.slug)} className="row">
              {answers[j] ? (
                <CircleCheck className="green" aria-label="Correct" />
              ) : (
                <RotateCcw className="miss" aria-label="Missed" />
              )}
              <div>
                <small>{item.course.name}</small>
                <strong>{item.title}</strong>
              </div>
              <ChevronRight />
            </a>
          ))}
        </div>
      </div>
    )
  const ready = answers.length > i
  return (
    <div className="round">
      <div className="split">
        <button className="textLink" onClick={exit}>
          <ArrowLeft />
          End round
        </button>
        <strong>{answers.filter(Boolean).length} correct</strong>
      </div>
      <progress aria-label="Round progress" max={list.length} value={answers.length} />
      <h1 tabIndex={-1} ref={heading}>
        {l.title}
      </h1>
      <Question
        l={l}
        key={l.slug}
        caption={'Question ' + (i + 1) + ' of ' + list.length}
        onAnswer={(correct) => answer((prev) => [...prev, correct])}
      />
      <div className="split roundNav">
        <span>{l.course.name}</span>
        {ready && (
          <button className="btn primary" onClick={() => advance(i + 1)}>
            {i === list.length - 1 ? 'See results' : 'Next question'} <ArrowRight />
          </button>
        )}
      </div>
    </div>
  )
}

export default function Practice({ scope }) {
  const { s } = useStudy()
  const [topic, setTopic] = useState(scope || String(s.year))
  const [length, setLength] = useState(5)
  const [round, setRound] = useState(null)
  const [serial, changeSerial] = useState(0)
  const available = pool(s, topic)
  const missed = pool(s, 'missed')
  const topicCourse = courses.find((c) => c.id === topic)
  const total = Object.keys(s.concepts).length
  const special = [
    [
      'missed',
      'Missed questions',
      RotateCcw,
      'Questions you miss here or in a lesson will appear here.',
    ],
    [
      'studied',
      'Completed lessons',
      BookOpen,
      'Complete a numeric lesson check to practice that topic.',
    ],
    ['saved', 'Bookmarked topics', Bookmark, 'Bookmark a lesson or course to add its questions.'],
    ['all', 'All subjects', Shuffle, ''],
  ]
  const group = special.find(([id]) => topic === id)
  function start(list) {
    changeSerial((n) => n + 1)
    setRound(list)
    window.scrollTo(0, 0)
  }
  if (round) return <Round key={serial} list={round} restart={start} exit={() => setRound(null)} />
  const sizes = [
    ...new Set([5, 10, 20, available.length].filter((n) => n && n <= available.length && n <= 36)),
  ]
  const size = sizes.includes(length) ? length : sizes[0]
  const art = topicCourse || available[0]?.course || courses[0]
  return (
    <>
      <Heading
        title="Practice"
        tag="Study sessions"
        desc="Test your understanding, one question at a time. New questions come first, followed by ones you missed."
      >
        <div className="practiceModes">
          <a
            href={href('drills/' + (topicCourse?.year || Number(topic) || s.year))}
            className="btn secondary"
          >
            <Calculator />
            Calculation drills
          </a>
          <a href="#/glossary" className="btn secondary">
            <BookOpen />
            Flashcards
          </a>
        </div>
      </Heading>
      <div className="columns practiceSetup">
        <section className={'panel setup tone' + tones[art.art]}>
          <div className="setupTitle">
            <div>
              <small>
                {available.length} {available.length === 1 ? 'question' : 'questions'} available
              </small>
              <h2>{topicCourse?.name || group?.[1] || years[Number(topic) - 1]}</h2>
            </div>
            <Art n={art.art} />
          </div>
          <div className="settings">
            <label>
              Choose a topic
              <select value={topic} onChange={(e) => setTopic(e.target.value)}>
                <optgroup label="Collections">
                  {special.map(([id, name]) => (
                    <option key={id} value={id}>
                      {name}
                    </option>
                  ))}
                </optgroup>
                <optgroup label="By year">
                  {years.map((name, i) => (
                    <option key={name} value={i + 1}>
                      Year {i + 1} · {name}
                    </option>
                  ))}
                </optgroup>
                {years.map((name, i) => (
                  <optgroup key={name} label={name}>
                    {courses
                      .filter((c) => c.year === i + 1)
                      .map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                  </optgroup>
                ))}
              </select>
            </label>
            {available.length ? (
              <>
                <fieldset>
                  <legend>Questions per round</legend>
                  <div className="sizes">
                    {sizes.map((n) => (
                      <button key={n} aria-pressed={size === n} onClick={() => setLength(n)}>
                        {n}
                        {n === available.length ? ' · All' : ''}
                      </button>
                    ))}
                  </div>
                </fieldset>
                <button className="btn primary" onClick={() => start(pick(available, s.concepts, size))}>
                  Start practice <ArrowRight />
                </button>
              </>
            ) : (
              <>
                <p>{group?.[3]}</p>
                <a href="#/curriculum" className="textLink">
                  Find a lesson <ArrowRight />
                </a>
              </>
            )}
          </div>
        </section>
        <aside>
          <section className="panel collections">
            <small>
              <Brain size={18} /> Your practice
            </small>
            <h3>
              {total} of {lessons.length} tried
            </h3>
            <progress aria-label="Questions tried" max={lessons.length} value={total} />
            {special.map(([id, name, Icon]) => (
              <button
                key={id}
                className="collection"
                aria-pressed={topic === id}
                onClick={() => setTopic(id)}
              >
                <Icon size={19} />
                {name}
                <b>{pool(s, id).length}</b>
              </button>
            ))}
          </section>
          <div className="panel">
            <h3>{missed.length ? 'Ready for another try?' : 'How review works'}</h3>
            <p>
              A correct answer clears a missed question. Numerical checks in lessons track completion and
              schedule reviews separately.
            </p>
            <a href="#/progress" className="textLink">
              My progress <ArrowRight />
            </a>
          </div>
        </aside>
      </div>
    </>
  )
}
