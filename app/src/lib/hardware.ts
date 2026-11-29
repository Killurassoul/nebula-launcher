import { invoke } from '@tauri-apps/api/core'
import type { Hardware } from '../types'
import { isTauri } from './tauri'

/**
 * Reads the real machine specs. Returns null in the browser preview or when
 * the probe fails, so callers fall back to the demo profile.
 */
export async function detectHardware(): Promise<Hardware | null> {
  if (!isTauri()) return null
  try {
    return await invoke<Hardware>('detect_hardware')
  } catch (err) {
    console.warn('Détection matérielle impossible :', err)
    return null
  }
}

/** Which preset the detected GPU can actually sustain. */
export function recommendedPreset(hardware: Hardware): string {
  if (!hardware.vramGb || hardware.vramGb <= 8) return 'low'
  if (hardware.vramGb <= 12) return 'balanced'
  return 'max'
}

/** "NVIDIA GeForce RTX 2000 Ada Generation Laptop GPU" -> "RTX 2000 Ada Laptop". */
export function shortGpu(gpu: string): string {
  const cleaned = gpu
    .replace(/\(R\)|\(TM\)/gi, '')
    .replace(/NVIDIA\s+|AMD\s+|Intel\s+/gi, '')
    .replace(/GeForce\s+/i, '')
    .replace(/\b(Generation|Graphics|GPU)\b/gi, '')
    .replace(/\s+/g, ' ')
    .trim()
  if (!cleaned || cleaned === 'Inconnu') return 'GPU inconnu'
  const words = cleaned.split(' ')
  return words.length <= 4 ? cleaned : words.slice(0, 4).join(' ')
}
