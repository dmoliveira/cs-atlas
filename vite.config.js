import { defineConfig } from 'vite'
import { readingSearchPlugin } from './scripts/reading-index.js'

// The exercise engine and WebAssembly module load only when the learner presses Run.
export default defineConfig({ plugins: [readingSearchPlugin()], worker: { format: 'es' } })
