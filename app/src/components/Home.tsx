import { useEffect, useMemo, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import type { Game, Platform } from '../types'
import { shortGpu } from '../lib/hardware'
import { Hero } from './Hero'
import { Icon } from './Icons'

interface Props {
  filtered: Game[]
  platforms: string[]
  selectedId: string
  filter: Platform | 'all'
  query: string
  hasScanned: boolean
  gpu: string
  vramGb: number
  onSelect: (id: string) => void
  onFilter: (platform: Platform | 'all') => void
  onQuery: (query: string) => void
  onPlay: () => void
  onFavorite: () => void
  onDetails: () => void
  onManageLibrary: () => void
}

function useClock(): string {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 20_000)
    return () => window.clearInterval(id)
  }, [])
  return now.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
}

export function Home({
  filtered,
  platforms,
  selectedId,
  filter,
  query,
  hasScanned,
  gpu,
  vramGb,
  onSelect,
  onFilter,
  onQuery,
  onPlay,
  onFavorite,
  onDetails,
  onManageLibrary,
}: Props) {
  const clock = useClock()
  const railRef = useRef<HTMLDivElement | null>(null)
  const visible = useMemo(() => filtered, [filtered])
  // Hero always shows a game that is actually on the shelf: if the filter or
  // the search hides the current pick, fall back to the first visible game.
  const selected = visible.find(g => g.id === selectedId) ?? visible[0] ?? null
  // Console navigation: arrows pick a game, Enter plays, R opens settings.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return
      if (event.key === 'Enter') {
        event.preventDefault()
        onPlay()
        return
      }
      if (event.key === 'r' || event.key === 'R') {
        onDetails()
        return
      }
      if (event.key === 'f' || event.key === 'F') {
        onFavorite()
        return
      }
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
      if (visible.length === 0) return
      event.preventDefault()
      const current = visible.findIndex(g => g.id === selected?.id)
      const step = event.key === 'ArrowRight' ? 1 : -1
      const next = (current + step + visible.length) % visible.length
      onSelect(visible[next].id)
    }

    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [visible, selected?.id, onSelect, onPlay, onDetails, onFavorite])

  useEffect(() => {
    railRef.current
      ?.querySelector<HTMLElement>('.tile.active')
      ?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' })
  }, [selectedId])

  return (
    <div className="home">
      <header className="home-top">
        <div className="home-brand">
          <span className="home-logo" aria-hidden="true">◈</span>
          <span>Nebula</span>
        </div>

        <div className="home-filters" role="tablist" aria-label="Filtrer par console">
          <button
            className={`hchip ${filter === 'all' ? 'active' : ''}`}
            onClick={() => onFilter('all')}
            role="tab"
            aria-selected={filter === 'all'}
          >
            Tout
          </button>
          {platforms.map(platform => (
            <button
              key={platform}
              className={`hchip ${filter === platform ? 'active' : ''}`}
              onClick={() => onFilter(platform)}
              role="tab"
              aria-selected={filter === platform}
            >
              {platform}
            </button>
          ))}
        </div>

        <div className="home-right">
          <label className="home-search">
            <Icon name="search" size={15} />
            <input
              type="search"
              value={query}
              onChange={event => onQuery(event.target.value)}
              placeholder="Chercher un jeu"
              aria-label="Chercher un jeu"
            />
          </label>
          <span className="home-hw" title={gpu}>
            <Icon name="chip" size={13} />
            {shortGpu(gpu)}{vramGb > 0 ? ` · ${vramGb} Go` : ''}
          </span>
          <span className="home-clock">{clock}</span>
        </div>
      </header>

      <div className="home-scroll">
        {selected && (
          <Hero
            game={selected}
            onPlay={onPlay}
            onFavorite={onFavorite}
            onDetails={onDetails}
          />
        )}

        <section className="shelf" aria-label="Tes jeux">
          <div className="shelf-head">
            <h2>
              {filter === 'all' ? 'Tes jeux' : filter}{' '}
              <span className="shelf-count">{visible.length}</span>
            </h2>
            <button className="link" onClick={onManageLibrary}>
              {hasScanned ? 'Gérer les dossiers' : 'Ajouter un dossier de jeux'}
            </button>
          </div>

          <div className="shelf-rail" ref={railRef}>
            {visible.map(game => (
              <button
                key={game.id}
                className={`tile ${game.id === selected?.id ? 'active' : ''}`}
                onClick={() => onSelect(game.id)}
                onDoubleClick={onPlay}
                title={game.title}
                style={{ '--c1': game.c1, '--c2': game.c2 } as CSSProperties}
              >
                <span className="tile-cover">
                  <span className="tile-mark">{game.mark}</span>
                  {game.favorite && <span className="tile-fav" aria-label="Favori">♥</span>}
                </span>
                <span className="tile-title">{game.title}</span>
                <span className="tile-sub">{game.platform} · {game.runner}</span>
              </button>
            ))}
          </div>

          {visible.length === 0 && (
            <p className="lib-note">
              Aucun jeu ne correspond à « {query || filter} ».
              <button className="link" onClick={() => { onQuery(''); onFilter('all') }}> Tout afficher</button>.
            </p>
          )}

          {!hasScanned && visible.length > 0 && (
            <p className="lib-note">
              Aucun dossier ajouté : ces jeux sont des exemples.
              <button className="link" onClick={onManageLibrary}> Ajouter mes jeux</button>.
            </p>
          )}
        </section>
      </div>

      <footer className="home-hints" aria-hidden="true">
        <span><kbd>←</kbd><kbd>→</kbd> choisir</span>
        <span><kbd>Entrée</kbd> jouer</span>
        <span><kbd>R</kbd> réglages</span>
        <span><kbd>F</kbd> favori</span>
      </footer>
    </div>
  )
}
