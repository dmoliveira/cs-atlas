import React from 'react'
import Chart from '../../src/figures/Chart.jsx'
import Highlight from '../../src/Highlight.jsx'
import { url, pad } from './data.js'

const decks = [
  'From the first assignment to a searchable list and a working web interface.',
  'Follow an instruction through the processor, memory, operating system and network.',
  'From vectors and sampled signals to concurrent programs and predictive models.',
  'Design, measure and defend a system that can serve a real need.',
]
function Page({ n, book, section, children, kind = '', back = 2, label = 'Contents', next }) {
  return (
    <article className={'sheet ' + kind} id={'page-' + n} data-page={n}>
      <header>
        <a href={url('curriculum')}>
          <i /> CS Atlas
        </a>
        <span>
          YEAR {book.year} <em>/</em> {section}
        </span>
      </header>
      <main>{children}</main>
      <footer>
        <a href={'#page-' + back}>
          ← {label} <span>p. {back}</span>
        </a>
        {next}
        <b>{String(n).padStart(3, '0')}</b>
      </footer>
    </article>
  )
}

function Art({ n }) {
  return <span className="sprite" data-art={n} aria-hidden="true" />
}
function Cover({ book }) {
  return (
    <article className="sheet cover" id="page-1" data-page="1">
      <div className="brand">
        <i /> CS Atlas
      </div>
      <b>COMPUTER SCIENCE &amp; ENGINEERING</b>
      <div className="montage">
        {book.subjects.map((c) => (
          <Art key={c.id} n={c.art} />
        ))}
      </div>
      <div className="coverIntro">
        <span>
          YEAR {pad(book.year)} <em>/</em> 04
        </span>
        <h1>{book.name}</h1>
        <p>{decks[book.year - 1]}</p>
      </div>
      <div className="coverLinks">
        <span>6 courses · 36 lessons · 2 term challenges</span>
        <a href="#page-2">Start reading →</a>
      </div>
    </article>
  )
}
function Contents({ book, solutions = false }) {
  return (
    <Page
      n={solutions ? 155 : 2}
      book={book}
      section={solutions ? 'Answer key' : 'Study guide'}
      back={solutions ? 2 : 155}
      label={solutions ? 'Contents' : 'Answer key'}
    >
      <small>{solutions ? 'Check your work' : 'Your year at a glance'}</small>
      <h2>{solutions ? 'Answers and reasoning' : book.name}</h2>
      {!solutions ? (
        <>
          <p>
            Start with one question. Predict the result of a small experiment and check the worked trace.
            Use a separate sheet to cover the next row. Make a prediction before you uncover it.
          </p>
          <p>
            Each lesson has four pages. The first two explain the idea. The third asks you to find a
            mistake. The fourth is for independent work. The <a href="#page-155">answer key</a> begins on
            page 155.
          </p>
        </>
      ) : (
        <p>
          Compare the first point where your reasoning differs. A later claim can be wrong for a reason
          you have already found. When an experiment surprises you, change only one input and repeat it.
        </p>
      )}
      {book.cases.map((t, i) => (
        <div className="termIndex" key={t.number}>
          <small>Term {t.number}</small>
          {book.subjects.slice(i * 3, i * 3 + 3).map((c) => (
            <div className="indexRow" key={c.id}>
              <a href={'#page-' + (solutions ? c.lessons[0].keyPage : c.page)}>
                <span>{pad(c.number)}</span> {c.name}
              </a>
              {solutions ? (
                <div>
                  {c.lessons.map((l, j) => (
                    <a key={l.slug} href={'#page-' + l.keyPage}>
                      {l.keyPage}
                    </a>
                  ))}
                </div>
              ) : (
                <a href={'#page-' + c.page}>{c.page}</a>
              )}
            </div>
          ))}
          <div className="indexRow caseRow">
            <a href={'#page-' + (solutions ? 192 : t.page)}>Case · {t.title}</a>
            <a href={'#page-' + (solutions ? 192 : t.page)}>{solutions ? 192 : t.page}</a>
          </div>
        </div>
      ))}
      <div className="box note">
        <strong>{solutions ? 'Go further' : 'Go from paper to screen'}</strong>
        {solutions ? (
          <p>
            Use the numbers beside a course to jump to its six solution pages. Bring a revised answer and
            a new test case to your project review. Ask a classmate to reproduce the test before you
            share your result.
          </p>
        ) : (
          <p>
            Scan a lesson’s QR code or select its online link to try live diagrams, edit examples and
            save your progress. Print any four-page lesson on two sheets, double sided.
          </p>
        )}
        <a href={url(solutions ? 'community' : 'curriculum')}>
          {solutions ? 'Join the community' : 'dmoliveira.github.io/cs-atlas'} →
        </a>
      </div>
    </Page>
  )
}
function Subject({ book, c }) {
  const { project, reading } = c
  return (
    <Page n={c.page} book={book} section={'Course ' + pad(c.number)} kind="course">
      <div className="chapterHero">
        <div>
          <small>
            Course {pad(c.number)} · Term {Math.ceil(c.number / 3)}
          </small>
          <h2>{c.name}</h2>
          <p>{c.summary}</p>
        </div>
        <Art n={c.art} />
      </div>
      <div className="lessonsIndex">
        <div className="indexRow">
          <small>Lesson</small>
          <small>Pages</small>
        </div>
        {c.lessons.map((l) => (
          <div className="indexRow" key={l.slug}>
            <a href={'#page-' + l.page}>
              <span>{pad(l.number)}</span> {l.title}
            </a>
            <a href={'#page-' + l.page}>
              {l.page} - {l.page + 3}
            </a>
          </div>
        ))}
      </div>
      <div className="box project">
        <small>Course project</small>
        <h3>{project.title}</h3>
        <p>{project.build}</p>
        <p>
          <strong>Verify. </strong>
          {project.verify}
        </p>
        <p>
          <strong>Extend. </strong>
          {project.extend}
        </p>
        <a href={url('project/' + c.id + '?view=workshop')}>Open the workshop →</a>
      </div>
      <h4>Further reading</h4>
      <p>
        <a href={reading.url}>{reading.title} →</a> {reading.task}
      </p>
    </Page>
  )
}

