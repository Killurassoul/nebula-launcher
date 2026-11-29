/* ============================================================
   Nebula — prototype interactions
   Static data only: no game files, no network, no execution.
   ============================================================ */

const ICONS = {
  library: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>',
  store: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h16l-1.2 11a2 2 0 0 1-2 1.8H7.2a2 2 0 0 1-2-1.8L4 8Z"/><path d="M8 8V6a4 4 0 0 1 8 0v2"/></svg>',
  community: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.2"/><path d="M3 20a6 6 0 0 1 12 0"/><circle cx="17.5" cy="9.5" r="2.4"/><path d="M15.5 20a5 5 0 0 1 6.5-4.8"/></svg>',
  settings: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z"/></svg>',
  download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 21h14"/></svg>',
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.2-3.2"/></svg>',
  bell: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8a6 6 0 1 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/><path d="M10.5 21a2 2 0 0 0 3 0"/></svg>',
  play: '<svg viewBox="0 0 24 24" fill="currentColor" stroke="none"><path d="M8 5.5v13a1 1 0 0 0 1.5.9l10-6.5a1 1 0 0 0 0-1.8l-10-6.5A1 1 0 0 0 8 5.5Z"/></svg>',
  heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8Z"/></svg>',
  refresh: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-2.6-6.4"/><path d="M21 3v6h-6"/></svg>',
  expand: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3H3v5"/><path d="M16 3h5v5"/><path d="M8 21H3v-5"/><path d="M16 21h5v-5"/></svg>',
  sparkles: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.6 4.4L18 9l-4.4 1.6L12 15l-1.6-4.4L6 9l4.4-1.6L12 3Z"/><path d="M19 14l.8 2.2L22 17l-2.2.8L19 20l-.8-2.2L16 17l2.2-.8L19 14Z"/><path d="M5 14l.7 1.9L7.5 16.5l-1.8.7L5 19l-.7-1.8L2.5 16.5l1.8-.6L5 14Z"/></svg>',
  warning: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>',
  send: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/></svg>',
  monitor: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="13" rx="2"/><path d="M8 21h8"/><path d="M12 17v4"/></svg>',
  chip: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/></svg>',
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
};

