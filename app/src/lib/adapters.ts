import { invoke } from '@tauri-apps/api/core'
import { isTauri } from './tauri'

export interface AdapterStatus {
  id: string
  name: string
  platform: string
  kind: string
  homepage: string | null
  installed: boolean
  install_dir: string | null
  executable: string | null
  log_file: string | null
  profiles: string[]
  custom_path: string | null
}

export interface LaunchResult {
  pid: number
  executable: string
  args: string[]
}

export interface SessionStatus {
  running: boolean
  adapterId: string
  adapterName: string
  gamePath: string | null
  seconds: number
  exitCode: number | null
}

export async function listAdapters(): Promise<AdapterStatus[]> {
  if (!isTauri()) return []
  try {
    return await invoke<AdapterStatus[]>('list_adapters')
  } catch {
    return []
  }
}

export async function launchGame(
  adapterId: string,
  gamePath?: string,
  profile?: string,
): Promise<LaunchResult> {
  return invoke<LaunchResult>('launch_game', {
    adapterId,
    gamePath: gamePath ?? null,
    profile: profile ?? null,
  })
}

export async function readAdapterLog(adapterId: string, lines = 120): Promise<string[]> {
  return invoke<string[]>('read_adapter_log', { adapterId, lines })
}

/** Current game session, or null outside the desktop app. */
export async function gameStatus(): Promise<SessionStatus | null> {
  if (!isTauri()) return null
  try {
    return await invoke<SessionStatus>('game_status')
  } catch {
    return null
  }
}

/** Stops the running game and returns its final status. */
export async function stopGame(): Promise<SessionStatus | null> {
  if (!isTauri()) return null
  try {
    return await invoke<SessionStatus>('stop_game')
  } catch {
    return null
  }
}

/** Activates a runner installed outside its known paths. */
export async function addRunnerPath(adapterId: string, path: string): Promise<AdapterStatus> {
  return invoke<AdapterStatus>('add_runner_path', { adapterId, path })
}

/** Forgets a user-registered runner folder. */
export async function removeRunnerPath(adapterId: string): Promise<AdapterStatus> {
  return invoke<AdapterStatus>('remove_runner_path', { adapterId })
}

export interface DownloadResult {
  asset: string
  file: string
  folder: string
  bytes: number
  extracted: boolean
  tag: string | null
}

/**
 * Downloads the matching Windows file of a GitHub repo's latest release and
 * extracts it into the app data folder. Desktop only.
 */
export async function downloadRelease(repo: string, pattern: string): Promise<DownloadResult> {
  return invoke<DownloadResult>('download_release', { repo, pattern })
}
