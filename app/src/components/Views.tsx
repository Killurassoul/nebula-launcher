import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import type { Game, Hardware, Platform, View } from '../types'
import { RUNNERS } from '../data/games'
import { BUILDS } from '../data/builds'
import { recommendBuilds } from '../lib/recommend'
import { addRunnerPath, listAdapters, launchGame, readAdapterLog, removeRunnerPath } from '../lib/adapters'
import type { AdapterStatus } from '../lib/adapters'
import {
  addLibraryRoot,
  canonicalPlatform,
  LIBRARY_PLATFORMS,
  listLibraryRoots,
  pickFolder,
  removeLibraryRoot,
  scanLibrary,
  type LibraryRoot,
} from '../lib/library'
import { isTauri } from '../lib/tauri'
import { Icon } from './Icons'

function PageHead({ title, subtitle, onBack, action }: {
  title: string
  subtitle: string
  onBack: () => void
  action?: ReactNode
}) {
  return (
    <div className="page-head">
      <div>
        <button className="link" onClick={onBack}>← Bibliothèque</button>
        <h1 style={{ marginTop: 8 }}>{title}</h1>
        <p>{subtitle}</p>
      </div>
      {action}
    </div>
  )
}

interface RunnerCard {
  id: string
  name: string
  platform: string
  kind: string
  installed: boolean
  path: string
  version: string
  real: boolean
  profiles: string[]
  customPath: string | null
  homepage: string | null
}

function toCards(adapters: AdapterStatus[]): RunnerCard[] {
  return adapters.map(a => ({
    id: a.id,
    name: a.name,
    platform: a.platform,
    kind: a.kind,
    installed: a.installed,
    path: a.install_dir ?? a.executable ?? 'introuvable',
    version: 'adaptateur',
    real: true,
    profiles: a.profiles,
    customPath: a.custom_path,
    homepage: a.homepage,
  }))
}

function mockCards(): RunnerCard[] {
  return RUNNERS.map(r => ({
    id: r.id,
    name: r.name,
    platform: r.platform,
    kind: r.kind,
    installed: r.status === 'ready',
    path: r.path,
    version: `v${r.version}`,
    real: false,
    profiles: [],
    customPath: null,
    homepage: r.homepage ?? null,
  }))
}

