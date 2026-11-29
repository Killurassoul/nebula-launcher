import type { View } from '../types'
import { Icon, type IconName } from './Icons'

const NAV: { view: View; icon: IconName; label: string }[] = [
  { view: 'library', icon: 'library', label: 'Mes jeux' },
  { view: 'consoles', icon: 'gamepad', label: 'Mes consoles' },
  { view: 'runners', icon: 'chip', label: 'Mes émulateurs' },
  { view: 'sources', icon: 'download', label: 'Où télécharger' },
  { view: 'diagnostics', icon: 'monitor', label: 'Mon PC' },
]

export function Rail({ view, onNavigate }: { view: View; onNavigate: (v: View) => void }) {
  return (
    <aside className="rail" aria-label="Navigation principale">
      <button className="logo" onClick={() => onNavigate('library')} title="Nebula">◈</button>
      <nav className="rail-nav">
        {NAV.map(item => (
          <button
            key={item.view}
            className={`rail-btn ${view === item.view ? 'active' : ''}`}
            onClick={() => onNavigate(item.view)}
            title={item.label}
            aria-label={item.label}
          >
            <Icon name={item.icon} size={21} />
          </button>
        ))}
      </nav>
      <div className="rail-bottom">
        <button
          className={`rail-btn ${view === 'settings' ? 'active' : ''}`}
          onClick={() => onNavigate('settings')}
          title="Paramètres"
          aria-label="Paramètres"
        >
          <Icon name="settings" size={21} />
        </button>
      </div>
    </aside>
  )
}
