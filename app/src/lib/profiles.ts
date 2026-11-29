import { invoke } from '@tauri-apps/api/core'
import type { Game } from '../types'
import { isTauri } from './tauri'

/**
 * The part of a game that a profile owns. Everything else (title, cover,
 * platform…) comes from the library or from the bundled demo data.
 */
export interface ProfileFields {
  runner: string
  res: string
  dlss: boolean
  dlssMode: string
  fg: boolean
  rt: boolean
  fps: number
  favorite: boolean
}

export type ProfileMap = Record<string, ProfileFields>

export type PresetFields = Omit<ProfileFields, 'runner' | 'favorite'>

export interface Preset {
  id: string
  label: string
  hint: string
  fields: PresetFields
}

/** Settings presets, ordered from the safest to the most demanding. */
export const PRESETS: Preset[] = [
  {
    id: 'safe',
    label: 'Simple',
    hint: 'Sans effets, très stable',
    fields: { res: '1920×1080', dlss: false, dlssMode: '—', fg: false, rt: false, fps: 60 },
  },
  {
    id: 'balanced',
    label: 'Équilibré',
    hint: 'Bon compromis',
    fields: { res: '2560×1440', dlss: true, dlssMode: 'Qualité', fg: false, rt: false, fps: 60 },
  },
  {
    id: 'max',
    label: 'Plus beau',
    hint: 'Image maximale, pour un PC puissant',
    fields: { res: '2560×1440', dlss: true, dlssMode: 'Qualité', fg: true, rt: true, fps: 120 },
  },
  {
    id: 'low',
    label: 'Plus fluide',
    hint: 'Plus d’images, moins de détails',
    fields: { res: '1920×1080', dlss: true, dlssMode: 'Performance', fg: false, rt: false, fps: 30 },
  },
]

export function profileOf(game: Game): ProfileFields {
  return {
    runner: game.runner,
    res: game.res,
    dlss: game.dlss,
    dlssMode: game.dlssMode,
    fg: game.fg,
    rt: game.rt,
    fps: game.fps,
    favorite: game.favorite,
  }
}

/** Applies stored fields on top of a game, tolerating partial/legacy data. */
export function mergeProfile(game: Game, fields?: Partial<ProfileFields> | null): Game {
  if (!fields) return game
  return {
    ...game,
    runner: typeof fields.runner === 'string' && fields.runner ? fields.runner : game.runner,
    res: typeof fields.res === 'string' && fields.res ? fields.res : game.res,
    dlss: typeof fields.dlss === 'boolean' ? fields.dlss : game.dlss,
    dlssMode: typeof fields.dlssMode === 'string' && fields.dlssMode ? fields.dlssMode : game.dlssMode,
    fg: typeof fields.fg === 'boolean' ? fields.fg : game.fg,
    rt: typeof fields.rt === 'boolean' ? fields.rt : game.rt,
    fps: typeof fields.fps === 'number' && Number.isFinite(fields.fps) ? fields.fps : game.fps,
    favorite: typeof fields.favorite === 'boolean' ? fields.favorite : game.favorite,
  }
}

/** Preset fields on top of a game; the runner and favourite flag are untouched. */
export function withPreset(game: Game, preset: Preset): Game {
  return mergeProfile(game, preset.fields)
}

const WEB_KEY = 'nebula.profiles.v1'

function loadWeb(): ProfileMap {
  try {
    const raw = localStorage.getItem(WEB_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw) as Record<string, Partial<ProfileFields>>
    return parsed && typeof parsed === 'object' ? (parsed as ProfileMap) : {}
  } catch {
    return {}
  }
}

function saveWeb(gameId: string, fields: ProfileFields) {
  try {
    localStorage.setItem(WEB_KEY, JSON.stringify({ ...loadWeb(), [gameId]: fields }))
  } catch {
    // Quota or private mode: the profile simply stays in memory.
  }
}

/**
 * Loads every saved profile. Uses SQLite in the desktop app and localStorage
 * in the browser preview so both behave the same way.
 */
export async function loadProfiles(): Promise<ProfileMap> {
  if (!isTauri()) return loadWeb()
  try {
    const rows = await invoke<{ gameId: string; settingsJson: string }[]>('list_profiles')
    const map: ProfileMap = {}
    for (const row of rows) {
      try {
        const parsed = JSON.parse(row.settingsJson) as Partial<ProfileFields>
        if (parsed && typeof parsed === 'object') map[row.gameId] = parsed as ProfileFields
      } catch {
        // Skip damaged rows instead of failing the whole library.
      }
    }
    return map
  } catch (err) {
    console.warn('Profils SQLite illisibles, repli local :', err)
    return loadWeb()
  }
}

/** Persists one game's profile. Failures are non-fatal: the UI keeps the value. */
export async function saveProfile(gameId: string, fields: ProfileFields): Promise<void> {
  saveWeb(gameId, fields)
  if (!isTauri()) return
  try {
    await invoke('save_profile', { gameId, settingsJson: JSON.stringify(fields) })
  } catch (err) {
    console.warn('Enregistrement du profil impossible :', err)
  }
}
