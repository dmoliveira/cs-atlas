import React, { useEffect, useState, useRef } from 'react'
import {
  ArrowRight,
  BookOpen,
  Check,
  ChevronRight,
  CircleCheck,
  CodeXml,
  Copy,
  Download,
  FileCode2,
  Lightbulb,
  ListChecks,
  Play,
  RotateCcw,
  Square,
  Terminal,
  Undo2,
  X,
} from 'lucide-react'
import { courses, years } from './catalog.js'
import { challenges, compact, customArguments } from './challenges.js'
import { Back, Heading, Art, href, useStudy } from './shared.jsx'
import './code.css'

function Catalog() {
  const { s, patch } = useStudy()
  return (
    <>
      <Back path="projects">Projects</Back>
      <Heading
        title="Coding exercises"
        tag="JavaScript"
        desc="Build one part of each project in your browser. Edit the starter, run the examples, then try your own inputs."
      />
      <div className="years" aria-label="Choose a year">
        {years.map((name, i) => (
          <button key={name} aria-pressed={s.year === i + 1} onClick={() => patch({ year: i + 1 })}>
            Year {i + 1}
          </button>
        ))}
      </div>
      <h2 className="sectionTitle">{years[s.year - 1]}</h2>
      <div className="rows">
        {courses
          .filter((c) => c.year === s.year)
          .map((c) => {
            const e = challenges[c.id]
            return (
              <a href={href('code/' + c.id)} key={c.id} className="row courseRow">
                <Art n={c.art} />
                <div>
                  <small>{c.name}</small>
                  <strong>{e.title}</strong>
                  <p>
                    {e.cases.length} tests ·{' '}
                    {s.solved.includes(c.id)
                      ? 'Solved'
                      : Object.hasOwn(s.drafts, c.id)
                        ? 'Draft saved'
                        : 'Ready to try'}
                  </p>
                </div>
                {s.solved.includes(c.id) ? <CircleCheck className="green" /> : <ChevronRight />}
              </a>
            )
          })}
      </div>
    </>
  )
}

