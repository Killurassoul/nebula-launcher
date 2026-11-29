import type { CSSProperties } from 'react'
import type { Game } from '../types'
import { RUNNERS } from '../data/games'
import { PRESETS, type Preset } from '../lib/profiles'
import { Icon } from './Icons'

interface Props {
  game: Game
  vramGb: number
  recommended: string
  onChange: (patch: Partial<Game>) => void
  onApply: () => void
  onPreset: (preset: Preset) => void
}

export function DetailPanel({ game, vramGb, recommended, onChange, onApply, onPreset }: Props) {
  const lowVram = vramGb > 0 && vramGb <= 8
  const runnerNames = Array.from(new Set([...RUNNERS.map(r => r.name), game.runner]))

  return (
    <div className="detail-scroll">
      <div className="detail-game">
        <div className="detail-cover" style={{ '--c1': game.c1, '--c2': game.c2 } as CSSProperties}>{game.mark}</div>
        <div className="detail-title">
          <h3>{game.title}</h3>
          <div className="plat">{game.platform} · {game.genre} · {game.year}</div>
          <div className="badges">
            <span className="mini-badge">{game.runner}</span>
            {lowVram && <span className="mini-badge warn">{vramGb} Go de mémoire</span>}
          </div>
        </div>
      </div>

      <div className="section">
        <div className="section-label">Pour lancer le jeu</div>
        <div className="field">
          <span className="fl">Émulateur</span>
          <select
            className="select"
            value={game.runner}
            onChange={e => onChange({ runner: e.target.value })}
          >
            {runnerNames.map(r => <option key={r} value={r}>{r}</option>)}
          </select>
        </div>
        <div className="field"><span className="fl">Taille de l’image</span><span className="fv">{game.res}</span></div>
        <div className="field">
          <span className="fl">Netteté</span>
          <span className="fv">{game.dlss ? `Améliorée (${game.dlssMode})` : 'Normale'}</span>
        </div>
      </div>

      <div className="section">
        <div className="section-label">Réglages rapides</div>
        <div className="presets">
          {PRESETS.map(p => (
            <button
              key={p.id}
              type="button"
              className={`preset ${p.id === recommended ? 'reco' : ''}`}
              onClick={() => onPreset(p)}
              title={p.hint}
            >
              <b>{p.label}{p.id === recommended && <em>recommandé</em>}</b>
              <span>{p.hint}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="section">
        <div className="section-label">Graphismes</div>
        <div className="toggle-row">
          <div><div className="tl">Image plus nette</div><div className="th">NVIDIA DLSS</div></div>
          <button
            type="button"
            className={`switch ${game.dlss ? 'on' : ''}`}
            onClick={() => onChange({ dlss: !game.dlss })}
            aria-pressed={game.dlss}
            aria-label="DLSS"
          />
        </div>
        <div className="toggle-row">
          <div><div className="tl">Doubler les images</div><div className="th">RTX 40 et plus</div></div>
          <button
            type="button"
            className={`switch ${game.fg ? 'on' : ''}`}
            onClick={() => onChange({ fg: !game.fg })}
            aria-pressed={game.fg}
            aria-label="Frame Generation"
          />
        </div>
        <div className="toggle-row">
          <div><div className="tl">Lumière réaliste</div><div className="th">Demande beaucoup de mémoire</div></div>
          <button
            type="button"
            className={`switch ${game.rt ? 'on' : ''}`}
            onClick={() => onChange({ rt: !game.rt })}
            aria-pressed={game.rt}
            aria-label="Ray Tracing"
          />
        </div>
        <div className="slider-wrap">
          <div className="slider-head"><span>Images par seconde</span><b>{game.fps}</b></div>
          <input
            type="range"
            min={30}
            max={144}
            step={1}
            value={game.fps}
            onChange={e => onChange({ fps: Number(e.target.value) })}
            style={{ '--p': `${((game.fps - 30) / 114) * 100}%` } as CSSProperties}
            aria-label="Cap FPS"
          />
        </div>
      </div>

      {lowVram && (
        <div className="warn-box">
          <Icon name="warning" size={15} />
          <div><b>{vramGb} Go de mémoire graphique.</b> Évite « Doubler les images » : ça peut planter. Choisis « Plus fluide ».</div>
        </div>
      )}

      <button className="btn btn-primary btn-block" onClick={onApply} style={{ marginTop: 14 }}>
        <Icon name="chip" size={16} /> Enregistrer mes réglages
      </button>
    </div>
  )
}
