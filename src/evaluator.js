export function matches(actual, expected) {
  if (typeof expected === 'number')
    return (
      Number.isFinite(actual) && Math.abs(actual - expected) <= 1e-8 * Math.max(1, Math.abs(expected))
    )
  if (!Array.isArray(expected)) return actual === expected
  return (
    Array.isArray(actual) &&
    actual.length === expected.length &&
    expected.every((v, i) => matches(actual[i], v))
  )
}

// Execute inside QuickJS only. No DOM, storage, network or host callbacks are provided.
// Each call to evalCode creates its own runtime and discards it after the test.
export function evaluate(vm, code, name, args, timeout = 300) {
  if (!/^[a-zA-Z_$][\w$]*$/.test(name) || typeof code !== 'string' || code.length > 16000)
    return { error: 'Check the function name and keep your code under 16,000 characters.' }
  const source = [
    '(() => {',
    'const output = [];',
    'const console = {log(...xs) {',
    '  if (output.length < 15) output.push(xs.map(x=>typeof x === "string"?x:JSON.stringify(x) ?? String(x)).join(" ").slice(0,500));',
    '}};',
    'const value = (()=>{',
    code,
    'return ' + name + '(...' + JSON.stringify(args) + ')',
    '})();',
    'if (value && typeof value.then === "function") throw Error("Return a value directly. Async functions are not supported.");',
    'const json = JSON.stringify({value,logs:output}, (_, v) => {',
    ' if (typeof v === "number" && !Number.isFinite(v)) throw Error("The result contains "+v+". Check the input and arithmetic.");',
    ' return v;',
    '});',
    'if (json.length > 32000) throw Error("The result is too large. Return a smaller value.");',
    'return json;',
    '})()',
  ].join('\n')
  try {
    // Runtime setup can be slow on a busy device. Start the case clock when QuickJS
    // first polls the interpreter. The host worker still has a separate wall-clock limit.
    let deadline
    const result = vm.evalCode(source, {
      memoryLimitBytes: 8 * 1024 * 1024,
      maxStackSizeBytes: 256 * 1024,
      shouldInterrupt: () => {
        const now = performance.now()
        deadline ??= now + timeout
        return now >= deadline
      },
    })
    if (typeof result !== 'string' || result.length > 32000)
      throw Error('Expected a short, synchronous return value.')
    const { value, logs } = JSON.parse(result)
    return {
      value,
      logs: Array.isArray(logs) ? logs.slice(0, 15).map((x) => String(x).slice(0, 500)) : [],
    }
  } catch (e) {
    const message = String(e?.message ?? e ?? 'Error').slice(0, 400)
    if (/interrupted/i.test(message))
      return { error: 'Time limit reached. Check that every loop and recursive call makes progress.' }
    if (/out of memory|allocation failed/i.test(message))
      return { error: 'Memory limit reached. Check array sizes and loop bounds.' }
    if (/stack overflow/i.test(message))
      return { error: 'Stack limit reached. Check the base case of your recursion.' }
    return { error: (e?.name ? String(e.name).slice(0, 48) + ': ' : '') + message }
  }
}
// All the code, including the sample call, stays inside the same QuickJS limits.
export function lessonRun(source) {
  return { code: 'function runLesson() {\n' + source + '\n}', name: 'runLesson', custom: [] }
}
export function runExamples(vm, { code, name, cases, custom }) {
  if (custom) return [evaluate(vm, code, name, custom)]
  const rows = []
  for (const [args, expected] of cases) {
    const answer = evaluate(vm, code, name, args)
    rows.push({ ...answer, ok: !answer.error && matches(answer.value, expected) })
    if (answer.error) break
  }
  return rows
}
