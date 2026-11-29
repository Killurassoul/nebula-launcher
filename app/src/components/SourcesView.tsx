import { useMemo, useState } from 'react'
import {
  DEFAULT_NEED,
  DEFAULT_TAKE,
  SOURCES,
  STATUS_LABEL,
  type SourceEntry,
  type SourceStatus,
} from '../data/sources'
import { ROADMAP, ROAD_LABEL, type RoadStatus } from '../data/roadmap'
import { addRunnerPath, downloadRelease } from '../lib/adapters'
import { isTauri } from '../lib/tauri'
import { Icon } from './Icons'

const STATUS_CLASS: Record<SourceStatus, string> = {
  ok: 'ok',
  wip: 'wip',
  unpublished: 'off',
  dead: 'off',
}

type DlState =
  | { state: 'busy' }
  | { state: 'ok'; message: string }
  | { state: 'error'; message: string }

function SourceRow({
  entry,
  dl,
  onDownload,
}: {
  entry: SourceEntry
  dl?: DlState
  onDownload: (entry: SourceEntry) => void
}) {
  const releases = entry.status === 'ok' && entry.href.includes('github.com')

  return (
    <div className="src-row">
      <div className="src-row-main">
        <div className="src-row-head">
          <span className="src-name">{entry.name}</span>
          <span className={`src-status ${STATUS_CLASS[entry.status]}`}>{STATUS_LABEL[entry.status]}</span>
        </div>
        <p className="src-does">{entry.does}</p>
        {entry.note && <p className="src-note">{entry.note}</p>}

        <div className="src-facts">
          <p><b>À prendre</b> {entry.take ?? DEFAULT_TAKE}</p>
          <p><b>À fournir à côté</b> {entry.need ?? DEFAULT_NEED}</p>
        </div>

        {entry.build && (
          <div className="src-build">
            <b>Dernier build publié</b> {entry.build}
          </div>
        )}

        {entry.lowSpec && (
          <div className="src-low">
            <b>Petit PC</b>
            <span>{entry.lowSpec}</span>
          </div>
        )}

        {entry.download && (
          <div className="src-dl">
            <button
              className="btn btn-primary src-dl-btn"
              onClick={() => onDownload(entry)}
              disabled={dl?.state === 'busy'}
            >
              <Icon name="download" size={15} />
              {dl?.state === 'busy'
                ? 'Téléchargement…'
                : isTauri()
                  ? 'Télécharger et installer'
                  : 'Télécharger'}
            </button>
            {!isTauri() && (
              <span className="src-dl-hint">
                Dans l’app desktop, Nebula télécharge et installe tout seul.
              </span>
            )}
            {dl?.state === 'ok' && <p className="src-dl-msg ok">{dl.message}</p>}
            {dl?.state === 'error' && <p className="src-dl-msg bad">{dl.message}</p>}
          </div>
        )}
      </div>

      <div className="src-row-actions">
        <a className="m-link" href={entry.href} target="_blank" rel="noreferrer">
          Ouvrir le site
        </a>
        {releases && !entry.download && (
          <a className="m-link" href={`${entry.href}/releases`} target="_blank" rel="noreferrer">
            Télécharger
          </a>
        )}
      </div>
    </div>
  )
}

export function SourcesView({ onBack }: { onBack: () => void }) {
  const [query, setQuery] = useState('')
  const [downloads, setDownloads] = useState<Record<string, DlState>>({})
  const total = SOURCES.reduce((n, group) => n + group.entries.length, 0)

  const groups = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return SOURCES
    return SOURCES.map(group => ({
      ...group,
      entries: group.entries.filter(entry =>
        `${entry.name} ${entry.does} ${entry.note ?? ''} ${entry.take ?? ''}`.toLowerCase().includes(q),
      ),
    })).filter(group => group.entries.length > 0)
  }, [query])

  const found = groups.reduce((n, group) => n + group.entries.length, 0)

  async function handleDownload(entry: SourceEntry) {
    const target = entry.download
    if (!target) return

    if (!isTauri()) {
      window.open(`${entry.href}/releases`, '_blank', 'noreferrer')
      return
    }

    setDownloads(current => ({ ...current, [entry.name]: { state: 'busy' } }))
    try {
      const result = await downloadRelease(target.repo, target.pattern)
      const mb = (result.bytes / 1048576).toFixed(1)
      let message = `${result.asset} (${mb} Mo) enregistré dans ${result.folder}.`

      if (!result.extracted) {
        message += ' Ce fichier n’a pas pu être décompressé tout seul : ouvre le dossier pour continuer.'
      } else if (target.adapterId) {
        try {
          await addRunnerPath(target.adapterId, result.folder)
          message += ' Nebula le reconnaît maintenant dans Mes émulateurs.'
        } catch (error) {
          message += ` Installé, mais pas encore reconnu : ${String(error)}`
        }
      }

      setDownloads(current => ({ ...current, [entry.name]: { state: 'ok', message } }))
    } catch (error) {
      setDownloads(current => ({
        ...current,
        [entry.name]: { state: 'error', message: String(error) },
      }))
    }
  }

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <h1>Où télécharger</h1>
          <p>
            Les {total} projets officiels qui font tourner des jeux de console sur ton PC.
            Chaque fiche dit quoi prendre et quoi fournir à côté.
          </p>
        </div>
        <div className="page-actions">
          <button className="btn btn-ghost" onClick={onBack}>
            <Icon name="chevron" size={16} /> Retour
          </button>
        </div>
      </header>

      <section className="road" aria-label="Ce qui n’est pas encore prêt">
        <h2>Ce qui n’est pas encore prêt</h2>
        <p className="src-intro">
          Dit franchement, pour ne pas promettre ce qui n’existe pas.
        </p>
        <div className="road-list">
          {ROADMAP.map(item => (
            <div key={item.title} className="road-row">
              <span className={`road-tag ${item.status}`}>{ROAD_LABEL[item.status as RoadStatus]}</span>
              <div>
                <b>{item.title}</b>
                <p>{item.detail}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <label className="src-search">
        <Icon name="search" size={15} />
        <input
          type="search"
          value={query}
          onChange={event => setQuery(event.target.value)}
          placeholder="Chercher un émulateur (xenia, ps2, switch…)"
          aria-label="Chercher un émulateur"
        />
        {query && <span className="src-found">{found} résultat{found > 1 ? 's' : ''}</span>}
      </label>

      {groups.map(group => (
        <section key={group.id} className="src-group" aria-label={group.title}>
          <h2>{group.title}</h2>
          <p className="src-intro">{group.intro}</p>
          {group.warning && (
            <div className="src-warn">
              <Icon name="warning" size={16} />
              <span>{group.warning}</span>
            </div>
          )}
          <div className="src-list">
            {group.entries.map(entry => (
              <SourceRow
                key={entry.name}
                entry={entry}
                dl={downloads[entry.name]}
                onDownload={handleDownload}
              />
            ))}
          </div>
        </section>
      ))}

      {groups.length === 0 && (
        <p className="lib-note">
          Rien ne correspond à « {query} ».
          <button className="link" onClick={() => setQuery('')}> Tout afficher</button>.
        </p>
      )}

      <p className="src-foot">
        Vérifié le 29 novembre 2026. Nebula ne fournit ni jeu, ni ROM, ni BIOS, ni clé :
        il lance les émulateurs que tu installes toi-même.
      </p>
    </div>
  )
}