function Inline({ text }) {
  return String(text)
    .split(/(`[^`]+`|\*\*[^*]+\*\*)/g)
    .map((v, i) =>
      i % 2 ? (
        v.startsWith('`') ? (
          <code key={i}>{v.slice(1, -1)}</code>
        ) : (
          <strong key={i}>{v.slice(2, -2)}</strong>
        )
      ) : (
        v
      ),
    )
}
function Blocks({ items }) {
  return items.map((b, i) => {
    if (typeof b === 'string')
      return (
        <p key={i}>
          <Inline text={b} />
        </p>
      )
    return (
      <div className="listing" key={i}>
        <pre>{b.language === 'js' ? <Highlight code={b.code} /> : b.code}</pre>
        {b.trial && (
          <>
            <div className="try">
              <strong>Predict. </strong>
              {b.trial.prompt}
            </div>
            <pre>
              <Highlight code={b.trial.sample} />
            </pre>
          </>
        )}
      </div>
    )
  })
}
function Table({ columns, rows }) {
  return (
    <table>
      <thead>
        <tr>
          {columns.map((v, i) => (
            <th key={i}>
              <Inline text={v} />
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((r, i) => (
          <tr key={i}>
            {r.map((v, j) => (
              <td key={j}>
                <Inline text={v} />
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}
function Experiment({ trial: t }) {
  return (
    <div className="experiment">
      <small>Try it</small>
      <h4>{t.title}</h4>
      <p>{t.question}</p>
      <Chart chart={t.chart} />
      <div className="inputs">{t.inputs}</div>
      <div className="takeaway">
        <strong>{t.headline}</strong> <p>{t.explanation}</p>
      </div>
    </div>
  )
}
function QR({ qr, href }) {
  const [s, d] = qr[href]
  return (
    <a className="qr" href={href}>
      <svg viewBox={'0 0 ' + s + ' ' + s} aria-label="Scan to open the lesson">
        <path fill="#191735" d={d} />
      </svg>
      <span>Open online</span>
    </a>
  )
}

function Lesson({ book, c, l, qr }) {
  const { chapter: r, page, keyPage, guide } = l
  const { walk: w, diagnosis: d, challenge: h } = r
  const href = url('lesson/' + l.slug)
  const interactive = l.trial || r.topics[1].content.some((b) => b.trial) ? 'method' : 'reasoning'
  const common = { book, section: c.name, back: c.page, label: 'Course ' + pad(c.number) }
  const topic = (i) => (
    <>
      <h3>{r.topics[i].title}</h3>
      <Blocks items={r.topics[i].content} />
    </>
  )
  return (
    <>
      <Page {...common} n={page} kind="start" next={<a href={href}>Online chapter →</a>}>
        <div className="opening">
          <div>
            <small>Lesson {pad(l.number)} · 1 of 4</small>
            <h2>{l.title}</h2>
            <h3>{r.question}</h3>
          </div>
          <QR qr={qr} href={href} />
        </div>
        <Blocks items={r.intro} />
        {topic(0)}
      </Page>
      <Page
        {...common}
        n={page + 1}
        kind="method"
        next={<a href={href + '?part=' + interactive}>Try the experiment →</a>}
      >
        <small>Lesson {pad(l.number)} · 2 of 4</small>
        <h2>{r.topics[1].title}</h2>
        <Blocks items={r.topics[1].content} />
        {l.trial && <Experiment trial={l.trial} />}
        {!l.trial && (
          <div className="box note experimentNotes">
            <strong>Check the example</strong>
            <p>Change one input. What changes in your trace, and which result can you still predict?</p>
            <div className="lines" />
          </div>
        )}
      </Page>
      <Page
        {...common}
        n={page + 2}
        kind="walk"
        next={<a href={'#page-' + keyPage}>Feedback · p. {keyPage} →</a>}
      >
        <small>Lesson {pad(l.number)} · 3 of 4</small>
        <h2>{w.title}</h2>
        <Blocks items={w.before} />
        <Table columns={w.columns} rows={w.rows} />
        <Blocks items={w.after} />
        <div className="problem">
          <small>Find the first mistake</small>
          <h3>{d.title}</h3>
          <Blocks items={d.prompt} />
          <ol>
            {d.statements.map((s, j) => (
              <li key={j}>
                <Inline text={s} />
              </li>
            ))}
          </ol>
        </div>
      </Page>
      <Page
        {...common}
        n={page + 3}
        kind="practice"
        next={<a href={'#page-' + keyPage}>Answers · p. {keyPage} →</a>}
      >
        <small>Lesson {pad(l.number)} · 4 of 4</small>
        <h2>{h.title}</h2>
        <Blocks items={h.task} />
        <div className="lines" />
        <div className="box hint">
          <strong>Hint</strong>
          <Blocks items={h.hint} />
        </div>
        <h3>Check your understanding</h3>
        <div className="miniExample">
          <strong>Example. </strong>
          {l.example}
        </div>
        <ol className="questions">
          <li>{l.question}</li>
          <li>{l.followUp}</li>
          <li>
            {guide.ask}
            <ol type="A">
              {guide.choices.map((v, j) => (
                <li key={j}>{v}</li>
              ))}
            </ol>
          </li>
          <li>{l.task}</li>
        </ol>
        <a className="more" href={url('drill/' + l.slug)}>
          Try four variations online →
        </a>
      </Page>
    </>
  )
}
function Key({ l, book, c }) {
  const {
    chapter: { diagnosis: d, challenge: h },
    guide: g,
  } = l
  return (
    <Page
      n={l.keyPage}
      book={book}
      section={'Answers / ' + c.name}
      kind="key"
      back={l.page}
      label={'Lesson ' + pad(l.number)}
      next={<a href="#page-155">Key index →</a>}
    >
      <small>Lesson {pad(l.number)} · Answers</small>
      <h2>{l.title}</h2>
      <h4>
        <a href={'#page-' + (l.page + 2)}>First mistake · Step {d.correct + 1}</a>
      </h4>
      <ol>
        {d.feedback.map((v, j) => (
          <li key={j} className={d.correct === j ? 'correct' : ''}>
            <Inline text={v} />
          </li>
        ))}
      </ol>
      <h4>
        <a href={'#page-' + (l.page + 3)}>{h.title}</a>
      </h4>
      <Blocks items={h.solution} />
      <h4>Review answers</h4>
      <ol>
        <li>
          <strong>{l.answer}. </strong>
          {l.why}
        </li>
        <li>{l.explanation}</li>
        <li>
          <strong>{'ABC'[g.correct]}. </strong>
          {g.explain}
        </li>
        <li>{g.walkthrough}</li>
      </ol>
    </Page>
  )
}
function Case({ book, t }) {
  return (
    <Page
      n={t.page}
      book={book}
      section={'Term ' + t.number}
      kind="term"
      next={<a href="#page-192">Case answers · p. 192 →</a>}
    >
      <small>Term {t.number} · Case study</small>
      <h2>{t.title}</h2>
      <p>{t.brief}</p>
      <p>{t.setup}</p>
      <Table columns={t.table} rows={t.rows} />
      <h4>Work from the data</h4>
      <ol>
        {t.checks.map(([slug, ask]) => (
          <li key={slug}>{ask}</li>
        ))}
      </ol>
      <h4>What to submit</h4>
      <p>{t.deliver}</p>
      <div className="box note">
        <strong>Extension</strong>
        <p>{t.extension}</p>
        <a href={url('term/' + t.number)}>Download the data and check your results →</a>
      </div>
    </Page>
  )
}
function Last({ book }) {
  return (
    <Page
      n={192}
      book={book}
      section="Answers"
      kind="last"
      next={<a href={url('projects')}>Project library →</a>}
    >
      <small>Answer key</small>
      <h2>Term challenges</h2>
      {book.cases.map((t) => (
        <div key={t.page}>
          <h3>
            <a href={'#page-' + t.page}>
              Term {t.number} · {t.title}
            </a>
          </h3>
          <ol>
            {t.checks.map(([slug, , , answer, why]) => (
              <li key={slug}>
                <strong>{answer}. </strong>
                {why}
              </li>
            ))}
          </ol>
        </div>
      ))}
      <div className="credit">
        CS Atlas · Diego Marinho ·{' '}
        <a href="https://github.com/dmoliveira/cs-atlas">Source, credits and MIT license</a>
      </div>
    </Page>
  )
}
export default function Edition({ book, qr }) {
  return (
    <>
      <Cover book={book} />
      <Contents book={book} />
      {book.subjects.map((c, j) => (
        <React.Fragment key={c.id}>
          <Subject book={book} c={c} />
          {c.lessons.map((l) => (
            <Lesson key={l.slug} book={book} l={l} c={c} qr={qr} />
          ))}
          {j % 3 === 2 && <Case book={book} t={book.cases[Math.floor(j / 3)]} />}
        </React.Fragment>
      ))}
      <Contents book={book} solutions />
      {book.subjects.map((c) => c.lessons.map((l) => <Key key={l.slug} book={book} c={c} l={l} />))}
      <Last book={book} />
    </>
  )
}