const GAMES = [
  {
    id: 'forza', title: 'Forza Horizon 5', platform: 'Xbox', genre: 'Course', year: 2021, score: 9.2,
    c1: '#7c3aed', c2: '#ec4899', mark: 'FH5', tagline: 'Le Mexique à pleine vitesse, entre volcans, jungle et tempêtes de sable.',
    desc: 'Open world racing', runner: 'VIctory-NVIDIA', res: '2560×1440', dlss: 'Qualité', fg: false, rt: false, fps: 30,
    playtime: '12 h 40', progress: 68, installed: true, favorite: true,
  },
  {
    id: 'elden', title: 'Elden Ring', platform: 'PC', genre: 'Action-RPG', year: 2022, score: 9.6,
    c1: '#b45309', c2: '#facc15', mark: 'ER', tagline: "L'Entre-terre vous attend. Mourrez, apprenez, triomphez.",
    desc: 'Open world souls-like', runner: 'Steam', res: '2560×1440', dlss: 'Qualité', fg: false, rt: true, fps: 60,
    playtime: '48 h 12', progress: 41, installed: true, favorite: true,
  },
  {
    id: 'gta', title: 'GTA V', platform: 'PC', genre: 'Action', year: 2013, score: 9.4,
    c1: '#065f46', c2: '#84cc16', mark: 'GTA', tagline: 'Los Santos, trois criminels, une ville entière à conquérir.',
    desc: 'Open world action', runner: 'Steam', res: '1920×1080', dlss: '—', fg: false, rt: false, fps: 60,
    playtime: '120 h', progress: 92, installed: true, favorite: false,
  },
  {
    id: 'rdr2', title: 'Red Dead Redemption 2', platform: 'PC', genre: 'Aventure', year: 2018, score: 9.7,
    c1: '#7f1d1d', c2: '#f59e0b', mark: 'RDR', tagline: "L'Ouest sauvage à son crépuscule. Une dernière cavalcade.",
    desc: 'Open world western', runner: 'Steam', res: '2560×1440', dlss: 'Équilibré', fg: false, rt: false, fps: 60,
    playtime: '63 h 05', progress: 55, installed: true, favorite: true,
  },
  {
    id: 'cod', title: 'Call of Duty: MW III', platform: 'PC', genre: 'FPS', year: 2023, score: 8.1,
    c1: '#1e3a8a', c2: '#38bdf8', mark: 'COD', tagline: 'Le champ de bataille moderne, plus rapide que jamais.',
    desc: 'First-person shooter', runner: 'Battle.net', res: '1920×1080', dlss: 'Performance', fg: true, rt: false, fps: 120,
    playtime: '22 h 30', progress: 30, installed: true, favorite: false,
  },
  {
    id: 'seiya', title: 'Saint Seiya: Soldiers’ Soul', platform: 'PS3', genre: 'Combat', year: 2015, score: 8.3,
    c1: '#0e7490', c2: '#22d3ee', mark: 'SS', tagline: 'Les Chevaliers de Bronze rallument leur Cosmos.',
    desc: 'Fighting', runner: 'RPCS3', res: '1920×1080', dlss: '—', fg: false, rt: false, fps: 60,
    playtime: '6 h 10', progress: 22, installed: true, favorite: false,
  },
  {
    id: 'zelda', title: 'Zelda: Tears of the Kingdom', platform: 'Switch', genre: 'Aventure', year: 2023, score: 9.8,
    c1: '#166534', c2: '#a3e635', mark: 'TotK', tagline: 'Le ciel, la terre et les profondeurs d’Hyrule.',
    desc: 'Open world adventure', runner: 'Ryujinx', res: '1920×1080', dlss: '—', fg: false, rt: false, fps: 30,
    playtime: '31 h 20', progress: 37, installed: true, favorite: true,
  },
  {
    id: 'mario', title: 'Mario Kart 8 Deluxe', platform: 'Switch', genre: 'Course', year: 2017, score: 9.5,
    c1: '#b91c1c', c2: '#fbbf24', mark: 'MK8', tagline: 'Tout le monde sur la ligne de départ.',
    desc: 'Kart racing', runner: 'Ryujinx', res: '1920×1080', dlss: '—', fg: false, rt: false, fps: 60,
    playtime: '18 h 45', progress: 60, installed: true, favorite: false,
  },
  {
    id: 'gow', title: 'God of War III', platform: 'PS3', genre: 'Action', year: 2010, score: 9.3,
    c1: '#7c2d12', c2: '#f97316', mark: 'GoW', tagline: 'Kratos gravit l’Olympe pour achever sa vengeance.',
    desc: 'Action-adventure', runner: 'RPCS3', res: '1920×1080', dlss: '—', fg: false, rt: false, fps: 60,
    playtime: '9 h 55', progress: 48, installed: true, favorite: false,
  },
  {
    id: 'shadow', title: 'Shadow of the Colossus', platform: 'PS2', genre: 'Aventure', year: 2005, score: 9.1,
    c1: '#1e293b', c2: '#94a3b8', mark: 'SotC', tagline: 'Seize colosses. Une seule loi : les abattre.',
    desc: 'Action-adventure', runner: 'PCSX2', res: '1920×1080', dlss: '—', fg: false, rt: false, fps: 60,
    playtime: '4 h 20', progress: 15, installed: true, favorite: false,
  },
  {
    id: 'hades', title: 'Hades', platform: 'PC', genre: 'Roguelike', year: 2020, score: 9.4,
    c1: '#9d174d', c2: '#fb7185', mark: 'H', tagline: 'S’échapper des Enfers, une run après l’autre.',
    desc: 'Roguelike action', runner: 'Steam', res: '2560×1440', dlss: '—', fg: false, rt: false, fps: 120,
    playtime: '27 h 00', progress: 73, installed: true, favorite: true,
  },
  {
    id: 'cyber', title: 'Cyberpunk 2077', platform: 'PC', genre: 'RPG', year: 2020, score: 9.0,
    c1: '#a21caf', c2: '#fde047', mark: 'CP', tagline: 'Night City ne pardonne pas. Devenez une légende.',
    desc: 'Open world RPG', runner: 'Steam', res: '2560×1440', dlss: 'Qualité', fg: true, rt: true, fps: 60,
    playtime: '35 h 12', progress: 44, installed: true, favorite: false,
  },
];

