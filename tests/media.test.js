import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import demos from '../src/data/demos.json' with { type: 'json' }
import chapters from '../src/data/chapters.json' with { type: 'json' }
import { labs } from '../src/models.js'

function timestamp(time) {
  assert.match(time, /^\d{2}:\d{2}:\d{2}\.\d{3}$/)
  const [h, m, s] = time.split(':').map(Number)
  return h * 3600 + m * 60 + s
}

test('Every video, transcript and caption set follows the four interactive presets', () => {
  const ids = labs.map((a) => a.id).sort()
  assert.deepEqual(Object.keys(chapters).sort(), ids)
  assert.deepEqual(Object.keys(demos).sort(), ids)
  for (const id of ids) {
    const mp4 = readFileSync('public/video/' + id + '.mp4')
    assert.equal(mp4.toString('ascii', 4, 8), 'ftyp', id)
    assert.ok(mp4.indexOf('moov') < mp4.indexOf('mdat'), id)
    const times = chapters[id]
    assert.equal(times.length, 5, id)
    assert.equal(times[0], 0, id)
    const [format, ...cues] = readFileSync('public/video/' + id + '.vtt', 'utf8')
      .trim()
      .split(/\n\n+/)
    assert.equal(format, 'WEBVTT', id)
    const lines = demos[id].flatMap((step) => step.lines)
    assert.equal(cues.length, 8, id)
    assert.equal(cues.length, lines.length, id)
    let last = 0
    for (const [i, cue] of cues.entries()) {
      const [interval, ...caption] = cue.split('\n')
      const [start, end] = interval.split(' --> ').map(timestamp)
      const chapter = Math.floor(i / 2)
      assert.ok(last <= start && start < end && end <= times[chapter + 1], id)
      assert.ok(Math.abs(start - (i % 2 === 0 ? times[chapter] + 0.45 : last)) < 0.002, id)
      assert.equal(caption.join(' '), lines[i], id)
      last = end
    }
  }
})
