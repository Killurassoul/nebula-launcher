import type { CSSProperties } from 'react'
import type { Game } from '../types'
import type { SessionStatus } from '../lib/adapters'
import { formatClock } from '../lib/time'
import { Icon } from './Icons'

interface Props {
  game: Game
  session: SessionStatus
  stopping: boolean
  demo: boolean
  onReturn: () => void
  onStop: () => void
  onClose: () => void
}

export function NowPlaying({ game, session, stopping, demo, onReturn, onStop, onClose }: Props) {
  const running = session.running
  const failed = !running && session.exitCode !== null && session.exitCode !== 0

  return (
    <section
      className={`now-playing ${running ? 'live' : 'done'}`}
      style={{ '--c1': game.c1, '--c2': game.c2 } as CSSProperties}
      role="dialog"
      aria-modal="true"
      aria-label={running ? `${game.title} en cours` : `${game.title} terminé`}
    >
      <div className="np-glow" aria-hidden="true" />
      <div className="np-body">
        <div className={`np-art ${running ? 'pulse' : ''}`} aria-hidden="true">
          <span>{game.mark}</span>
        </div>

        <div className="np-info">
          <span className={`np-kicker ${failed ? 'bad' : ''}`}>
            <span className="np-dot" aria-hidden="true" />
            {running ? 'En cours' : failed ? 'Arrêté avec une erreur' : 'Partie terminée'}
          </span>

          <h1>{game.title}</h1>

          <div className="np-meta">
            {session.adapterName} · {formatClock(session.seconds)}
            {!running && session.exitCode !== null && ` · code ${session.exitCode}`}
          </div>

          {demo && (
            <p className="np-demo">Aperçu : aucun jeu n’est lancé hors de l’application desktop.</p>
          )}

          {running ? (
            <>
              <p className="np-hint">
                Ton jeu tourne dans sa propre fenêtre. Nebula garde la partie en mémoire et
                affiche la durée réelle.
              </p>
              <div className="np-actions">
                <button className="btn btn-primary btn-big" onClick={onReturn}>
                  Revenir au launcher
                </button>
                <button className="btn btn-ghost" onClick={onStop} disabled={stopping}>
                  {stopping ? 'Arrêt…' : 'Arrêter le jeu'}
                </button>
              </div>
            </>
          ) : (
            <>
              <p className="np-hint">
                {failed
                  ? 'Le jeu s’est fermé en erreur. Ouvre « Mes émulateurs » pour voir ses messages, ou choisis un autre build.'
                  : 'Session enregistrée. Le jeu est fermé.'}
              </p>
              <div className="np-actions">
                <button className="btn btn-primary btn-big" onClick={onClose}>
                  <Icon name="play" size={16} /> Revenir au launcher
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  )
}