const RUNNERS = ['VIctory-NVIDIA', 'XSEmu Core', 'RPCS3', 'Ryujinx', 'PCSX2', 'Dolphin', 'Steam', 'Battle.net'];

const state = {
  games: GAMES.map(g => ({ ...g })),
  selected: 'forza',
  filter: 'all',
  query: '',
  toggles: { dlss: true, fg: false, rt: false },
  fps: 30,
};

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const selectedGame = () => state.games.find(g => g.id === state.selected) || state.games[0];

/* ---------------- Rail ---------------- */
function renderRail() {
  const items = [
    ['library', 'library', 'Bibliothèque'],
    ['store', 'store', 'Boutique'],
    ['community', 'community', 'Communauté'],
    ['downloads', 'download', 'Téléchargements'],
  ];
  $('#railNav').innerHTML = items.map(([key, icon, label]) =>
    `<button class="rail-btn ${key === 'library' ? 'active' : ''}" data-rail="${key}" title="${label}" aria-label="${label}">${ICONS[icon]}</button>`
  ).join('');
  $('[data-rail="settings"]').innerHTML = ICONS.settings;
  $('#topSearch').innerHTML = ICONS.search;
  $('#bellBtn').innerHTML = ICONS.bell;
  $('#searchIcon').innerHTML = ICONS.search;
  $('#aiSpark').innerHTML = ICONS.sparkles;
  $('#sendIcon').innerHTML = ICONS.send;
  $('#syncBtn').innerHTML = ICONS.refresh;
  $('#expandBtn').innerHTML = ICONS.expand;
  $('#aiClear').textContent = '⌫';
}

/* ---------------- Filters ---------------- */
function renderFilters() {
  const platforms = ['all', 'Xbox', 'PC', 'Switch', 'PS3', 'PS2'];
  const labels = { all: 'Tous', Xbox: 'Xbox', PC: 'PC', Switch: 'Switch', PS3: 'PS3', PS2: 'PS2' };
  $('#platformChips').innerHTML = platforms.map(p =>
    `<button class="chip ${state.filter === p ? 'active' : ''}" data-filter="${p}">${labels[p]}</button>`
  ).join('');
  const top = ['Bibliothèque', 'Découvrir', 'Cloud', 'Manette'];
  $('#topChips').innerHTML = top.map((t, i) =>
    `<button class="top-chip ${i === 0 ? 'active' : ''}" data-top="${t}">${t}</button>`
  ).join('');
}

function filteredGames() {
  return state.games.filter(g => {
    const okPlatform = state.filter === 'all' || g.platform === state.filter;
    const okQuery = !state.query || g.title.toLowerCase().includes(state.query) || g.runner.toLowerCase().includes(state.query);
    return okPlatform && okQuery;
  });
}

/* ---------------- Game list ---------------- */
function renderGameList() {
  const list = filteredGames();
  $('#gameCount').textContent = list.length;
  $('#gameList').innerHTML = list.map(g => `
    <button class="game-card ${g.id === state.selected ? 'active' : ''}" data-id="${g.id}" title="${g.title}">
      <div class="cover" style="--c1:${g.c1};--c2:${g.c2}">
        <span class="mark">${g.mark}</span>
        <span class="plat">${g.platform}</span>
      </div>
      <div class="game-meta">
        <span class="title">${g.title}</span>
        <span class="sub">${g.genre} · ${g.year}</span>
        <span class="runner">${g.runner}</span>
      </div>
    </button>
  `).join('') || '<p style="color:var(--faint);font-size:12px;padding:12px 4px">Aucun jeu trouvé.</p>';
}

