import { useEffect, useMemo, useRef, useState } from 'react'
import type { Game, Hardware, Platform, View } from './types'
import { isTauri } from './lib/tauri'
import {
  addRunnerPath,
  gameStatus,
  launchGame,
  listAdapters,
  stopGame,
  type AdapterStatus,
  type SessionStatus,
} from './lib/adapters'
import { libraryGameToGame, listLibraryGames, pickFolder, scanLibrary } from './lib/library'
import { PRESETS, loadProfiles, mergeProfile, profileOf, saveProfile, withPreset, type Preset } from './lib/profiles'
import { detectHardware, recommendedPreset } from './lib/hardware'
import { GAMES, HARDWARE } from './data/games'
import { GENERATED_RUNNERS } from './data/runners.generated'
import { Rail } from './components/Rail'
import { Home } from './components/Home'
import { DetailPanel } from './components/DetailPanel'
import { RunnersView, ConsolesView, DiagnosticsView, SettingsView, PlaceholderView } from './components/Views'
import { SourcesView } from './components/SourcesView'
import { GameMode } from './components/GameMode'
import { NowPlaying } from './components/NowPlaying'
import { formatClock } from './lib/time'
import { Icon } from './components/Icons'

/** Maps a game's runner label to a bundled adapter id. */
const ADAPTER_BY_RUNNER: Record<string, string> = Object.fromEntries(
  GENERATED_RUNNERS.map(r => [r.name, r.id]),
)

interface Toast {
  text: string
  undo?: () => void
}

