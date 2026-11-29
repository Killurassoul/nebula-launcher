/**
 * Build recommender.
 *
 * A small, explainable linear model — not a neural network. Each build is
 * scored on five features, then penalised when the build does not fit the
 * graphics card. The weights and the reference performance were set from the
 * published test data in `data/builds.ts`, so every score can be traced back to
 * a reason shown to the user.
 *
 * Deliberately dependency-free and pure: the same function powers the UI and
 * `scripts/recommend.test.ts`.
 */

import type { Hardware } from '../types'
import type { Build, GpuVendor } from '../data/builds'

export const MODEL_VERSION = '1.0.0'

/** 20 images/s is the best result published by any build, used as reference. */
const REFERENCE_FPS = 20

const WEIGHTS = {
  vendor: 0.3,
  speed: 0.24,
  compatibility: 0.24,
  stability: 0.12,
  evidence: 0.1,
}

const STABILITY_SCORE: Record<Build['stability'], number> = {
  stable: 1,
  rare: 0.85,
  sometimes: 0.6,
  unknown: 0.5,
  unstable: 0.3,
}

const MISMATCH_FACTOR = 0.22
const GENERIC_VENDOR_SCORE = 0.85

export interface ScoredBuild {
  build: Build
  score: number
  reasons: string[]
  warnings: string[]
}

const VENDOR_LABEL: Record<GpuVendor, string> = {
  nvidia: 'NVIDIA',
  amd: 'AMD',
  any: 'NVIDIA ou AMD',
}

export function gpuVendor(gpu: string): GpuVendor {
  const name = gpu.toLowerCase()
  if (/nvidia|geforce|rtx|gtx|quadro/.test(name)) return 'nvidia'
  if (/amd|radeon|rx ?\d/.test(name)) return 'amd'
  return 'any'
}

export function scoreBuild(build: Build, hardware: Hardware): ScoredBuild {
  const vendor = gpuVendor(hardware.gpu)
  const reasons: string[] = []
  const warnings: string[] = []

  let vendorScore = GENERIC_VENDOR_SCORE
  if (build.vendor === 'any') {
    reasons.push('Ce build accepte les cartes NVIDIA et AMD.')
  } else if (vendor === 'any') {
    // We cannot confirm the match, so we cannot give the build full credit.
    vendorScore = 0.6
    warnings.push('Carte graphique non reconnue : le modèle ne peut pas vérifier la compatibilité.')
  } else if (build.vendor === vendor) {
    vendorScore = 1
    reasons.push(`Ton PC a une carte ${VENDOR_LABEL[vendor]}, comme ce build.`)
  } else {
    vendorScore = 0.05
    warnings.push(`Build prévu pour ${VENDOR_LABEL[build.vendor]} : il risque de ne pas démarrer sur ton PC.`)
  }

  const speed = Math.min(build.fps / REFERENCE_FPS, 1)
  if (build.fps >= 15) {
    reasons.push(`Environ ${build.fps} images par seconde chez les testeurs.`)
  } else if (build.fps > 0) {
    warnings.push(`Seulement environ ${build.fps} images par seconde : très lent.`)
  } else {
    warnings.push('Pas encore jouable : ce build s’arrête au menu.')
  }

  const compatibility = build.compatibility / 100
  reasons.push(`${build.compatibility}% de compatibilité d’après les tests publics.`)

  const stability = STABILITY_SCORE[build.stability]
  if (build.stability === 'stable') reasons.push('Aucun plantage signalé.')
  else if (build.stability === 'unstable') warnings.push('Build instable : plantages probables.')
  else if (build.stability === 'sometimes') warnings.push('Quelques plantages signalés.')
  else if (build.stability === 'unknown') warnings.push('Stabilité encore inconnue.')

  const evidence = build.verified ? 1 : 0.9
  if (build.verified) reasons.push('Vérifié par une source indépendante.')

  let vramFit = 1
  if (hardware.vramGb > 0 && hardware.vramGb < build.minVramGb) {
    vramFit = 0.7
    warnings.push(`${build.minVramGb} Go de mémoire graphique conseillés, ton PC en a ${hardware.vramGb}.`)
  }
  if (hardware.vramGb > 0 && hardware.vramGb <= 8 && build.features.frameGen) {
    warnings.push('« Doubler les images » demande une RTX 40 et beaucoup de mémoire : laisse-le coupé.')
  }

  warnings.push(build.note)

  let raw =
    100 *
    (WEIGHTS.vendor * vendorScore +
      WEIGHTS.speed * speed +
      WEIGHTS.compatibility * compatibility +
      WEIGHTS.stability * stability +
      WEIGHTS.evidence * evidence)

  raw *= vramFit
  if (build.vendor !== 'any' && vendor !== 'any' && build.vendor !== vendor) {
    raw *= MISMATCH_FACTOR
  }

  const score = Math.round(Math.max(0, Math.min(100, raw)))

  return { build, score, reasons, warnings: Array.from(new Set(warnings.filter(Boolean))) }
}

export function recommendBuilds(hardware: Hardware, builds: Build[]): ScoredBuild[] {
  return builds.map(build => scoreBuild(build, hardware)).sort((a, b) => b.score - a.score)
}

export function bestBuild(hardware: Hardware, builds: Build[]): ScoredBuild | null {
  return recommendBuilds(hardware, builds)[0] ?? null
}