/* ---------------- Hero ---------------- */
function renderHero() {
  const g = selectedGame();
  const hero = $('#hero');
  hero.style.setProperty('--c1', g.c1);
  hero.style.setProperty('--c2', g.c2);
  hero.dataset.mark = g.mark;
  hero.innerHTML = `
    <div class="hero-top">
      <div class="pill"><span class="dot"></span> Disponible maintenant</div>
      <div class="score"><span class="star">★</span> ${g.score.toFixed(1)}</div>
    </div>
    <div class="hero-bottom">
      <h2>${g.title}</h2>
      <p class="tagline">${g.tagline}</p>
      <div class="meta-row">
        <span class="tag">${g.platform}</span>
        <span class="tag">${g.genre}</span>
        <span class="tag">${g.year}</span>
        <span class="tag">${g.runner}</span>
        ${g.fg ? '<span class="tag">Frame Gen</span>' : ''}
      </div>
      <div class="hero-actions">
        <button class="btn btn-primary" data-play="${g.id}">${ICONS.play} Jouer</button>
        <button class="btn btn-ghost" data-toast="Fiche complète — à venir">Détails</button>
        <button class="btn btn-ghost btn-icon ${g.favorite ? 'active' : ''}" data-fav="${g.id}" title="Favori">${ICONS.heart}</button>
      </div>
    </div>
  `;
}

/* ---------------- Rows ---------------- */
function poster(g, sub) {
  return `
    <button class="poster" style="--c1:${g.c1};--c2:${g.c2}" data-id="${g.id}" title="${g.title}">
      <span class="p-mark">${g.mark}</span>
      <div class="p-body">
        <div class="p-title">${g.title}</div>
        <div class="p-sub">${sub}</div>
      </div>
      <span class="p-play">${ICONS.play}</span>
    </button>`;
}

function renderRows() {
  const cont = state.games.filter(g => g.progress > 0).slice(0, 4);
  const recent = [...state.games].sort((a, b) => b.progress - a.progress).slice(4, 8);
  $('#continueRow').innerHTML = cont.map(g => poster(g, `${g.progress}% · ${g.playtime}`)).join('');
  $('#recentRow').innerHTML = recent.map(g => poster(g, `${g.runner} · ${g.playtime}`)).join('');
}

/* ---------------- Detail ---------------- */
function renderDetail() {
  const g = selectedGame();
  const lowVram = true; // prototype: RTX 2000 Ada 8 GB
  $('#detailScroll').innerHTML = `
    <div class="detail-game">
      <div class="detail-cover" style="--c1:${g.c1};--c2:${g.c2}">${g.mark}</div>
      <div class="detail-title">
        <h3>${g.title}</h3>
        <div class="plat">${g.platform} · ${g.genre} · ${g.year}</div>
        <div class="badges">
          <span class="mini-badge">${g.runner}</span>
          ${lowVram ? '<span class="mini-badge warn">8 GB VRAM</span>' : ''}
        </div>
      </div>
    </div>

    <div class="section">
      <div class="section-label">Exécution</div>
      <div class="field">
        <span class="fl">Runner</span>
        <select class="select" id="runnerSelect">
          ${RUNNERS.map(r => `<option ${r === g.runner ? 'selected' : ''}>${r}</option>`).join('')}
        </select>
      </div>
      <div class="field"><span class="fl">Résolution</span><span class="fv">${g.res}</span></div>
      <div class="field"><span class="fl">Upscaler</span><span class="fv">${g.dlss === '—' ? 'Natif' : 'DLSS ' + g.dlss}</span></div>
    </div>

    <div class="section">
      <div class="section-label">Graphismes</div>
      <div class="toggle-row">
        <div><div class="tl">DLSS</div><div class="th">Upscaling NVIDIA</div></div>
        <button class="switch ${state.toggles.dlss ? 'on' : ''}" data-toggle="dlss" aria-label="DLSS"></button>
      </div>
      <div class="toggle-row">
        <div><div class="tl">Frame Generation</div><div class="th">2× à 6× (RTX 40+)</div></div>
        <button class="switch ${state.toggles.fg ? 'on' : ''}" data-toggle="fg" aria-label="Frame Generation"></button>
      </div>
      <div class="toggle-row">
        <div><div class="tl">Ray Tracing</div><div class="th">Coûteux en VRAM</div></div>
        <button class="switch ${state.toggles.rt ? 'on' : ''}" data-toggle="rt" aria-label="Ray Tracing"></button>
      </div>
      <div class="slider-wrap">
        <div class="slider-head"><span>Cap FPS</span><b id="fpsLabel">${state.fps}</b></div>
        <input type="range" id="fpsRange" min="30" max="144" step="1" value="${state.fps}" style="--p:${(state.fps - 30) / 114 * 100}%">
      </div>
    </div>

    ${lowVram ? `
    <div class="warn-box">
      ${ICONS.warning}
      <div><b>8 Go de VRAM détectés.</b> La frame generation peut échouer. Le profil « PC faible » est recommandé.</div>
    </div>` : ''}

    <button class="btn btn-primary btn-block" data-apply style="margin-top:14px">${ICONS.chip} Appliquer le profil</button>
  `;

  $('#runnerSelect').addEventListener('change', e => {
    g.runner = e.target.value;
    renderGameList();
    toast(`Runner : ${e.target.value}`);
  });
  $$('[data-toggle]', $('#detailScroll')).forEach(btn => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.toggle;
      state.toggles[key] = !state.toggles[key];
      btn.classList.toggle('on', state.toggles[key]);
    });
  });
  const range = $('#fpsRange');
  range.addEventListener('input', () => {
    state.fps = Number(range.value);
    $('#fpsLabel').textContent = state.fps;
    range.style.setProperty('--p', `${(state.fps - 30) / 114 * 100}%`);
  });
  $('[data-apply]').addEventListener('click', () => {
    toast('Profil appliqué · annulable');
    addMessage('bot', `Profil appliqué à <b>${g.title}</b> : DLSS ${state.toggles.dlss ? 'on' : 'off'}, Frame Gen ${state.toggles.fg ? 'on' : 'off'}, cap ${state.fps} FPS.`);
  });
}

