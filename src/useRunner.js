import { useEffect, useRef, useState } from 'react'

// Short-lived worker shared by the project editor and the reading examples.
// The WebAssembly engine only loads in response to a request to run code.
export function useRunner(key) {
  const active = useRef(null)
  const [busy, setBusy] = useState(false)
  function dispose() {
    if (active.current) {
      clearTimeout(active.current.timer)
      active.current.worker.terminate()
      active.current = null
    }
  }
  function stop() {
    dispose()
    setBusy(false)
  }
  useEffect(() => {
    setBusy(false)
    return dispose
  }, [key])
  function start(input, show) {
    if (active.current) return
    setBusy(true)
    try {
      const worker = new Worker(new URL('./runner.worker.js', import.meta.url), { type: 'module' })
      function finish(data) {
        if (active.current?.worker !== worker) return
        stop()
        show(data)
      }
      const timer = setTimeout(
        () => finish({ error: 'Run stopped. The engine or your program took too long. Try again.' }),
        12000,
      )
      active.current = { worker, timer }
      worker.onerror = (event) => {
        event.preventDefault()
        finish({ error: 'Could not load the exercise engine. Reload this page and try again.' })
      }
      worker.onmessage = ({ data }) => finish(data)
      worker.postMessage(input)
    } catch {
      stop()
      show({ error: 'This exercise requires a browser that supports workers and WebAssembly.' })
    }
  }
  return { start, stop, busy }
}
