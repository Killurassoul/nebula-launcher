import type { Game, Hardware, Runner } from '../types'
import { GENERATED_RUNNERS } from './runners.generated'

export const GAMES: Game[] = [
  {
    id: 'forza', title: 'Forza Horizon 5', platform: 'Xbox', genre: 'Course', year: 2021, score: 9.2,
    c1: '#7c3aed', c2: '#ec4899', mark: 'FH5', tagline: 'Le Mexique à pleine vitesse, entre volcans, jungle et tempêtes de sable.',
    desc: 'Open world racing', runner: 'VIctory-NVIDIA', res: '2560×1440', dlss: true, dlssMode: 'Qualité',
    fg: false, rt: false, fps: 30, playtime: '12 h 40', progress: 68, installed: true, favorite: true,
  },
  {
    id: 'elden', title: 'Elden Ring', platform: 'PC', genre: 'Action-RPG', year: 2022, score: 9.6,
    c1: '#b45309', c2: '#facc15', mark: 'ER', tagline: "L'Entre-terre vous attend. Mourrez, apprenez, triomphez.",
    desc: 'Open world souls-like', runner: 'Steam', res: '2560×1440', dlss: true, dlssMode: 'Qualité',
    fg: false, rt: true, fps: 60, playtime: '48 h 12', progress: 41, installed: true, favorite: true,
  },
  {
    id: 'gta', title: 'GTA V', platform: 'PC', genre: 'Action', year: 2013, score: 9.4,
    c1: '#065f46', c2: '#84cc16', mark: 'GTA', tagline: 'Los Santos, trois criminels, une ville entière à conquérir.',
    desc: 'Open world action', runner: 'Steam', res: '1920×1080', dlss: false, dlssMode: '—',
    fg: false, rt: false, fps: 60, playtime: '120 h', progress: 92, installed: true, favorite: false,
  },
  {
    id: 'rdr2', title: 'Red Dead Redemption 2', platform: 'PC', genre: 'Aventure', year: 2018, score: 9.7,
    c1: '#7f1d1d', c2: '#f59e0b', mark: 'RDR', tagline: "L'Ouest sauvage à son crépuscule. Une dernière cavalcade.",
    desc: 'Open world western', runner: 'Steam', res: '2560×1440', dlss: true, dlssMode: 'Équilibré',
    fg: false, rt: false, fps: 60, playtime: '63 h 05', progress: 55, installed: true, favorite: true,
  },
  {
    id: 'cod', title: 'Call of Duty: MW III', platform: 'PC', genre: 'FPS', year: 2023, score: 8.1,
    c1: '#1e3a8a', c2: '#38bdf8', mark: 'COD', tagline: 'Le champ de bataille moderne, plus rapide que jamais.',
    desc: 'First-person shooter', runner: 'Battle.net', res: '1920×1080', dlss: true, dlssMode: 'Performance',
    fg: true, rt: false, fps: 120, playtime: '22 h 30', progress: 30, installed: true, favorite: false,
  },
  {
    id: 'seiya', title: 'Saint Seiya: Soldiers’ Soul', platform: 'PS3', genre: 'Combat', year: 2015, score: 8.3,
    c1: '#0e7490', c2: '#22d3ee', mark: 'SS', tagline: 'Les Chevaliers de Bronze rallument leur Cosmos.',
    desc: 'Fighting', runner: 'RPCS3', res: '1920×1080', dlss: false, dlssMode: '—',
    fg: false, rt: false, fps: 60, playtime: '6 h 10', progress: 22, installed: true, favorite: false,
  },
  {
    id: 'zelda', title: 'Zelda: Tears of the Kingdom', platform: 'Switch', genre: 'Aventure', year: 2023, score: 9.8,
    c1: '#166534', c2: '#a3e635', mark: 'TotK', tagline: 'Le ciel, la terre et les profondeurs d’Hyrule.',
    desc: 'Open world adventure', runner: 'Ryujinx', res: '1920×1080', dlss: false, dlssMode: '—',
    fg: false, rt: false, fps: 30, playtime: '31 h 20', progress: 37, installed: true, favorite: true,
  },
  {
    id: 'mario', title: 'Mario Kart 8 Deluxe', platform: 'Switch', genre: 'Course', year: 2017, score: 9.5,
    c1: '#b91c1c', c2: '#fbbf24', mark: 'MK8', tagline: 'Tout le monde sur la ligne de départ.',
    desc: 'Kart racing', runner: 'Ryujinx', res: '1920×1080', dlss: false, dlssMode: '—',
    fg: false, rt: false, fps: 60, playtime: '18 h 45', progress: 60, installed: true, favorite: false,
  },
  {
    id: 'gow', title: 'God of War III', platform: 'PS3', genre: 'Action', year: 2010, score: 9.3,
    c1: '#7c2d12', c2: '#f97316', mark: 'GoW', tagline: 'Kratos gravit l’Olympe pour achever sa vengeance.',
    desc: 'Action-adventure', runner: 'RPCS3', res: '1920×1080', dlss: false, dlssMode: '—',
    fg: false, rt: false, fps: 60, playtime: '9 h 55', progress: 48, installed: true, favorite: false,
  },
  {
    id: 'shadow', title: 'Shadow of the Colossus', platform: 'PS2', genre: 'Aventure', year: 2005, score: 9.1,
    c1: '#1e293b', c2: '#94a3b8', mark: 'SotC', tagline: 'Seize colosses. Une seule loi : les abattre.',
    desc: 'Action-adventure', runner: 'PCSX2', res: '1920×1080', dlss: false, dlssMode: '—',
    fg: false, rt: false, fps: 60, playtime: '4 h 20', progress: 15, installed: true, favorite: false,
  },
  {
    id: 'hades', title: 'Hades', platform: 'PC', genre: 'Roguelike', year: 2020, score: 9.4,
    c1: '#9d174d', c2: '#fb7185', mark: 'H', tagline: 'S’échapper des Enfers, une run après l’autre.',
    desc: 'Roguelike action', runner: 'Steam', res: '2560×1440', dlss: false, dlssMode: '—',
    fg: false, rt: false, fps: 120, playtime: '27 h 00', progress: 73, installed: true, favorite: true,
  },
  {
    id: 'cyber', title: 'Cyberpunk 2077', platform: 'PC', genre: 'RPG', year: 2020, score: 9.0,
    c1: '#a21caf', c2: '#fde047', mark: 'CP', tagline: 'Night City ne pardonne pas. Devenez une légende.',
    desc: 'Open world RPG', runner: 'Steam', res: '2560×1440', dlss: true, dlssMode: 'Qualité',
    fg: true, rt: true, fps: 60, playtime: '35 h 12', progress: 44, installed: true, favorite: false,
  },
  {
    id: 'gta6', title: 'GTA VI', platform: 'Xbox Series', genre: 'Action', year: 2026, score: 0,
    c1: '#0f766e', c2: '#f472b6', mark: 'VI',
    tagline: 'Ajoute ton propre fichier : Nebula choisit le build le plus adapté à ton PC.',
    desc: 'Fichier à ajouter depuis ton dossier de jeux', runner: 'VIctory-NVIDIA', res: '1920×1080',
    dlss: false, dlssMode: '—', fg: false, rt: false, fps: 30, playtime: '—', progress: 0,
    installed: false, favorite: false,
  },
]

export const RUNNERS: Runner[] = GENERATED_RUNNERS

export const HARDWARE: Hardware = {
  gpu: 'NVIDIA RTX 2000 Ada Generation Laptop GPU',
  vramGb: 8,
  ramGb: 32,
  cpu: 'Intel Core Ultra 9',
  os: 'Windows 11 64-bit',
  driver: 'récent',
  pageFile: false,
  hags: true,
}