/* ---------------- AI ---------------- */
function addMessage(role, html) {
  const wrap = document.createElement('div');
  wrap.className = `msg ${role}`;
  wrap.innerHTML = html;
  $('#aiMessages').appendChild(wrap);
  $('#aiMessages').scrollTop = $('#aiMessages').scrollHeight;
}

const AI_WELCOME = `Salut <b>Uan</b> 👋<br>J'ai détecté <b>RTX 2000 Ada Laptop · 8 Go</b> et <b>32 Go de RAM</b>. Ce jeu est à la limite de la VRAM — je peux te proposer un profil prudent.`;

let aiBound = false;
function initAI() {
  if (aiBound) return;
  aiBound = true;
  addMessage('bot', AI_WELCOME);
  const quick = ['Analyser', 'Profil 8 Go', 'Expliquer un crash'];
  $('#aiQuick').innerHTML = quick.map(q => `<button class="q-btn" data-quick="${q}">${q}</button>`).join('');

  $('#aiQuick').addEventListener('click', e => {
    const btn = e.target.closest('[data-quick]');
    if (!btn) return;
    const q = btn.dataset.quick;
    if (q === 'Analyser') {
      addMessage('user', 'Analyse ma configuration pour ce jeu.');
      setTimeout(() => addMessage('bot', `Analyse :<br>• GPU : RTX 2000 Ada Laptop, <b>8 Go</b><br>• RAM : 32 Go (minimum requis)<br>• Page file : à activer<br>• Frame Gen : <b>déconseillée</b> sous 10 Go<br><br>Recommandation : <b>Series S, DLSS Performance, cap 30 FPS</b>.`), 350);
    } else if (q === 'Profil 8 Go') {
      addMessage('user', 'Applique le profil 8 Go.');
      setTimeout(() => addMessage('bot', `Voici le diff proposé :<div class="diff"><div class="minus">− Series X 2560×1440</div><div class="plus">+ Series S 1280×720</div><div class="minus">− DLSS Qualité</div><div class="plus">+ DLSS Performance</div><div class="minus">− Frame Generation ON</div><div class="plus">+ Frame Generation OFF</div><div class="minus">− Cap 60 FPS</div><div class="plus">+ Cap 30 FPS</div></div><div class="m-actions"><button class="m-btn go" data-apply-diff>Appliquer</button><button class="m-btn" data-toast="Proposition annulée">Annuler</button></div>`), 400);
    } else {
      addMessage('user', 'Explique un crash au lancement.');
      setTimeout(() => addMessage('bot', `Causes fréquentes :<br>1. <b>VRAM saturée</b> → baisse la résolution.<br>2. <b>Page file désactivé</b> → active-le.<br>3. <b>Shader manquant</b> → premier lancement lent, c'est normal.<br>4. <b>Mauvais GPU</b> → force la NVIDIA avec VICTORY_ADAPTER.`), 350);
    }
  });

  $('#aiMessages').addEventListener('click', e => {
    if (e.target.closest('[data-apply-diff]')) {
      state.toggles.dlss = true;
      state.toggles.fg = false;
      state.fps = 30;
      renderDetail();
      toast('Profil 8 Go appliqué · annulable');
      addMessage('bot', 'C’est appliqué. Le jeu redémarrera en Series S / DLSS Performance / 30 FPS.');
    }
  });

  $('#aiForm').addEventListener('submit', e => {
    e.preventDefault();
    const input = $('#aiInput');
    const text = input.value.trim();
    if (!text) return;
    addMessage('user', escapeHtml(text));
    input.value = '';
    setTimeout(() => {
      const t = text.toLowerCase();
      if (t.includes('vram') || t.includes('mémoire') || t.includes('memoire')) {
        addMessage('bot', `Sur 8 Go, la priorité est de <b>baisser la résolution interne</b> et de couper la frame generation. Le profil 8 Go le fait en un clic.`);
      } else if (t.includes('dlss')) {
        addMessage('bot', `DLSS Performance rend en 960×540 puis upscale en 1080p. C’est le meilleur compromis vitesse/qualité sur ta carte.`);
      } else if (t.includes('crash') || t.includes('plante')) {
        addMessage('bot', `Envoie-moi les 40 dernières lignes du log et je te donne la cause probable, avec un diff de réglages à appliquer.`);
      } else {
        addMessage('bot', `Compris. Je peux analyser le jeu sélectionné, proposer un profil, ou expliquer un crash. Que veux-tu faire ?`);
      }
    }, 380);
  });

  $('#aiClear').addEventListener('click', () => {
    $('#aiMessages').innerHTML = '';
    addMessage('bot', AI_WELCOME);
  });
}

