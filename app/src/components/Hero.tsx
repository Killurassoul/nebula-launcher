import type { CSSProperties } from 'react'
import type { Game } from '../types'
import { Icon } from './Icons'

interface Props {
  game: Game
  onPlay: () => void
  onFavorite: () => void
  onDetails: () => void
}

export function Hero({ game, onPlay, onFavorite, onDetails }: Props) {
  return (
    <section
      className="hero2"
      style={{ '--c1': game.c1, '--c2': game.c2 } as CSSProperties}
      aria-live="polite"
    >
      <div className="hero2-art" aria-hidden="true">
        <span>{game.mark}</span>
      </div>

      <div className="hero2-inner">
        <div className="hero2-kicker">
          <span>{game.platform}</span>
          {game.year > 0 && <span>{game.year}</span>}
          {!game.installed && <span className="hero2-flag">fichier à ajouter</span>}
        </div>

        <h1>{game.title}</h1>
        <p className="hero2-sub">{game.tagline}</p>

        <div className="hero2-actions">
          <button className="btn btn-primary btn-big" onClick={onPlay}>
            <Icon name="play" size={17} /> Jouer
          </button>
          <button className="btn btn-ghost" onClick={onDetails}>Réglages</button>
          <button
            className={`btn btn-ghost btn-icon ${game.favorite ? 'active' : ''}`}
            onClick={onFavorite}
            title="Favori"
            aria-label="Favori"
          >
            <Icon name="heart" size={17} />
          </button>
        </div>

        <div className="hero2-meta">
          <span>{game.genre}</span>
          <span>{game.runner}</span>
          {game.dlss && <span>Image améliorée</span>}
          {game.fg && <span>Images doublées</span>}
          {game.rt && <span>Lumière réaliste</span>}
        </div>
      </div>
    </section>
  )
}