export default function App() {
  const [games, setGames] = useState<Game[]>(GAMES)
  const [selectedId, setSelectedId] = useState(GAMES[0].id)
  const [filter, setFilter] = useState<Platform | 'all'>('all')
  const [query, setQuery] = useState('')
  const [view, setView] = useState<View>('library')
  const [toast, setToast] = useState<Toast | null>(null)
  const [hardware, setHardware] = useState<Hardware>(HARDWARE)
  const [adapters, setAdapters] = useState<AdapterStatus[]>([])
  const [gameMode, setGameMode] = useState(false)
  const [detailsOpen, setDetailsOpen] = useState(false)
  const [session, setSession] = useState<SessionStatus | null>(null)
  const [sessionGameId, setSessionGameId] = useState<string | null>(null)
  const [nowPlaying, setNowPlaying] = useState(false)
  const [stopping, setStopping] = useState(false)
  const timer = useRef<number | undefined>(undefined)
  const poll = useRef<number | undefined>(undefined)

  useEffect(() => {
    let alive = true
    detectHardware().then(hw => {
      if (alive && hw) setHardware(hw)
    })
    listAdapters().then(list => {
      if (alive) setAdapters(list)
    })
    return () => {
      alive = false
    }
  }, [])

  useEffect(() => () => window.clearInterval(poll.current), [])

  // The web preview has no process to watch: tick the timer locally so the
  // screen can still be reviewed. The UI labels it as a preview.
  useEffect(() => {
    if (!session?.running || isTauri()) return
    const id = window.setInterval(() => {
      setSession(current => (current ? { ...current, seconds: current.seconds + 1 } : current))
    }, 1000)
    return () => window.clearInterval(id)
  }, [session?.running])

  const notify = (message: string, undo?: () => void) => {
    setToast({ text: message, undo })
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setToast(null), undo ? 8000 : 3000)
  }

  const dismissToast = () => {
    window.clearTimeout(timer.current)
    setToast(null)
  }

  const persist = (game: Game) => {
    void saveProfile(game.id, profileOf(game))
  }

  /** Re-indexes scanned games and re-applies saved profiles over the whole list. */
  const refreshLibrary = async () => {
    const [scanned, saved] = await Promise.all([listLibraryGames(), loadProfiles()])
    setGames(prev => {
      const base = prev.filter(g => !g.id.startsWith('scan-'))
      const scannedGames = scanned.map(libraryGameToGame).map(g => mergeProfile(g, saved[g.id]))
      return [...scannedGames, ...base.map(g => mergeProfile(g, saved[g.id]))]
    })
  }

  useEffect(() => {
    refreshLibrary()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const platforms = useMemo(() => Array.from(new Set(games.map(g => g.platform))), [games])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return games.filter(g => {
      const okPlatform = filter === 'all' || g.platform === filter
      const okQuery = !q || g.title.toLowerCase().includes(q) || g.runner.toLowerCase().includes(q)
      return okPlatform && okQuery
    })
  }, [games, filter, query])

  const selected = games.find(g => g.id === selectedId) ?? games[0]
  const recommended = recommendedPreset(hardware)
  const adapterId = ADAPTER_BY_RUNNER[selected.runner]
  const adapter = adapters.find(a => a.id === adapterId)
  const sessionGame = games.find(g => g.id === sessionGameId) ?? selected

  /** Applies a change to the selected game, persisting it and offering an undo. */
  const commitSelected = (next: Game, message: string, undo?: Game) => {
    setGames(prev => prev.map(g => (g.id === next.id ? next : g)))
    persist(next)
    notify(message, undo
      ? () => {
          setGames(prev => prev.map(g => (g.id === undo.id ? undo : g)))
          persist(undo)
        }
      : undefined)
  }

  const updateSelected = (patch: Partial<Game>) => {
    setGames(prev => prev.map(g => (g.id === selected.id ? { ...g, ...patch } : g)))
  }

  const applyPreset = (preset: Preset) => {
    commitSelected(
      withPreset(selected, preset),
      `Profil « ${preset.label} » appliqué · ${preset.hint}`,
      { ...selected },
    )
  }

  const applyProfile = () => {
    persist(selected)
    notify(`Réglages de ${selected.title} enregistrés`)
  }

  const favorite = () => {
    const next = { ...selected, favorite: !selected.favorite }
    commitSelected(next, next.favorite ? `${next.title} ajouté aux favoris` : `${next.title} retiré des favoris`)
  }

  /** Aligns every game on the preset the detected GPU can actually run. */
  const optimizeLibrary = () => {
    const preset = PRESETS.find(p => p.id === recommended) ?? PRESETS[PRESETS.length - 1]
    const before = games
    const next = games.map(g => withPreset(g, preset))
    setGames(next)
    next.forEach(persist)
    notify(`${next.length} jeu(x) réglé(s) sur « ${preset.label} »`, () => {
      setGames(before)
      before.forEach(persist)
    })
  }

  const pollSession = async () => {
    const status = await gameStatus()
    if (!status || (!status.running && !status.adapterId)) return
    setSession(status)
    if (!status.running) {
      window.clearInterval(poll.current)
      setNowPlaying(true)
    }
  }

  const play = async () => {
    if (!isTauri()) {
      setSessionGameId(selected.id)
      setSession({
        running: true,
        adapterId: '',
        adapterName: `${selected.runner} (aperçu)`,
        gamePath: null,
        seconds: 0,
        exitCode: null,
      })
      setNowPlaying(true)
      notify('Aperçu : le jeu se lance vraiment dans l’application desktop')
      return
    }

    if (!adapter?.installed) {
      notify(`${adapter?.name ?? selected.runner} introuvable — choisis son dossier`)
      setGameMode(true)
      return
    }

    try {
      await launchGame(adapterId, selected.filePath)
      setSessionGameId(selected.id)
      setSession({
        running: true,
        adapterId,
        adapterName: adapter.name,
        gamePath: selected.filePath ?? null,
        seconds: 0,
        exitCode: null,
      })
      setNowPlaying(true)
      setGameMode(false)
      window.clearInterval(poll.current)
      poll.current = window.setInterval(() => { void pollSession() }, 1000)
    } catch (err) {
      notify(String(err))
    }
  }

  const stop = async () => {
    setStopping(true)
    try {
      const status = await stopGame()
      setSession(current => status ?? (current ? { ...current, running: false } : current))
    } finally {
      setStopping(false)
      window.clearInterval(poll.current)
    }
  }

  /** Activates an emulator installed somewhere Nebula did not look. */
  const pickEmulatorFolder = async () => {
    if (!adapterId) {
      notify('Aucun émulateur prévu pour ce jeu.')
      return
    }
    if (!isTauri()) {
      notify('Disponible dans l’application desktop')
      return
    }
    const folder = await pickFolder(`Dossier de ${selected.runner}`)
    if (!folder) return
    try {
      await addRunnerPath(adapterId, folder)
      setAdapters(await listAdapters())
      notify(`${selected.runner} est prêt`)
    } catch (err) {
      notify(String(err))
    }
  }

  /** Real rescan of the library folders. */
  const syncLibrary = async () => {
    if (!isTauri()) {
      await refreshLibrary()
      notify('Aperçu web : rien à scanner')
      return
    }
    try {
      const result = await scanLibrary()
      await refreshLibrary()
      notify(`${result.scanned} fichier(s) indexé(s) · ${result.total} jeu(x) au total`)
    } catch (err) {
      notify(String(err))
    }
  }

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => notify('Plein écran indisponible ici'))
    } else {
      document.exitFullscreen?.()
    }
  }

  return (
    <>
      <div className="aurora" aria-hidden="true">
        <span className="orb orb-1" />
        <span className="orb orb-2" />
        <span className="orb orb-3" />
      </div>

      <div className="app">
        <Rail view={view} onNavigate={setView} />

        {view === 'library' ? (
          <Home
            filtered={filtered}
            platforms={platforms}
            selectedId={selectedId}
            filter={filter}
            query={query}
            gpu={hardware.gpu}
            vramGb={hardware.vramGb}
            hasScanned={games.some(g => g.id.startsWith('scan-'))}
            onSelect={setSelectedId}
            onFilter={setFilter}
            onQuery={setQuery}
            onPlay={() => setGameMode(true)}
            onFavorite={favorite}
            onDetails={() => setDetailsOpen(true)}
            onManageLibrary={() => setView('settings')}
          />
        ) : view === 'consoles' ? (
          <ConsolesView
            games={games}
            onOpen={platform => {
              setFilter(platform)
              setView('library')
            }}
          />
        ) : view === 'sources' ? (
          <SourcesView onBack={() => setView('library')} />
        ) : view === 'runners' ? (
          <RunnersView onBack={() => setView('library')} notify={notify} />
        ) : view === 'diagnostics' ? (
          <DiagnosticsView
            hardware={hardware}
            recommended={recommended}
            onOptimize={optimizeLibrary}
            onBack={() => setView('library')}
          />
        ) : view === 'settings' ? (
          <SettingsView onBack={() => setView('library')} notify={notify} onLibraryChanged={refreshLibrary} />
        ) : (
          <PlaceholderView view={view} onBack={() => setView('library')} />
        )}
      </div>

      {detailsOpen && (
        <div className="drawer-backdrop" onClick={() => setDetailsOpen(false)}>
          <aside
            className="drawer"
            role="dialog"
            aria-label={`Réglages de ${selected.title}`}
            onClick={event => event.stopPropagation()}
          >
            <div className="drawer-head">
              <strong>{selected.title}</strong>
              <button className="icon-btn sm" onClick={() => setDetailsOpen(false)} aria-label="Fermer">
                <Icon name="close" size={16} />
              </button>
            </div>
            <DetailPanel
              game={selected}
              vramGb={hardware.vramGb}
              recommended={recommended}
              onChange={updateSelected}
              onApply={applyProfile}
              onPreset={applyPreset}
            />
          </aside>
        </div>
      )}

      {gameMode && (
        <GameMode
          game={selected}
          hardware={hardware}
          emulatorName={adapter?.name ?? selected.runner}
          emulatorReady={Boolean(adapter?.installed)}
          desktop={isTauri()}
          onPreset={applyPreset}
          onUseBuild={build => commitSelected(
            { ...selected, runner: build.name },
            `${build.name} choisi pour ${selected.title}`,
            { ...selected },
          )}
          onLaunch={play}
          onPickFolder={pickEmulatorFolder}
          onOpenEmulators={() => {
            setGameMode(false)
            setView('runners')
          }}
          onClose={() => setGameMode(false)}
        />
      )}

      {session && nowPlaying && (
        <NowPlaying
          game={sessionGame}
          session={session}
          stopping={stopping}
          demo={!isTauri()}
          onReturn={() => setNowPlaying(false)}
          onStop={stop}
          onClose={() => {
            setNowPlaying(false)
            setSession(null)
          }}
        />
      )}

      {session?.running && !nowPlaying && (
        <button className="session-chip" onClick={() => setNowPlaying(true)}>
          <span className="session-dot" aria-hidden="true" />
          En jeu · {sessionGame.title} · {formatClock(session.seconds)}
        </button>
      )}

      <div className="floaters">
        <button className="floater" title="Rescanner les dossiers de jeux" onClick={syncLibrary}>
          <Icon name="refresh" size={19} />
        </button>
        <button className="floater primary" title="Plein écran" onClick={toggleFullscreen}>
          <Icon name="expand" size={19} />
        </button>
      </div>

      <div className={`toast ${toast ? 'show' : ''}`} role="status" aria-live="polite">
        <span className="toast-text">{toast?.text}</span>
        {toast?.undo && (
          <button
            type="button"
            className="toast-action"
            onClick={() => {
              const undo = toast.undo
              dismissToast()
              undo?.()
            }}
          >
            Annuler
          </button>
        )}
      </div>
    </>
  )
}