function escapeHtml(s) {
  return s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

/* ---------------- Toast ---------------- */
let toastTimer;
function toast(message) {
  const el = $('#toast');
  el.textContent = message;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
}

/* ---------------- Global events ---------------- */
function bindGlobal() {
  document.addEventListener('click', e => {
    const card = e.target.closest('.game-card, .poster');
    if (card) {
      state.selected = card.dataset.id;
      renderGameList();
      renderHero();
      renderDetail();
      return;
    }
    const filter = e.target.closest('[data-filter]');
    if (filter) {
      state.filter = filter.dataset.filter;
      renderFilters();
      renderGameList();
      return;
    }
    const top = e.target.closest('[data-top]');
    if (top) {
      $$('.top-chip').forEach(c => c.classList.remove('active'));
      top.classList.add('active');
      toast(`${top.dataset.top} — à venir`);
      return;
    }
    const rail = e.target.closest('[data-rail]');
    if (rail) {
      if (rail.dataset.rail === 'library') {
        $$('.rail-btn').forEach(b => b.classList.remove('active'));
        rail.classList.add('active');
      } else {
        toast(`${rail.title} — à venir`);
      }
      return;
    }
    const play = e.target.closest('[data-play]');
    if (play) {
      const g = state.games.find(x => x.id === play.dataset.play);
      toast(`Lancement de ${g.title} via ${g.runner}…`);
      addMessage('bot', `Je lance <b>${g.title}</b> avec <b>${g.runner}</b>. Je surveille les logs et la VRAM.`);
      return;
    }
    const fav = e.target.closest('[data-fav]');
    if (fav) {
      const g = state.games.find(x => x.id === fav.dataset.fav);
      g.favorite = !g.favorite;
      renderHero();
      toast(g.favorite ? `${g.title} ajouté aux favoris` : `${g.title} retiré des favoris`);
      return;
    }
    const toastBtn = e.target.closest('[data-toast]');
    if (toastBtn) {
      toast(toastBtn.dataset.toast);
      return;
    }
  });

  $('#searchInput').addEventListener('input', e => {
    state.query = e.target.value.trim().toLowerCase();
    renderGameList();
  });

  $('#syncBtn').addEventListener('click', () => toast('Bibliothèque synchronisée · 12 jeux'));
  $('#expandBtn').addEventListener('click', () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => toast('Plein écran indisponible ici'));
    } else {
      document.exitFullscreen?.();
    }
  });
}

/* ---------------- Boot ---------------- */
renderRail();
renderFilters();
renderGameList();
renderHero();
renderRows();
renderDetail();
initAI();
bindGlobal();