// Color tokens as plain React text. The textarea remains the keyboard and screen reader surface.
const tokens =
  /(\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|\b(?:const|let|var|for|of|in|while|if|else|return|break|continue|function|new|throw|typeof|switch|case|default)\b|\b(?:true|false|null|undefined|\d+\.?\d*)\b|\b[a-zA-Z_$][\w$]*(?=\s*\())/g
function Highlight({ code }) {
  return code.split(tokens).map((part, i) => {
    if (!(i % 2)) return part
    const kind = part.startsWith('/')
      ? 'comment'
      : /^["']/.test(part)
        ? 'string'
        : /^(true|false|null|undefined|\d)/.test(part)
          ? 'value'
          : /^(const|let|var|for|of|in|while|if|else|return|break|continue|function|new|throw|typeof|switch|case|default)$/.test(
                part,
              )
            ? 'keyword'
            : 'call'
    return (
      <span className={'token-' + kind} key={i}>
        {part}
      </span>
    )
  })
}
function Editor({ code, change, run, disabled }) {
  const editor = useRef(null),
    painted = useRef(null),
    gutter = useRef(null)
  const lines = code.split('\n').length
  function sync() {
    const el = editor.current
    if (!el) return
    gutter.current.scrollTop = painted.current.scrollTop = el.scrollTop
    painted.current.scrollLeft = el.scrollLeft
  }
  useEffect(sync, [code])
  return (
    <div className="editor" style={{ '--lines': Math.max(10, Math.min(18, lines + 1)) }}>
      <pre className="gutter" aria-hidden="true" ref={gutter}>
        {Array.from({ length: lines }, (_, i) => i + 1).join('\n')}
      </pre>
      <pre className="paint" aria-hidden="true" ref={painted}>
        <Highlight code={code} />
        {'\n'}
      </pre>
      <textarea
        ref={editor}
        autoCorrect="off"
        spellCheck={false}
        autoCapitalize="off"
        autoComplete="off"
        wrap="off"
        maxLength={16000}
        aria-label="JavaScript editor"
        aria-keyshortcuts="Meta+Enter Control+Enter"
        onScroll={sync}
        value={code}
        readOnly={disabled}
        onChange={(e) => change(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
            e.preventDefault()
            if (!disabled) run()
          }
        }}
      />
    </div>
  )
}
function TestList({ exercise: e, rows }) {
  return (
    <ol className="testList">
      {e.cases.map(([args, expected], i) => {
        const r = rows?.[i]
        return (
          <li key={i}>
            {r ? (
              r.ok ? (
                <CircleCheck className="green" aria-label="Passed" />
              ) : (
                <X className="miss" aria-label="Failed" />
              )
            ) : (
              <b>{i + 1}</b>
            )}
            <div>
              <code>
                {e.name}({args.map((v) => compact(v, 60)).join(', ')})
              </code>
              <p>
                Expected <code>{compact(expected, 60)}</code>
              </p>
              {r && !r.ok && (
                <p className="miss">
                  {r.error || (
                    <>
                      Received <code>{compact(r.value, 80)}</code>
                    </>
                  )}
                </p>
              )}
              {r?.logs?.length > 0 && <pre className="logged">{r.logs.join('\n')}</pre>}
              {JSON.stringify(args).length > 120 && (
                <details>
                  <summary>Full arguments</summary>
                  <code>{JSON.stringify(args)}</code>
                </details>
              )}
            </div>
          </li>
        )
      })}
    </ol>
  )
}
function Workspace({ c, children }) {
  const { s, update, error: storageError, patch } = useStudy()
  const e = challenges[c.id],
    code = s.drafts[c.id] ?? e.starter
  const [original, saveOriginal] = useState(null)
  const [copied, setCopied] = useState('')
  const [args, setArgs] = useState(JSON.stringify(e.cases[0][0]))
  const [busy, setBusy] = useState(false)
  const [result, setResult] = useState(null)
  const [trial, setTrial] = useState(null)
  const worker = useRef(null),
    timer = useRef(null)
  const passed = result?.rows?.filter((r) => r.ok).length
  const all = passed === e.cases.length
  function stop() {
    clearTimeout(timer.current)
    worker.current?.terminate()
    worker.current = null
    setBusy(false)
  }
  useEffect(() => {
    patch({ year: c.year })
    return () => {
      clearTimeout(timer.current)
      worker.current?.terminate()
    }
  }, [c.id])
  function change(text, keep = false) {
    if (!keep) saveOriginal(null)
    setCopied('')
    setResult(null)
    setTrial(null)
    update((v) => ({ ...v, drafts: { ...v.drafts, [c.id]: text } }))
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(code)
      setCopied('Copied')
    } catch {
      setCopied('Select the code and copy it using your keyboard.')
    }
  }
  function download() {
    const url = URL.createObjectURL(new Blob([code + '\n'], { type: 'text/javascript' }))
    const link = document.createElement('a')
    link.href = url
    link.download = c.id + '.js'
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 2000)
  }
  function run(custom = false) {
    if (worker.current) return
    const show = custom ? setTrial : setResult
    let input
    if (custom) {
      try {
        input = customArguments(args)
      } catch (err) {
        show({ error: err.message })
        return
      }
    }
    show(null)
    setBusy(true)
    function fail(message) {
      stop()
      show({ error: message })
    }
    try {
      const w = new Worker(new URL('./runner.worker.js', import.meta.url), { type: 'module' })
      worker.current = w
      timer.current = setTimeout(
        () => fail('Run stopped. The engine or your program took too long. Try again.'),
        12000,
      )
      w.onerror = (event) => {
        event.preventDefault()
        fail('Could not load the exercise engine. Reload this page and try again.')
      }
      w.onmessage = ({ data }) => {
        if (worker.current !== w) return
        stop()
        show(data)
        if (!custom && data.rows?.length === e.cases.length && data.rows.every((r) => r.ok)) {
          update((v) => (v.solved.includes(c.id) ? v : { ...v, solved: [...v.solved, c.id] }))
        }
      }
      w.postMessage({ code, name: e.name, cases: e.cases, custom: input })
    } catch {
      fail('This exercise requires a browser that supports workers and WebAssembly.')
    }
  }
  const firstError = result?.error || result?.rows?.find((r) => r.error)?.error
  const output = trial?.rows?.[0]
  return (
    <>
      <Back path="code">Coding exercises</Back>
      <Heading tag={'Year ' + c.year + ' / ' + c.name} title={e.title} desc={e.task}>
        {children}
      </Heading>
      <div className="columns coding">
        <div>
          <div className="codeWindow">
            <div className="editorTools">
              <span>
                <FileCode2 size={18} />
                {c.id}.js
              </span>
              <div className="actions">
                <button className="icon" aria-label="Copy code" title="Copy code" onClick={copy}>
                  <Copy />
                </button>
                <button
                  className="icon"
                  aria-label="Download code"
                  title="Download code"
                  onClick={download}
                >
                  <Download />
                </button>
                <button
                  disabled={busy}
                  className="icon"
                  aria-label={original !== null ? 'Undo reset' : 'Reset starter'}
                  title={original !== null ? 'Undo reset' : 'Reset starter'}
                  onClick={() => {
                    if (original !== null) {
                      change(original)
                      return
                    }
                    saveOriginal(code)
                    change(e.starter, true)
                  }}
                >
                  {original !== null ? <Undo2 /> : <RotateCcw />}
                </button>
              </div>
            </div>
            <Editor code={code} change={change} run={() => run()} disabled={busy} />
            <div className="runBar">
              <span role="status">
                {copied ||
                  (busy
                    ? 'Running in this tab…'
                    : storageError
                      ? 'Browser storage unavailable'
                      : Object.hasOwn(s.drafts, c.id)
                        ? 'Draft saved in this browser'
                        : 'JavaScript · Ctrl / ⌘ + Enter')}
              </span>
              {busy ? (
                <button className="btn secondary" onClick={stop}>
                  <Square /> Stop
                </button>
              ) : (
                <button className="btn primary" onClick={() => run()}>
                  <Play size={17} fill="currentColor" /> Run tests
                </button>
              )}
            </div>
          </div>
          <div aria-live="polite" className="feedback">
            {result && (
              <div className={'report ' + (all ? 'success' : 'retry')}>
                {all ? <CircleCheck /> : <Terminal />}
                <div>
                  <strong>{firstError || passed + ' of ' + e.cases.length + ' tests passed'}</strong>
                  {!firstError &&
                    (all ? (
                      <p>
                        All examples pass.{' '}
                        <a href={href('project/' + c.id)}>
                          Apply this to the project <ArrowRight size={16} />
                        </a>
                      </p>
                    ) : (
                      <p>
                        Check example {result.rows.findIndex((r) => !r.ok) + 1}. Expected{' '}
                        <code>{compact(e.cases[result.rows.findIndex((r) => !r.ok)][1], 55)}</code>,
                        received <code>{compact(result.rows.find((r) => !r.ok)?.value, 55)}</code>.
                      </p>
                    ))}
                </div>
              </div>
            )}
          </div>
          <details className="codeDetail">
            <summary>
              <Terminal /> Try your own input <ChevronRight />
            </summary>
            <form
              onSubmit={(event) => {
                event.preventDefault()
                run(true)
              }}
            >
              <label>
                Arguments for <code>{e.signature}</code>
                <textarea
                  aria-label="Custom arguments"
                  value={args}
                  rows={2}
                  onChange={(ev) => {
                    setArgs(ev.target.value)
                    setTrial(null)
                  }}
                  maxLength={4000}
                  spellCheck={false}
                  disabled={busy}
                />
              </label>
              <p>
                Use a JSON array with one entry per argument. For a single array argument, enclose it in
                another pair of brackets.
              </p>
              <button className="btn secondary" disabled={busy}>
                <Play />
                Run input
              </button>
              <div role="status">
                {trial && (
                  <pre className="logged">
                    {trial.error ||
                      output?.error ||
                      [...output.logs, 'Returned ' + compact(output.value, 1500)].join('\n')}
                  </pre>
                )}
              </div>
            </form>
          </details>
          <details className="codeDetail">
            <summary>
              <Lightbulb /> Show hint <ChevronRight />
            </summary>
            <p>{e.hint}</p>
          </details>
          <details className="codeDetail">
            <summary>
              <CodeXml /> Reference solution <ChevronRight />
            </summary>
            <pre className="reference">
              <code>
                <Highlight code={e.solution} />
              </code>
            </pre>
            <p>{e.reasoning}</p>
          </details>
          <p className="limits">
            This editor runs synchronous JavaScript in a local QuickJS worker. Each test starts fresh
            with 8 MB of memory and about 300 ms to run. Use <code>console.log</code> to inspect values.
            No network, browser or file access.
          </p>
        </div>
        <aside>
          <section className="panel exampleTests">
            <small>
              <ListChecks size={19} /> Test cases
            </small>
            <h2>{e.signature}</h2>
            <TestList exercise={e} rows={result?.rows} />
          </section>
          <section className="panel">
            <small>
              <BookOpen size={17} /> Keep learning
            </small>
            <a className="textLink" href={href('course/' + c.id)}>
              {c.name} <ArrowRight />
            </a>
            <a className="textLink" href={href('project/' + c.id)}>
              {c.project.title} <ArrowRight />
            </a>
          </section>
        </aside>
      </div>
    </>
  )
}
export default function Code({ c, children }) {
  return c ? <Workspace c={c}>{children}</Workspace> : <Catalog />
}
