import { defineConfig } from 'vite'

// The exercise engine and WebAssembly module load only when the learner presses Run.
export default defineConfig({ worker: { format: 'es' } })
