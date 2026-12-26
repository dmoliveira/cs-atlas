import React, { useState, useRef, useEffect } from 'react'
import { ArrowRight, BookOpen, Check, Download, RefreshCw, Trash2, WifiOff } from 'lucide-react'
import { Art, Back, Heading } from './shared.jsx'
import { supported, mb, inventory, currentCopy, saveCopy, removeCopy } from './offline.js'
import './offline.css'

export default function Offline() {
  const [pack, setPack] = useState(null)
  const [saved, setSaved] = useState(null)
  const [pending, setPending] = useState(true)
  const [message, tell] = useState('')
  const [progress, advance] = useState(null)
  const [confirm, ask] = useState(false)
  const [available, allow] = useState(true)
  const active = useRef(null)
  const current = saved && pack && saved.version === pack.version

  async function inspect() {
    tell('')
    setPending(true)
    try {
      if (!supported()) throw Error()
      const copy = await currentCopy()
      setSaved(copy)
      const info = await inventory().catch(() => null)
      setPack(info)
      if (!info)
        tell(
          copy
            ? 'Using the saved version. Reconnect to check for updates.'
            : 'Connect to the published site to download a copy.',
        )
    } catch {
      allow(false)
      tell('Offline storage is unavailable here. Open CS Atlas in a regular browser window over HTTPS.')
    } finally {
      setPending(false)
    }
  }
  useEffect(() => {
    inspect()
    return () => active.current?.abort()
  }, [])

  async function save() {
    const job = new AbortController()
    active.current = job
    tell('')
    ask(false)
    advance({ done: 0, bytes: 0, reused: 0 })
    try {
      const copy = await saveCopy(pack, job.signal, advance)
      setSaved(copy)
      tell(
        'Offline copy ready. ' +
          (copy.reused ? 'Reused ' + mb(copy.reused) + ' from this browser. ' : '') +
          'You can now reopen this address without a connection.',
      )
    } catch (e) {
      const message = job.signal.aborted
        ? 'Download cancelled.'
        : e.name === 'QuotaExceededError'
          ? 'The browser needs more free storage.'
          : e.message || 'Download interrupted. Try again.'
      tell(message + (saved ? ' The previous copy is still available.' : ''))
    } finally {
      active.current = null
      advance(null)
    }
  }
  async function remove() {
    setPending(true)
    try {
      await removeCopy()
      setSaved(null)
      tell('Offline copy removed. Your progress is unchanged.')
    } catch {
      tell('Could not remove this browser’s offline copy. Close other CS Atlas tabs and try again.')
    } finally {
      setPending(false)
      ask(false)
    }
  }

  return (
    <>
      <Back path="progress">My progress</Back>
      <Heading
        title="Study offline"
        tag="On this device"
        desc="Take the lessons, editor, projects and labs with you. The download includes four PDF books, the project workbook, audio introductions, videos and captions."
      />
      <div className="columns offlinePage">
        <section className="panel offlineCard tone0">
          <div className="split">
            <div>
              <small>
                {saved ? <Check size={18} /> : <WifiOff size={18} />}
                {saved ? 'Saved in this browser' : 'Optional download'}
              </small>
              <h2>{saved ? 'Your offline library' : 'Save the full atlas'}</h2>
              {saved && (
                <p>
                  {mb(saved.total)} · Saved {new Date(saved.date).toLocaleDateString()}
                </p>
              )}
            </div>
            <Art n={6} />
          </div>
          {progress ? (
            <div className="offlineProgress">
              <progress aria-label="Offline download" value={progress.bytes} max={pack.total} />
              <p role="status">
                {mb(progress.bytes)} of {mb(pack.total)} processed · {progress.done} of{' '}
                {pack.files.length} files verified
              </p>
              <button className="btn secondary" onClick={() => active.current?.abort()}>
                Cancel download
              </button>
            </div>
          ) : pending ? (
            <p role="status">Checking this browser…</p>
          ) : confirm ? (
            <div>
              <p>
                Remove the saved library from this browser? Your progress, notes, reports and drafts will
                stay here.
              </p>
              <div className="actions">
                <button className="btn secondary" onClick={() => ask(false)}>
                  Keep copy
                </button>
                <button className="btn primary" onClick={remove}>
                  Confirm removal
                </button>
              </div>
            </div>
          ) : (
            available && (
              <>
                <p>
                  {current
                    ? 'Your offline copy is up to date.'
                    : saved && pack
                      ? 'Keep this page open while updating. Unchanged files are verified and reused where possible.'
                      : !saved
                        ? 'Keep this page open during the download. You can cancel at any time.'
                        : null}
                </p>
                <div className="actions">
                  {pack && !current && (
                    <button className="btn primary" onClick={save}>
                      <Download />
                      {saved ? 'Update copy' : 'Save offline · ' + mb(pack.total)}
                    </button>
                  )}
                  {saved && (
                    <a className="btn secondary" href="#/curriculum">
                      <BookOpen />
                      Browse courses
                    </a>
                  )}
                  {!pack && (
                    <button className="btn secondary" onClick={inspect}>
                      <RefreshCw />
                      Check again
                    </button>
                  )}
                </div>
                {saved && (
                  <div className="actions">
                    {current && (
                      <button className="textLink" onClick={save}>
                        <RefreshCw />
                        Download again
                      </button>
                    )}
                    <button
                      className="textLink"
                      onClick={() => {
                        ask(true)
                        tell('')
                      }}
                    >
                      <Trash2 />
                      Remove copy
                    </button>
                  </div>
                )}
              </>
            )
          )}
          {!!message && <p role="status">{message}</p>}
        </section>
        <aside className="panel">
          <h2>Before you go</h2>
          <p>
            Use a regular browser window. Private windows may discard saved files. Bookmark this site,
            disconnect and reload one lesson to check your copy. External readings, Discussions and
            donations still need a connection.
          </p>
          <p>Your browser can reclaim storage. Keep a separate progress backup for your own work.</p>
          <a href="#/progress" className="textLink">
            Manage progress <ArrowRight />
          </a>
        </aside>
      </div>
    </>
  )
}
