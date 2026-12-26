import { blank, parseBackup, storageKey } from './study.js'

// The original single-record save is a read-only baseline for existing learners.
// Keep the same portable backup format. A changed field gets its own atomic
// storage item so two tabs editing different lessons never write the same key.
export const itemPrefix = storageKey + '/'
function items(field, value) {
  if (Array.isArray(value)) return new Map(value.map((id, i) => [id, i]))
  if (field === 'journals') {
    const fields = new Map()
    for (const [course, entries] of Object.entries(value))
      for (const [name, text] of Object.entries(entries)) fields.set(course + '/' + name, text)
    return fields
  }
  if (typeof value === 'object') return new Map(Object.entries(value))
  return new Map([['', value]])
}
function unpack(field, previous, entries) {
  if (Array.isArray(previous)) {
    // localStorage enumeration order varies. Restore bookmarks in the order saved.
    return [...entries].sort((a, b) => a[1] - b[1]).map(([id]) => id)
  }
  if (field === 'journals') {
    const journals = Object.create(null)
    for (const [id, text] of entries) {
      const [course, name] = id.split('/')
      journals[course] ??= Object.create(null)
      journals[course][name] = text
    }
    return journals
  }
  if (typeof previous === 'object') return Object.fromEntries(entries)
  return entries.get('')
}

export function readProgress(storage) {
  const legacy = storage.getItem(storageKey)
  const s = legacy === null ? blank() : parseBackup(legacy)
  const changed = new Map()
  for (let i = 0; i < storage.length; i++) {
    const key = storage.key(i)
    if (!key?.startsWith(itemPrefix)) continue
    const path = key.slice(itemPrefix.length)
    const split = path.indexOf('/')
    const field = path.slice(0, split)
    const id = path.slice(split + 1)
    if (split < 1 || !Object.hasOwn(s, field) || field === 'version') continue
    if (!changed.has(field)) changed.set(field, items(field, s[field]))
    const records = changed.get(field)
    const value = JSON.parse(storage.getItem(key))
    if (value === null) records.delete(id)
    else records.set(id, value)
  }
  if (!changed.size) return s
  for (const [field, records] of changed) s[field] = unpack(field, s[field], records)
  return parseBackup(JSON.stringify(s))
}

function saveChanges(storage, previous, next) {
  const time = Date.now() * 1000
  for (const [field, value] of Object.entries(next)) {
    if (value === previous[field] || field === 'version') continue
    const before = items(field, previous[field])
    const after = items(field, value)
    const key = itemPrefix + field + '/'
    for (const [id, entry] of after) {
      if (Array.isArray(value) ? before.has(id) : entry === before.get(id)) continue
      storage.setItem(key + id, JSON.stringify(Array.isArray(value) ? time + entry : entry))
    }
    // Mark a removal explicitly so it cannot reappear from a legacy save.
    for (const id of before.keys()) if (!after.has(id)) storage.setItem(key + id, 'null')
  }
}

export function createProgressStore(host = window) {
  const listeners = new Set()
  let state, frame
  function show(s, error = false) {
    state = { s, error }
    for (const notify of listeners) notify()
  }
  function reload() {
    if (state?.error) return
    try {
      show(readProgress(host.localStorage))
    } catch {
      show(state?.s ?? blank(), true)
    }
  }
  reload()
  function update(edit) {
    const next = edit(state.s)
    if (next === state.s) return
    if (state.error) return show(next, true)
    try {
      saveChanges(host.localStorage, state.s, next)
      show(next)
    } catch {
      // Preserve all unsaved writing in the UI for export.
      show(next, true)
    }
  }
  function sync(event) {
    if (event.key && event.key !== storageKey && !event.key.startsWith(itemPrefix)) return
    // An imported backup may change hundreds of items in one turn.
    frame ??= host.requestAnimationFrame(() => {
      frame = undefined
      reload()
    })
  }
  function subscribe(notify) {
    listeners.add(notify)
    host.addEventListener('storage', sync)
    host.addEventListener('pageshow', reload)
    return () => {
      listeners.delete(notify)
      host.removeEventListener('storage', sync)
      host.removeEventListener('pageshow', reload)
      if (frame !== undefined) host.cancelAnimationFrame(frame)
      frame = undefined
    }
  }
  return { subscribe, update, snapshot: () => state }
}
