import React, { useEffect, useRef, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  Layers,
  RotateCcw,
  Search,
  Shuffle,
  X,
} from 'lucide-react'
import { courses, years } from './catalog.js'
import { glossary, filterEntries, drawCards } from './reference.js'
import { Art, Back, Heading, href, tones, useStudy } from './shared.jsx'
import { IllustratedHeading } from './Journey.jsx'
import './glossary.css'

function Explanation({ entry }) {
  return (
    <>
      <p className="definition">{entry.definition}</p>
      <p className="wordExample">
        <b>Example</b>
        {entry.example}
      </p>
      <a className="textLink" href={href('lesson/' + entry.lesson.slug)}>
        <BookOpen />
        {entry.lesson.title}
        <ArrowRight />
      </a>
    </>
  )
}

function Flashcards({ deck, start, exit, Save }) {
  const [index, next] = useState(0)
  const [revealed, reveal] = useState(false)
  const [retry, repeat] = useState([])
  const heading = useRef(null)
  const entry = deck[index]
  useEffect(() => {
    window.scrollTo(0, 0)
    heading.current.focus({ preventScroll: true })
  }, [index])
  function rate(known) {
    if (!known) repeat([...retry, entry])
    reveal(false)
    next(index + 1)
  }
  return (
    <section className="deck">
      <div className="split">
        <button className="textLink" onClick={exit}>
          <ArrowLeft />
          Back to glossary
        </button>
        <span>
          Card {Math.min(index + 1, deck.length)} of {deck.length}
        </span>
      </div>
      <progress aria-label="Cards reviewed" max={deck.length} value={index} />
      {entry ? (
        <div className={'flash tone' + tones[entry.lesson.course.art]}>
          <div className="flashTop">
            <small>{entry.lesson.course.name}</small>
            <Save item={entry.key} />
          </div>
          <Art n={entry.lesson.course.art} />
          <h1 tabIndex={-1} ref={heading}>
            {entry.title}
          </h1>
          {revealed ? (
            <>
              <div role="status">
                <Explanation entry={entry} />
              </div>
              <div className="actions">
                <button className="btn secondary" onClick={() => rate(false)}>
                  <RotateCcw />
                  Review again
                </button>
                <button className="btn primary" onClick={() => rate(true)}>
                  <Check />
                  Got it
                </button>
              </div>
            </>
          ) : (
            <>
              <p>How would you explain this to a classmate? Think of an example.</p>
              <button className="btn primary" onClick={() => reveal(true)}>
                Show definition <ArrowRight />
              </button>
            </>
          )}
        </div>
      ) : (
        <div className="flash tone1">
          <CheckCircle2 className="green" size={52} />
          <h1 tabIndex={-1} ref={heading}>
            Round complete
          </h1>
          <p>
            You recalled {deck.length - retry.length} of {deck.length} cards.{' '}
            {retry.length
              ? 'Review the ones you marked before starting a new round.'
              : 'Try using one term to explain a lab result.'}
          </p>
          <div className="actions">
            {retry.length > 0 && (
              <button className="btn primary" onClick={() => start(retry)}>
                Review marked cards ({retry.length}) <RotateCcw />
              </button>
            )}
            <button className="btn secondary" onClick={exit}>
              Choose another set
            </button>
          </div>
        </div>
      )}
    </section>
  )
}

export default function Glossary({ entry, initial, Save }) {
  const { s } = useStudy()
  const [q, setQuery] = useState('')
  const [scope, setScope] = useState(initial)
  const [deck, setDeck] = useState(null)
  const [round, setRound] = useState(0)
  function start(list) {
    setRound((r) => r + 1)
    setDeck(drawCards(list))
  }
  if (entry) {
    const course = entry.lesson.course
    return (
      <>
        <Back path="glossary">Glossary</Back>
        <IllustratedHeading
          c={course}
          title={entry.title}
          tag={'Year ' + course.year + ' / ' + course.name}
        >
          <Save item={entry.key} />
        </IllustratedHeading>
        <div className="columns">
          <article className="panel wordDetail">
            <Explanation entry={entry} />
          </article>
          <aside className="panel">
            <small>In this course</small>
            {glossary
              .filter((g) => g !== entry && g.lesson.course === course)
              .map((g) => (
                <a className="textLink" key={g.key} href={href(g.key)}>
                  {g.title} <ArrowRight />
                </a>
              ))}
            <a className="textLink" href={href('glossary?scope=' + course.id)}>
              <Layers />
              Course flashcards
            </a>
          </aside>
        </div>
      </>
    )
  }
  if (deck)
    return <Flashcards key={round} deck={deck} start={start} exit={() => setDeck(null)} Save={Save} />
  const list = filterEntries(q, scope, s.saved)
  return (
    <>
      <Heading
        title="Glossary"
        tag="Reference & flashcards"
        desc="Find a definition, see it in use and open the lesson that explains it. Study up to 12 cards at a time from the terms below."
      />
      <div className="wordTools">
        <label>
          <Search size={19} />
          <input
            aria-label="Find a term"
            type="search"
            placeholder="Find a term or example"
            value={q}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <select aria-label="Filter terms" value={scope} onChange={(e) => setScope(e.target.value)}>
          <option value="all">All courses</option>
          <option value="saved">Bookmarked terms</option>
          <optgroup label="By year">
            {years.map((name, i) => (
              <option key={name} value={i + 1}>
                Year {i + 1} · {name}
              </option>
            ))}
          </optgroup>
          {years.map((name, i) => (
            <optgroup label={name} key={name}>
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
        <button className="btn primary" disabled={!list.length} onClick={() => start(list)}>
          <Shuffle />
          Study flashcards ({Math.min(12, list.length)})
        </button>
      </div>
      <div className="split wordCount">
        <p role="status">
          {list.length} {list.length === 1 ? 'term' : 'terms'}
        </p>
        {(q || scope !== 'all') && (
          <button
            className="textLink"
            onClick={() => {
              setQuery('')
              setScope('all')
            }}
          >
            Clear filters <X />
          </button>
        )}
      </div>
      {list.length ? (
        <div className="wordGrid">
          {list.map((g) => (
            <article className={'word tone' + tones[g.lesson.course.art]} key={g.key}>
              <div className="split">
                <div className="thumb">
                  <Art n={g.lesson.course.art} />
                </div>
                <div className="wordTitle">
                  <small>{g.lesson.course.name}</small>
                  <h2>
                    <a href={href(g.key)}>{g.title}</a>
                  </h2>
                </div>
                <Save item={g.key} />
              </div>
              <Explanation entry={g} />
            </article>
          ))}
        </div>
      ) : (
        <div className="panel empty">
          <Search />
          <h2>No terms found</h2>
          <p>
            {scope === 'saved' && !q
              ? 'Bookmark a term to build a personal deck.'
              : 'Try a shorter search or choose another course.'}
          </p>
        </div>
      )}
    </>
  )
}
