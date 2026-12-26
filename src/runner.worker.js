import release from '@jitl/quickjs-wasmfile-release-sync'
import wasmUrl from '@jitl/quickjs-wasmfile-release-sync/wasm?url'
import { newQuickJSWASMModuleFromVariant, newVariant } from 'quickjs-emscripten-core'
import { runExamples } from './evaluator.js'

self.onmessage = async ({ data }) => {
  try {
    const variant = newVariant(release, { wasmLocation: wasmUrl })
    const vm = await newQuickJSWASMModuleFromVariant(variant)
    self.postMessage({ rows: runExamples(vm, data) })
  } catch {
    self.postMessage({
      error:
        'The local JavaScript engine could not start. Check your connection and WebAssembly support, then retry.',
    })
  }
}
