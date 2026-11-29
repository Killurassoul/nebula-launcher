/**
 * Xbox Series compatibility builds.
 *
 * One entry per public project. Numbers come from the published test reports
 * quoted in `source`; they are not measurements made by Nebula. Keep this file
 * honest: no invented build, no invented score.
 *
 * `id` matches the bundled adapter id in `src-tauri/adapters`.
 */

export type GpuVendor = 'nvidia' | 'amd' | 'any'
export type Stability = 'stable' | 'rare' | 'sometimes' | 'unknown' | 'unstable'

export interface Build {
  id: string
  name: string
  repo: string
  vendor: GpuVendor
  /** Public compatibility score, 0–100. */
  compatibility: number
  /** Measured frames per second, without frame generation. 0 = not reachable. */
  fps: number
  stability: Stability
  features: { dlss: boolean; frameGen: boolean; rayTracing: boolean }
  /** VRAM the build was validated with. */
  minVramGb: number
  /** Independently tested (not only self-reported). */
  verified: boolean
  supports: string
  note: string
  source: string
}

export const BUILDS: Build[] = [
  {
    id: 'xbox-victory',
    name: 'VIctory-NVIDIA',
    repo: 'trustno1-coder/VIctory-NVIDIA',
    vendor: 'nvidia',
    compatibility: 90,
    fps: 20,
    stability: 'stable',
    features: { dlss: true, frameGen: true, rayTracing: false },
    minVramGb: 8,
    verified: true,
    supports: 'GTA VI',
    note: 'La lumière réaliste casse l’image : laisse-la coupée.',
    source: 'PortWatch, 2026-11-27',
  },
  {
    id: 'dexnom-victory',
    name: 'DexNom (AMD)',
    repo: 'DexNom/VIctory',
    vendor: 'amd',
    compatibility: 77.4,
    fps: 3,
    stability: 'rare',
    features: { dlss: false, frameGen: false, rayTracing: true },
    minVramGb: 16,
    verified: true,
    supports: 'GTA VI',
    note: 'Meilleure image du lot, mais très lent : pensé pour les Radeon récentes.',
    source: 'PortWatch, 2026-11-25',
  },
  {
    id: 'kelvaroq',
    name: 'Kelvaroq',
    repo: 'stellarr-studio/kelvaroq',
    vendor: 'nvidia',
    compatibility: 68.8,
    fps: 10,
    stability: 'rare',
    features: { dlss: false, frameGen: false, rayTracing: false },
    minVramGb: 8,
    verified: false,
    supports: 'GTA VI',
    note: 'Prologue jouable, mais il manque des images et des effets.',
    source: 'Rapport du projet + playtest externe, 2026-11-26',
  },
  {
    id: 'vitoriabr',
    name: 'VItoriaBr',
    repo: 'uiliannn/VItoriaBr',
    vendor: 'nvidia',
    compatibility: 59.6,
    fps: 4,
    stability: 'sometimes',
    features: { dlss: false, frameGen: false, rayTracing: false },
    minVramGb: 8,
    verified: false,
    supports: 'GTA VI',
    note: 'Avance jusqu’à la première mission, rendu cassé.',
    source: 'Diffusion du projet, 2026-11-25',
  },
  {
    id: 'victory-fork',
    name: 'victory-fork',
    repo: 'fxceless/victory-fork',
    vendor: 'nvidia',
    compatibility: 59.8,
    fps: 8,
    stability: 'unstable',
    features: { dlss: false, frameGen: false, rayTracing: true },
    minVramGb: 8,
    verified: false,
    supports: 'GTA VI',
    note: 'Reparti de VIctory-NVIDIA le 27/11, avec son propre ray tracing allumé par défaut. Mesuré sur RTX 4070 en 1080p : ~15 images/s, ~8 quand la scène se charge. 25 min sans plantage avec le RT coupé.',
    source: 'README du projet, 2026-11-28',
  },
  {
    id: 'marvisak-victory',
    name: 'VIctory (Marvisak)',
    repo: 'Marvisak/VIctory',
    vendor: 'amd',
    compatibility: 50.3,
    fps: 1,
    stability: 'unstable',
    features: { dlss: false, frameGen: false, rayTracing: false },
    minVramGb: 8,
    verified: false,
    supports: 'GTA VI',
    note: 'Encore instable : environ 1 image par seconde.',
    source: 'Auto-déclaré, 2026-11-26',
  },
  {
    id: 'xcl',
    name: 'XCL',
    repo: 'xcl-dev/xcl',
    vendor: 'any',
    compatibility: 35,
    fps: 0,
    stability: 'unknown',
    features: { dlss: false, frameGen: false, rayTracing: false },
    minVramGb: 8,
    verified: false,
    supports: 'Tous les jeux Xbox Series',
    note: 'Reste au menu pour beaucoup de jeux : à essayer seulement en dernier.',
    source: 'Auto-déclaré, 2026-11-24',
  },
]
