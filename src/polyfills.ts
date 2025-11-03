import { Buffer } from 'buffer'

// Make Buffer available globally
if (typeof window !== 'undefined') {
  (window as Window & { Buffer: typeof Buffer }).Buffer = Buffer
  ;(globalThis as typeof globalThis & { Buffer: typeof Buffer }).Buffer = Buffer
  ;(global as typeof globalThis & { Buffer: typeof Buffer }).Buffer = Buffer
}

export {}

