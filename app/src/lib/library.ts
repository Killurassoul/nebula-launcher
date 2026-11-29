import { invoke } from '@tauri-apps/api/core'
import { open } from '@tauri-apps/plugin-dialog'
import type { Game } from '../types'
import { isTauri } from './tauri'

export interface LibraryRoot {
  id: number
  platform: string
  path: string
}

export interface LibraryGame {
  id: number
  title: string
  platform: string
  path: string
  sizeBytes: number
  addedAt: number
}

export interface ScanResult {
  scanned: number
  total: number
  roots: number
  removed: number
}

export async function listLibraryRoots(): Promise<LibraryRoot[]> {
  if (!isTauri()) return []
  try {
    return await invoke<LibraryRoot[]>('list_library_roots')
  } catch {
    return []
  }
}

export async function addLibraryRoot(platform: string, path: string): Promise<LibraryRoot> {
  return invoke<LibraryRoot>('add_library_root', { platform, path })
}

export async function removeLibraryRoot(id: number): Promise<void> {
  return invoke('remove_library_root', { id })
}

export async function listLibraryGames(): Promise<LibraryGame[]> {
  if (!isTauri()) return []
  try {
    return await invoke<LibraryGame[]>('list_library_games')
  } catch {
    return []
  }
}

export async function scanLibrary(): Promise<ScanResult> {
  return invoke<ScanResult>('scan_library')
}

/** Opens the native folder picker. Returns null outside Tauri or on cancel. */
export async function pickFolder(title = 'Choisir un dossier de jeux'): Promise<string | null> {
  if (!isTauri()) return null
  const result = await open({ directory: true, multiple: false, title })
  return typeof result === 'string' ? result : null
}

const PALETTE: [string, string][] = [
  ['#7c3aed', '#ec4899'],
  ['#0e7490', '#22d3ee'],
  ['#166534', '#a3e635'],
  ['#b45309', '#facc15'],
  ['#7f1d1d', '#f59e0b'],
  ['#1e3a8a', '#38bdf8'],
  ['#9d174d', '#fb7185'],
  ['#a21caf', '#fde047'],
]

const PLATFORM_LABEL: Record<string, string> = {
  'Xbox Series': 'Xbox',
  'Xbox 360': 'Xbox 360',
  Xbox: 'Xbox',
  'Nintendo Switch': 'Switch',
  'PlayStation 3': 'PS3',
  'PlayStation 2': 'PS2',
  PlayStation: 'PS1',
  'PlayStation Portable': 'PSP',
  'PlayStation Vita': 'Vita',
  'GameCube / Wii': 'GameCube',
  'Wii U': 'Wii U',
  'Nintendo 3DS': '3DS',
  'Nintendo DS': 'DS',
  'Nintendo 64': 'N64',
  'Super Nintendo': 'SNES',
  NES: 'NES',
  'Mega Drive / Genesis': 'Genesis',
  'Saturn / ST-V': 'Saturn',
  'Dreamcast / Naomi': 'Dreamcast',
  Arcade: 'Arcade',
  PC: 'PC',
}

/** Platform keys understood by the Rust scanner, with human labels. */
export const LIBRARY_PLATFORMS: { value: string; label: string }[] = [
  { value: 'Xbox Series', label: 'Xbox Series' },
  { value: 'Xbox 360', label: 'Xbox 360' },
  { value: 'Xbox', label: 'Xbox (originale)' },
  { value: 'Nintendo Switch', label: 'Nintendo Switch' },
  { value: 'PlayStation 3', label: 'PlayStation 3' },
  { value: 'PlayStation 2', label: 'PlayStation 2' },
  { value: 'PlayStation', label: 'PlayStation' },
  { value: 'PlayStation Portable', label: 'PlayStation Portable' },
  { value: 'PlayStation Vita', label: 'PlayStation Vita' },
  { value: 'GameCube / Wii', label: 'GameCube / Wii' },
  { value: 'Wii U', label: 'Wii U' },
  { value: 'Nintendo 3DS', label: 'Nintendo 3DS' },
  { value: 'Nintendo DS', label: 'Nintendo DS' },
  { value: 'Nintendo 64', label: 'Nintendo 64' },
  { value: 'Super Nintendo', label: 'Super Nintendo' },
  { value: 'NES', label: 'NES' },
  { value: 'Mega Drive / Genesis', label: 'Mega Drive / Genesis' },
  { value: 'Saturn / ST-V', label: 'Saturn / ST-V' },
  { value: 'Dreamcast / Naomi', label: 'Dreamcast / Naomi' },
  { value: 'Arcade', label: 'Arcade' },
  { value: 'PC', label: 'PC' },
]

const PLATFORM_RUNNER: Record<string, string> = {
  'Xbox Series': 'VIctory-NVIDIA',
  'Xbox 360': 'Xenia',
  Xbox: 'xemu',
  'Nintendo Switch': 'Ryujinx',
  'PlayStation 3': 'RPCS3',
  'PlayStation 2': 'PCSX2',
  PlayStation: 'DuckStation',
  'PlayStation Portable': 'PPSSPP',
  'PlayStation Vita': 'Vita3K',
  'GameCube / Wii': 'Dolphin',
  'Wii U': 'Cemu',
  'Nintendo 3DS': 'Azahar',
  'Nintendo DS': 'melonDS',
  'Nintendo 64': 'RMG',
  'Super Nintendo': 'Snes9x',
  NES: 'Mesen',
  'Mega Drive / Genesis': 'BlastEm',
  'Saturn / ST-V': 'Kronos',
  'Dreamcast / Naomi': 'Flycast',
  Arcade: 'MAME',
  PC: 'Steam',
}

export function canonicalPlatform(platform: string): string {
  return PLATFORM_LABEL[platform] ?? platform
}

function formatSize(bytes: number): string {
  if (!bytes) return 'taille inconnue'
  const gb = bytes / 1024 ** 3
  if (gb >= 1) return `${gb.toFixed(1)} Go`
  const mb = bytes / 1024 ** 2
  return `${Math.max(1, Math.round(mb))} Mo`
}

function markOf(title: string): string {
  const words = title.split(/\s+/).filter(Boolean)
  const mark = words.slice(0, 2).map(w => w[0]).join('').toUpperCase()
  return mark || title.slice(0, 2).toUpperCase()
}

/** Converts a scanned library row into the UI's Game shape. */
export function libraryGameToGame(lg: LibraryGame, index: number): Game {
  const [c1, c2] = PALETTE[index % PALETTE.length]
  return {
    id: `scan-${lg.id}`,
    title: lg.title,
    platform: canonicalPlatform(lg.platform),
    genre: 'Bibliothèque',
    year: 0,
    score: 0,
    c1,
    c2,
    mark: markOf(lg.title),
    tagline: `${lg.platform} · ${formatSize(lg.sizeBytes)}`,
    desc: lg.path,
    runner: PLATFORM_RUNNER[lg.platform] ?? 'Steam',
    res: '1920×1080',
    dlss: false,
    dlssMode: '—',
    fg: false,
    rt: false,
    fps: 60,
    playtime: '—',
    progress: 0,
    installed: true,
    favorite: false,
    filePath: lg.path,
  }
}
