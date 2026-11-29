export type Platform = string

export type View = 'library' | 'consoles' | 'sources' | 'store' | 'community' | 'downloads' | 'settings' | 'runners' | 'diagnostics'

export interface Game {
  id: string
  title: string
  platform: Platform
  genre: string
  year: number
  score: number
  c1: string
  c2: string
  mark: string
  tagline: string
  desc: string
  runner: string
  res: string
  dlss: boolean
  dlssMode: string
  fg: boolean
  rt: boolean
  fps: number
  playtime: string
  progress: number
  installed: boolean
  favorite: boolean
  /** Path of the game file, for entries coming from a scanned library folder. */
  filePath?: string
}

export interface Runner {
  id: string
  name: string
  platform: string
  version: string
  path: string
  status: 'ready' | 'missing' | 'update'
  kind: 'compatibility' | 'emulator' | 'store'
  homepage?: string
}

export interface Hardware {
  gpu: string
  vramGb: number
  ramGb: number
  cpu: string
  os: string
  driver: string
  pageFile: boolean
  hags: boolean
}
