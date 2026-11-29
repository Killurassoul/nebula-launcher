import { invoke } from '@tauri-apps/api/core'

export interface Health {
  app: string
  version: string
  platform: string
}

/**
 * True when the UI runs inside the Tauri desktop shell rather than a browser tab.
 * Safe to call anywhere: it never throws.
 */
export function isTauri(): boolean {
  return typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window
}

/**
 * Ask the Rust backend for its identity/version. Returns null in a plain
 * browser preview so the UI can degrade gracefully.
 */
export async function getHealth(): Promise<Health | null> {
  if (!isTauri()) return null
  try {
    return await invoke<Health>('nebula_health')
  } catch {
    return null
  }
}
