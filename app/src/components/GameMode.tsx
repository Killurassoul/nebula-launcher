import { useEffect } from 'react'
import type { CSSProperties } from 'react'
import type { Game, Hardware } from '../types'
import { PRESETS, type Preset } from '../lib/profiles'
import { shortGpu } from '../lib/hardware'
import { bestBuild } from '../lib/recommend'
import { BUILDS, type Build } from '../data/builds'
import { Icon } from './Icons'

interface Props {
  game: Game
  hardware: Hardware
  emulatorName: string
  emulatorReady: boolean
  desktop: boolean
  onPreset: (preset: Preset) => void
  onUseBuild: (build: Build) => void
  onLaunch: () => void
  onPickFolder: () => void
  onOpenEmulators: () => void
  onClose: () => void
}

const MODE_TEXT: Record<string, string> = {
  low: 'Le jeu bouge mieux. Un peu moins détaillé.',
  balanced: 'Un bon mélange entre beauté et fluidité.',
  max: 'Le plus joli. Il faut un PC puissant.',
}

/** Honest verdict for this machine, from the recommended build's own numbers. */
function verdictOf(build: Build, hardware: Hardware) {
  const lowVram = hardware.vramGb > 0 && hardware.vramGb <= 8 && build.minVramGb >= 8
  const vram = hardware.vramGb > 0 ? `${hardware.vramGb} Go de mémoire graphique` : 'Mémoire graphique inconnue'
  if (build.fps >= 30 && !lowVram) {
    return { level: 'good', label: 'Jouable sur ton PC', detail: `Les tests publics tournent autour de ${build.fps} images/s.` }
  }
  if (build.fps >= 15) {
    return {
      level: 'meh',
      label: 'Ça tourne, sans confort',
      detail: `${build.fps} images/s chez les testeurs${lowVram ? ` ; avec ${vram}, l’image 3D est restée noire dans les essais publiés` : ''}.`,
    }
  }
  return {
    level: 'bad',
    label: 'Pas encore jouable',
    detail: build.fps > 0
      ? `Environ ${build.fps} images/s : ça démarre, mais ce n’est pas encore une partie.`
      : 'Ce build s’arrête au menu.',
  }
}

function activeMode(game: Game): string {
  if (game.fg || game.rt) return 'max'
  if (game.dlss && game.fps <= 30) return 'low'
  if (game.dlss) return 'balanced'
  return 'safe'
}

export function GameMode({
  game,
  hardware,
  emulatorName,
  emulatorReady,
  desktop,
  onPreset,
  onUseBuild,
  onLaunch,
  onPickFolder,
  onOpenEmulators,
  onClose,
}: Props) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const current = activeMode(game)
  const modes = PRESETS.filter(p => p.id !== 'safe')
  const reco = bestBuild(hardware, BUILDS)

  return (
    <section
      className="game-mode"
      style={{ '--c1': game.c1, '--c2': game.c2 } as CSSProperties}
      role="dialog"
      aria-modal="true"
      aria-label={`Mode jeu : ${game.title}`}
    >
      <div className="gm-top">
        <button className="btn btn-ghost" onClick={onClose}>
          <Icon name="chevron" size={16} /> Retour
        </button>
        <span className="gm-pc">
          <Icon name="chip" size={14} />
          {shortGpu(hardware.gpu)}
          {hardware.vramGb > 0 && ` · ${hardware.vramGb} Go`}
        </span>
      </div>

      <div className="gm-body">
        <div className="gm-art" aria-hidden="true">{game.mark}</div>

        <div className="gm-info">
          <div className="gm-plat">{game.platform} · {game.genre}</div>
          <h1>{game.title}</h1>

          {desktop ? (
            <div className={`gm-status ${emulatorReady ? 'ok' : 'missing'}`}>
              {emulatorReady
                ? <><Icon name="check" size={15} /> {emulatorName} est prêt</>
                : <><Icon name="warning" size={15} /> Il manque l’émulateur pour ce jeu</>}
            </div>
          ) : (
            <div className="gm-status neutral">
              <Icon name="monitor" size={15} /> Aperçu web : le lancement se fait dans l’application
            </div>
          )}

          {reco && (() => {
            const verdict = verdictOf(reco.build, hardware)
            return (
              <div className={`gm-verdict ${verdict.level}`}>
                <b>{verdict.label}</b>
                <span>{verdict.detail}</span>
              </div>
            )
          })()}

          {reco && (
            <div className="gm-reco">
              <div className="gm-reco-head">
                <span className="gm-reco-k">Build conseillé pour ton PC</span>
                <span className="gm-reco-score">{reco.score}<i>/100</i></span>
              </div>
              <div className="gm-reco-name">{reco.build.name}</div>
              <div className="gm-reco-meta">
                {reco.build.compatibility}% compatible · {reco.build.fps > 0 ? `~${reco.build.fps} images/s` : 'pas encore jouable'}
                {' · '}{reco.build.supports}
              </div>
              <ul className="gm-reco-list">
                {reco.reasons.slice(0, 2).map(reason => <li key={reason}>{reason}</li>)}
              </ul>
              {reco.warnings[0] && <p className="gm-reco-warn">{reco.warnings[0]}</p>}
              <div className="gm-reco-actions">
                <button className="btn btn-ghost" onClick={() => onUseBuild(reco.build)}>
                  Utiliser ce build
                </button>
                <a className="m-link" href={`https://github.com/${reco.build.repo}`} target="_blank" rel="noreferrer">
                  Voir le projet
                </a>
              </div>
              {/xbox/i.test(game.platform) && (
                <p className="gm-tip">
                  Dans le jeu, F1 → CONSOLE → Series S, puis SERIES S PICTURE → 1280×720
                  (960×540 pour le plus rapide). C’est le réglage que le projet documente pour 8 Go.
                </p>
              )}
            </div>
          )}

          <p className="gm-lead">Comment veux-tu que le jeu tourne&nbsp;?</p>
          <div className="gm-modes">
            {modes.map(mode => (
              <button
                key={mode.id}
                type="button"
                className={`gm-mode ${current === mode.id ? 'active' : ''}`}
                onClick={() => onPreset(mode)}
              >
                <b>{mode.label}</b>
                <span>{MODE_TEXT[mode.id]}</span>
              </button>
            ))}
          </div>

          {!emulatorReady && desktop && (
            <div className="gm-missing">
              <p>Installe l’émulateur, puis choisis son dossier : Nebula s’en souviendra.</p>
              <div className="gm-missing-actions">
                <button className="btn btn-ghost" onClick={onPickFolder}>Choisir le dossier…</button>
                <button className="link" onClick={onOpenEmulators}>Voir mes émulateurs</button>
              </div>
            </div>
          )}

          <div className="gm-actions">
            <button className="btn btn-primary btn-big" onClick={onLaunch}>
              <Icon name="play" size={18} /> Lancer le jeu
            </button>
          </div>

          <p className="gm-hint">Échap pour revenir · ton choix est enregistré tout seul</p>
        </div>
      </div>
    </section>
  )
}
