import assert from 'node:assert/strict'
import test from 'node:test'
import { courses } from '../src/catalog.js'
import { paths, pathContext, pathCount, resumeStep } from '../src/paths.js'
import { blank, record, parseBackup, merge } from '../src/study.js'
import { investigations } from '../src/data/investigations.js'
import { worksheet, lessonUrl, experimentUrl } from '../src/worksheet.js'
import { labs, bfs, insert, schedule, mse, project } from '../src/models.js'
import { labSettings } from '../src/labSettings.js'
import {
  endian,
  fan,
  pipeline,
  speed,
  expression,
  interval,
  layout,
  transform,
  join,
  shuttle,
  route,
  dice,
  pathfinding,
  race,
  pack,
} from '../src/experiments.js'

test('Six paths visit every course exactly once and all 24 lab presets and 48 return links resolve', () => {
  assert.equal(paths.length, 6)
  assert.deepEqual(
    paths.flatMap((p) => p.steps.map((t) => t.course.number)).sort((a, b) => a - b),
    courses.map((c) => c.number),
  )
  for (const p of paths) {
    const { stages, goal } = investigations[p.id]
    assert.equal(stages.length, 4)
    assert.ok(goal.length > 80)
    const sheet = worksheet(p, 'https://example.org/cs-atlas/')
    assert.ok(sheet.includes(goal))
    for (const [i, step] of p.steps.entries()) {
      const task = stages[i]
      assert.equal(step.course.year, i + 1)
      assert.ok(new Set(step.lessons).size === 2)
      for (const lesson of step.lessons) {
        assert.equal(lesson.course, step.course)
        const url = lessonUrl(p, lesson)
        assert.deepEqual(pathContext(url.split('?')[1], 'lesson', lesson.slug), { path: p, step })
        assert.ok(sheet.includes(url))
      }
      const lab = labs.find((l) => l.id === step.lab)
      const url = experimentUrl(p, step)
      assert.equal(task.setup.length, lab.controls.length)
      task.setup.forEach((v, i) =>
        assert.ok(Number.isInteger(v) && v >= lab.controls[i][1] && v <= lab.controls[i][2]),
      )
      assert.deepEqual(labSettings(lab, url.split('?')[1]), task.setup)
      assert.deepEqual(pathContext(url.split('?')[1], 'lab', lab.id), { path: p, step })
      for (const text of [url, task.experiment, task.context, task.question, task.extend])
        assert.ok(sheet.includes(text))
      assert.ok(!sheet.includes(task.why))
      assert.ok(task.why.length > 50)
    }
  }
  assert.equal(pathContext('path=bikes', 'lesson', 'values'), null)
  assert.equal(pathContext('path=invalid', 'lab', 'cube'), null)
})

test('The 24 investigation answers agree with the simulations and independent calculations', () => {
  const compare = (id, reference) => {
    const answers = investigations[id].stages.map((t) => t.answer)
    assert.deepEqual(answers, reference, id)
  }
  compare('weather', [(8 + 4 * 3) / 10, endian(14, 1, 0).value / 10, 10 - 8, fan(12, 24, 3).changes])
  const program = expression(2, 4, 0)
  assert.equal(program.final, 14)
  let stack = 0
  const peak = Math.max(...[1, 1, 1, -1, -1].map((delta) => (stack += delta)))
  compare('computer', [
    2 ** 4 - 1 - program.final,
    pipeline(9, 1).total,
    peak,
    Math.round(100 * speed(4, 80, 0).time),
  ])
  assert.equal(layout(511, 160, 16).columns, 2)
  const face = project(0, 0, 6, 0).find((f) => f.i === 0)
  compare('viewer', [
    layout(512, 160, 16).columns * 160 + 32,
    interval(6, 5).overlap,
    transform(90, 2, 0).points[1][1],
    face.vertices[1][0] - 400,
  ])
  compare('bikes', [
    [1, 2, 3, 4, 5, 6].slice(2)[0],
    join(3, 1).rows.length,
    mse(1, 1),
    shuttle(12, 6, 3).peak,
  ])
  const outcomes = dice(7, 6)
  compare('delivery', [
    bfs(false).dist[6],
    12 - route(6, 12).dist[5],
    7 + (12 * outcomes.matches) / outcomes.outcomes,
    pathfinding(54, 1, 2).path.length - 1,
  ])
  compare('print', [
    insert(3, 0).shifts,
    schedule(2, 7).lastIndexOf(1) + 1,
    2 - race(4, 1).shared,
    pack(7, 4).value,
  ])
})

test('Progress in shared lessons counts once per path and imported investigation results resume in order', () => {
  const old = blank()
  delete old.pathChecks
  let state = parseBackup(JSON.stringify(old))
  const p = paths[0]
  for (const l of p.steps[0].lessons) state = record(state, l.slug)
  assert.equal(pathCount(state, p), 2)
  assert.equal(resumeStep(state, p).number, 1)
  const incoming = parseBackup(
    JSON.stringify({
      ...blank(),
      saved: ['path/weather'],
      pathChecks: ['weather/1', 'weather/1', 'weather/3'],
    }),
  )
  state = merge(merge(state, incoming), incoming)
  assert.deepEqual(state.saved, ['path/weather'])
  assert.equal(pathCount(state, p), 4)
  assert.equal(resumeStep(state, p).number, 2)
  assert.equal(pathCount(state, paths[1]), 0)
  for (const pathChecks of [['weather/0'], ['viewer/5'], ['garbage/3'], false, {}])
    assert.throws(() => parseBackup(JSON.stringify({ ...state, pathChecks })))
})