export function RunnersView({ onBack, notify }: { onBack: () => void; notify: (m: string) => void }) {
  const [adapters, setAdapters] = useState<AdapterStatus[]>([])
  const [cards, setCards] = useState<RunnerCard[]>(mockCards())
  const [logs, setLogs] = useState<Record<string, string[]>>({})
  const [busy, setBusy] = useState<string | null>(null)
  const [query, setQuery] = useState('')
  const [plat, setPlat] = useState('Tous')
  const [onlyMine, setOnlyMine] = useState(false)

  // 53 couches, ce n’est utilisable qu’avec un tri : ce qui est installé d’abord,
  // puis un filtre par console et une recherche.
  const perPlatform = new Map<string, number>()
  for (const card of cards) perPlatform.set(card.platform, (perPlatform.get(card.platform) ?? 0) + 1)
  const mainPlatforms = [...perPlatform.entries()].filter(([, n]) => n >= 3).map(([p]) => p)
  const rarePlatforms = new Set([...perPlatform.keys()].filter(p => !mainPlatforms.includes(p)))
  const platforms = ['Tous', ...mainPlatforms, ...(rarePlatforms.size ? ['Autres'] : [])]
  const matchesPlatform = (platform: string) =>
    plat === 'Tous' || (plat === 'Autres' ? rarePlatforms.has(platform) : platform === plat)

  const visible = cards
    .filter(c => matchesPlatform(c.platform))
    .filter(c => !onlyMine || c.installed)
    .filter(c => {
      const q = query.trim().toLowerCase()
      return !q || `${c.name} ${c.platform} ${c.kind}`.toLowerCase().includes(q)
    })
    .sort((a, b) => Number(b.installed) - Number(a.installed))

  const refresh = async () => {
    setBusy('refresh')
    const found = await listAdapters()
    setAdapters(found)
    setCards(found.length > 0 ? toCards(found) : mockCards())
    setBusy(null)
    notify(
      found.length > 0
        ? `${found.length} adaptateur(s) détecté(s) sur ce PC`
        : 'Aucun adaptateur Tauri détecté — aperçu de démonstration',
    )
  }

  useEffect(() => {
    listAdapters().then(found => {
      if (found.length > 0) {
        setAdapters(found)
        setCards(toCards(found))
      }
    })
  }, [])

  const launch = async (card: RunnerCard) => {
    if (!card.real) {
      notify(`${card.name} — lancement de démonstration (hors Tauri)`)
      return
    }
    setBusy(card.id)
    try {
      const result = await launchGame(card.id, undefined, card.profiles[0])
      notify(`${card.name} lancé · PID ${result.pid}`)
    } catch (err) {
      notify(String(err))
    } finally {
      setBusy(null)
    }
  }

  const importRunner = async (card: RunnerCard) => {
    if (!card.real) {
      notify('L’import de dossiers est disponible dans l’application desktop')
      return
    }
    const folder = await pickFolder(`Dossier de ${card.name}`)
    if (!folder) return
    setBusy(card.id)
    try {
      const updated = await addRunnerPath(card.id, folder)
      setCards(prev => prev.map(c => (c.id === card.id
        ? { ...c, installed: updated.installed, path: updated.install_dir ?? folder, customPath: updated.custom_path }
        : c)))
      notify(`${card.name} activé · ${updated.install_dir ?? folder}`)
    } catch (err) {
      notify(String(err))
    } finally {
      setBusy(null)
    }
  }

  const forgetRunner = async (card: RunnerCard) => {
    if (!card.real) return
    setBusy(card.id)
    try {
      const updated = await removeRunnerPath(card.id)
      setCards(prev => prev.map(c => (c.id === card.id
        ? { ...c, installed: updated.installed, path: updated.install_dir ?? 'introuvable', customPath: updated.custom_path }
        : c)))
      notify(`Dossier oublié pour ${card.name}`)
    } catch (err) {
      notify(String(err))
    } finally {
      setBusy(null)
    }
  }

  const showLog = async (card: RunnerCard) => {
    if (!card.real) {
      notify('Les logs réels ne sont disponibles que dans l’application desktop')
      return
    }
    try {
      const lines = await readAdapterLog(card.id)
      setLogs(prev => ({ ...prev, [card.id]: lines }))
      notify(`${lines.length} ligne(s) de log chargée(s)`)
    } catch (err) {
      notify(String(err))
    }
  }

  return (
    <div className="page">
      <PageHead
        title="Mes émulateurs"
        subtitle="Les programmes qui font tourner les jeux de console sur ton PC. Nebula les cherche tout seul."
        onBack={onBack}
        action={
          <button className="btn btn-ghost" onClick={refresh} disabled={busy === 'refresh'}>
            <Icon name="refresh" size={16} /> {busy === 'refresh' ? 'Recherche…' : 'Chercher à nouveau'}
          </button>
        }
      />

      {adapters.length === 0 && (
        <div className="warn-box" style={{ marginBottom: 16 }}>
          <Icon name="warning" size={15} />
          <div>
            <b>Aperçu de démonstration.</b> Ouvre l’application pour voir les émulateurs réellement
            installés sur ton PC.
          </div>
        </div>
      )}

      <div className="rtools">
        <input
          className="rtools-search"
          type="search"
          placeholder="Chercher un émulateur…"
          value={query}
          onChange={event => setQuery(event.target.value)}
        />
        <div className="rtools-chips">
          {platforms.map(p => (
            <button
              key={p}
              type="button"
              className={`rtools-chip ${plat === p ? 'on' : ''}`}
              onClick={() => setPlat(p)}
            >
              {p}
            </button>
          ))}
        </div>
        <div className="rtools-right">
          <label className="rtools-toggle">
            <input type="checkbox" checked={onlyMine} onChange={event => setOnlyMine(event.target.checked)} />
            Seulement les miens
          </label>
          <span className="rtools-count">{visible.length} sur {cards.length}</span>
        </div>
      </div>

      <div className="page-grid">
        {visible.map(r => (
          <div className="card runner-card" key={r.id}>
            <div className="runner-top">
              <div className="runner-icon"><Icon name="chip" size={20} /></div>
              <div className="runner-meta">
                <strong>{r.name}</strong>
                <span>{r.platform} · {r.real ? r.version : 'aperçu'}</span>
              </div>
              <span className={`status ${r.real ? (r.installed ? 'ready' : 'missing') : 'preview'}`}>
                {r.real ? (r.installed ? 'prêt' : 'introuvable') : 'aperçu'}
              </span>
            </div>
            <div className="path">{r.path}</div>
            {r.homepage && (
              <span className="row-line">
                <a className="m-link" href={r.homepage} target="_blank" rel="noreferrer">
                  Page du projet
                </a>
                {r.homepage.includes('github.com') && (
                  <a className="m-link" href={`${r.homepage}/releases`} target="_blank" rel="noreferrer">
                    Télécharger
                  </a>
                )}
              </span>
            )}
            <div className="row-line">
              <span className="badge-soft">{r.kind === 'compatibility' ? 'Couche' : 'Émulateur'}</span>
              <div style={{ display: 'flex', gap: 6 }}>
                {r.real && !r.installed && (
                  <button className="m-btn" onClick={() => importRunner(r)} disabled={busy === r.id}>
                    Importer…
                  </button>
                )}
                {r.customPath && (
                  <button className="m-btn" onClick={() => forgetRunner(r)} disabled={busy === r.id}>
                    Oublier
                  </button>
                )}
                <button className="m-btn" onClick={() => showLog(r)}>Messages</button>
                <button
                  className="m-btn go"
                  onClick={() => launch(r)}
                  disabled={!r.real || busy === r.id}
                  title={r.real ? 'Lancer une partie test' : 'Disponible dans l’application desktop'}
                >
                  {busy === r.id ? 'Ouverture…' : 'Tester'}
                </button>
              </div>
            </div>
            {logs[r.id] && (
              <pre className="log-box">{logs[r.id].slice(-24).join('\n')}</pre>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

interface SystemDef {
  id: string
  name: string
  mark: string
  match: string
  platform?: Platform
}

const SYSTEMS: SystemDef[] = [
  { id: 'xbox-series', name: 'Xbox Series', mark: 'XSX', match: 'Xbox Series', platform: 'Xbox' },
  { id: 'xbox-360', name: 'Xbox 360', mark: '360', match: 'Xbox 360', platform: 'Xbox 360' },
  { id: 'switch', name: 'Nintendo Switch', mark: 'NSW', match: 'Nintendo Switch', platform: 'Switch' },
  { id: 'ps3', name: 'PlayStation 3', mark: 'PS3', match: 'PlayStation 3', platform: 'PS3' },
  { id: 'ps2', name: 'PlayStation 2', mark: 'PS2', match: 'PlayStation 2', platform: 'PS2' },
  { id: 'ps1', name: 'PlayStation', mark: 'PS1', match: 'PlayStation', platform: 'PS1' },
  { id: 'psp', name: 'PlayStation Portable', mark: 'PSP', match: 'PlayStation Portable', platform: 'PSP' },
  { id: 'vita', name: 'PlayStation Vita', mark: 'Vita', match: 'PlayStation Vita', platform: 'Vita' },
  { id: 'gamecube', name: 'GameCube / Wii', mark: 'GC', match: 'GameCube / Wii', platform: 'GameCube' },
  { id: 'wiiu', name: 'Wii U', mark: 'WiiU', match: 'Wii U', platform: 'Wii U' },
  { id: '3ds', name: 'Nintendo 3DS', mark: '3DS', match: 'Nintendo 3DS', platform: '3DS' },
  { id: 'ds', name: 'Nintendo DS', mark: 'NDS', match: 'Nintendo DS', platform: 'DS' },
  { id: 'n64', name: 'Nintendo 64', mark: 'N64', match: 'Nintendo 64', platform: 'N64' },
  { id: 'snes', name: 'Super Nintendo', mark: 'SNES', match: 'Super Nintendo', platform: 'SNES' },
  { id: 'nes', name: 'NES', mark: 'NES', match: 'NES', platform: 'NES' },
  { id: 'genesis', name: 'Mega Drive / Genesis', mark: 'MD', match: 'Mega Drive / Genesis', platform: 'Genesis' },
  { id: 'saturn', name: 'Saturn', mark: 'SAT', match: 'Saturn / ST-V', platform: 'Saturn' },
  { id: 'dreamcast', name: 'Dreamcast', mark: 'DC', match: 'Dreamcast / Naomi', platform: 'Dreamcast' },
  { id: 'arcade', name: 'Arcade', mark: 'ARC', match: 'Arcade', platform: 'Arcade' },
  { id: 'pc', name: 'PC', mark: 'PC', match: 'PC', platform: 'PC' },
]

export function ConsolesView({ games, onOpen }: { games: Game[]; onOpen: (platform: Platform | 'all') => void }) {
  const [adapters, setAdapters] = useState<AdapterStatus[]>([])

  useEffect(() => {
    listAdapters().then(setAdapters)
  }, [])

  const source = adapters.length > 0
    ? adapters.map(a => ({ platform: a.platform, installed: a.installed }))
    : RUNNERS.map(r => ({ platform: r.platform, installed: true }))

  return (
    <div className="page">
      <PageHead
        title="Mes consoles"
        subtitle="Toutes tes consoles au même endroit. Clique sur une console pour voir ses jeux."
        onBack={() => onOpen('all')}
      />

      <div className="console-grid">
        {SYSTEMS.map(sys => {
          const matched = source.filter(s => s.platform === sys.match)
          const installed = matched.some(s => s.installed)
          const gamesCount = sys.platform ? games.filter(g => g.platform === sys.platform).length : 0

          return (
            <button key={sys.id} className="console-card" onClick={() => onOpen(sys.platform ?? 'all')}>
              <div className="console-mark">{sys.mark}</div>
              <div className="console-info">
                <strong>{sys.name}</strong>
                <span>
                  {matched.length} runner{matched.length > 1 ? 's' : ''} · {gamesCount} jeu{gamesCount > 1 ? 'x' : ''}
                </span>
              </div>
              <span className={`status ${installed ? 'ready' : 'missing'}`}>
                {installed ? 'prêt' : 'absent'}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

const PRESET_LABEL: Record<string, string> = {
  safe: 'Simple',
  balanced: 'Équilibré',
  max: 'Plus beau',
  low: 'Plus fluide',
}

/** Rough 0–100 score from what actually limits emulation on a laptop. */
function compatibilityScore(hw: Hardware): number {
  let score = 100
  if (!hw.vramGb) score -= 25
  else if (hw.vramGb < 8) score -= 35
  else if (hw.vramGb < 12) score -= 15
  if (hw.ramGb && hw.ramGb < 16) score -= 25
  else if (hw.ramGb && hw.ramGb < 32) score -= 8
  if (!hw.pageFile) score -= 10
  if (!hw.hags) score -= 5
  return Math.max(30, Math.min(100, score))
}

export function DiagnosticsView({ hardware, recommended, onBack, onOptimize }: {
  hardware: Hardware
  recommended: string
  onBack: () => void
  onOptimize: () => void
}) {
  const score = compatibilityScore(hardware)
  const detected = hardware.gpu !== 'Inconnu'
  const ranked = recommendBuilds(hardware, BUILDS).slice(0, 3)
  const presetLabel = PRESET_LABEL[recommended] ?? 'Plus fluide'
  const verdict = score >= 85 ? 'très bien' : score >= 65 ? 'correctement' : 'juste'

  return (
    <div className="page">
      <PageHead
        title="Mon PC"
        subtitle={detected
          ? 'Ce que Nebula a trouvé sur ton PC, et le réglage conseillé.'
          : 'Aperçu web : le matériel se lit dans l’application. Voici le profil de démonstration.'}
        onBack={onBack}
        action={<button className="btn btn-primary" onClick={onOptimize}>Régler tous mes jeux</button>}
      />

      <div className="hw-grid">
        <div className="hw-card"><div className="k">Carte graphique</div><div className="v">{hardware.gpu}</div><div className="s">{hardware.vramGb ? `${hardware.vramGb} Go de mémoire · pilote ${hardware.driver}` : 'mémoire non reconnue'}</div></div>
        <div className="hw-card"><div className="k">Processeur</div><div className="v">{hardware.cpu}</div><div className="s">64 bits</div></div>
        <div className="hw-card"><div className="k">Mémoire vive</div><div className="v">{hardware.ramGb ? `${hardware.ramGb} Go` : 'non reconnue'}</div><div className="s">32 Go conseillés</div></div>
        <div className="hw-card"><div className="k">Windows</div><div className="v">{hardware.os}</div><div className="s">mode jeu {hardware.hags ? 'activé' : 'désactivé'}</div></div>
      </div>

      <div className="card" style={{ marginBottom: 14 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
          <div className="score-ring"><span>{score}</span></div>
          <div>
            <h3>Ton PC peut faire tourner tes jeux : {verdict}</h3>
            <p>
              {detected
                ? `Réglage conseillé : « ${presetLabel} ».`
                : 'Lance l’application pour mesurer ton vrai PC.'}
            </p>
            <div className="preset-actions">
              <button className="btn btn-primary" onClick={onOptimize}>
                <Icon name="chip" size={16} /> Mettre « {presetLabel} » sur tous mes jeux
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="section-label" style={{ marginBottom: 10 }}>
        Builds conseillés pour ce PC <span style={{ textTransform: 'none', letterSpacing: 0 }}>· calculés à partir des tests publics</span>
      </div>
      <div className="build-list">
        {ranked.map((item, index) => (
          <div className="build-row" key={item.build.id}>
            <span className="build-rank">{index + 1}</span>
            <div className="build-main">
              <strong>{item.build.name}</strong>
              <span>
                {item.build.compatibility}% compatible · {item.build.fps > 0 ? `~${item.build.fps} images/s` : 'menu seulement'}
                {' · '}{item.build.vendor === 'any' ? 'NVIDIA et AMD' : item.build.vendor.toUpperCase()}
                {' · '}{item.build.source}
              </span>
              <em>{item.reasons[0]}</em>
            </div>
            <span className="build-score">{item.score}</span>
          </div>
        ))}
      </div>

      {!hardware.pageFile && (
        <div className="warn-box" style={{ marginBottom: 12 }}>
          <Icon name="warning" size={15} />
          <div style={{ flex: 1 }}>
            <b>La mémoire de secours de Windows est coupée.</b> Les jeux peuvent planter au chargement.
            Pour l’activer : Paramètres → Système → À propos → Paramètres système avancés → Performances.
          </div>
        </div>
      )}

      {hardware.vramGb > 0 && hardware.vramGb <= 8 && (
        <div className="warn-box">
          <Icon name="warning" size={15} />
          <div><b>{hardware.vramGb} Go de mémoire graphique.</b> Évite « Doubler les images », et choisis « Plus fluide ».</div>
        </div>
      )}
    </div>
  )
}

export function SettingsView({ onBack, notify, onLibraryChanged }: {
  onBack: () => void
  notify: (m: string) => void
  onLibraryChanged: () => void | Promise<void>
}) {
  const [theme, setTheme] = useState('Nebula')
  const [language, setLanguage] = useState('Français')
  const [offline, setOffline] = useState(true)
  const [telemetry, setTelemetry] = useState(false)

  const desktop = isTauri()
  const [platform, setPlatform] = useState(LIBRARY_PLATFORMS[0].value)
  const [roots, setRoots] = useState<LibraryRoot[]>([])
  const [busy, setBusy] = useState<'add' | 'scan' | null>(null)

  const reloadRoots = async () => {
    setRoots(await listLibraryRoots())
  }

  useEffect(() => {
    reloadRoots()
  }, [])

  const addRoot = async () => {
    const folder = await pickFolder()
    if (!folder) return
    setBusy('add')
    try {
      const root = await addLibraryRoot(platform, folder)
      await reloadRoots()
      notify(`Dossier ajouté : ${canonicalPlatform(root.platform)}`)
    } catch (err) {
      notify(String(err))
    } finally {
      setBusy(null)
    }
  }

  const dropRoot = async (root: LibraryRoot) => {
    try {
      await removeLibraryRoot(root.id)
      await reloadRoots()
      notify(`Dossier retiré : ${root.path}`)
    } catch (err) {
      notify(String(err))
    }
  }

  const scan = async () => {
    if (roots.length === 0) {
      notify('Ajoute d’abord un dossier de jeux.')
      return
    }
    setBusy('scan')
    try {
      const result = await scanLibrary()
      await onLibraryChanged()
      notify(`${result.scanned} fichier(s) indexé(s) · ${result.total} jeu(x) au total`)
    } catch (err) {
      notify(String(err))
    } finally {
      setBusy(null)
    }
  }

  return (
    <div className="page">
      <PageHead title="Paramètres" subtitle="Apparence, langue et confidentialité." onBack={onBack} />

      <div className="settings-list">
        <div className="settings-row">
          <div><div className="sl">Thème</div><div className="sh">Palette de l'interface</div></div>
          <select className="select" value={theme} onChange={e => { setTheme(e.target.value); notify(`Thème : ${e.target.value}`) }}>
            <option>Nebula</option><option>Minuit</option><option>Contraste élevé</option>
          </select>
        </div>

        <div className="settings-row">
          <div><div className="sl">Langue</div><div className="sh">Langue de l'interface</div></div>
          <select className="select" value={language} onChange={e => { setLanguage(e.target.value); notify(`Langue : ${e.target.value}`) }}>
            <option>Français</option><option>English</option><option>Español</option>
          </select>
        </div>

        <div className="settings-row">
          <div><div className="sl">Mode hors ligne</div><div className="sh">Aucune donnée n'est envoyée sur le réseau</div></div>
          <button type="button" className={`switch ${offline ? 'on' : ''}`} onClick={() => setOffline(v => !v)} aria-pressed={offline} />
        </div>

        <div className="settings-row">
          <div><div className="sl">Télémétrie</div><div className="sh">Statistiques anonymes d'utilisation</div></div>
          <button type="button" className={`switch ${telemetry ? 'on' : ''}`} onClick={() => setTelemetry(v => !v)} aria-pressed={telemetry} />
        </div>

        <div className="settings-row">
          <div><div className="sl">Dossier de données</div><div className="sh">Profils, logs et caches</div></div>
          <button className="m-btn" onClick={() => notify('Ouverture du dossier — à venir')}>Ouvrir</button>
        </div>
      </div>

      <section className="library-manage" aria-label="Dossiers de jeux">
        <div className="lm-head">
          <div>
            <div className="sl">Dossiers de jeux</div>
            <div className="sh">Nebula indexe tes propres fichiers. Aucun jeu n'est téléchargé.</div>
          </div>
          <button className="m-btn go" onClick={scan} disabled={!desktop || busy !== null}>
            {busy === 'scan' ? 'Scan…' : 'Scanner'}
          </button>
        </div>

        <div className="lm-add">
          <select
            className="select"
            value={platform}
            onChange={e => setPlatform(e.target.value)}
            disabled={!desktop || busy !== null}
            aria-label="Plateforme du dossier"
          >
            {LIBRARY_PLATFORMS.map(p => (
              <option key={p.value} value={p.value}>{p.label}</option>
            ))}
          </select>
          <button className="m-btn" onClick={addRoot} disabled={!desktop || busy !== null}>
            {busy === 'add' ? 'Ajout…' : 'Choisir un dossier…'}
          </button>
        </div>

        {!desktop && (
          <p className="lm-empty">Gestion des dossiers disponible dans l'application desktop (Tauri).</p>
        )}

        {desktop && roots.length === 0 && (
          <p className="lm-empty">Aucun dossier. Ajoute un dossier par console, puis lance un scan.</p>
        )}

        {roots.length > 0 && (
          <div className="lm-roots">
            {roots.map(root => (
              <div className="lm-root" key={root.id}>
                <span className="lm-tag">{canonicalPlatform(root.platform)}</span>
                <span className="lm-path" title={root.path}>{root.path}</span>
                <button className="m-btn" onClick={() => dropRoot(root)} disabled={busy !== null}>
                  Retirer
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

const PLACEHOLDERS: Record<string, { title: string; text: string }> = {
  store: { title: 'Boutique', text: 'Une boutique de profils et d’adaptateurs communautaires, sans jeux ni ROMs.' },
  community: { title: 'Communauté', text: 'Partage de profils par jeu, votes de compatibilité et rapports de crash.' },
  downloads: { title: 'Téléchargements', text: 'Files d’attente des runners et des mises à jour vérifiées par SHA-256.' },
}

export function PlaceholderView({ view, onBack }: { view: View; onBack: () => void }) {
  const meta = PLACEHOLDERS[view] ?? { title: 'Bientôt', text: 'Cet écran arrive dans une prochaine version.' }
  return (
    <div className="page">
      <PageHead title={meta.title} subtitle={meta.text} onBack={onBack} />
      <div className="empty">
        <h2>Bientôt disponible</h2>
        <p>Le squelette de navigation est en place. Cet écran sera branché dans une prochaine étape.</p>
        <button className="btn btn-primary back-btn" onClick={onBack}>Retour à la bibliothèque</button>
      </div>
    </div>
  )
}

