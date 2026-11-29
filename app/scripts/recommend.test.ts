// Run with: pnpm check:model  (Node 24 runs TypeScript directly)
import test from 'node:test'
import assert from 'node:assert/strict'
import { BUILDS } from '../src/data/builds.ts'
import { bestBuild, gpuVendor, recommendBuilds, scoreBuild } from '../src/lib/recommend.ts'
import type { Hardware } from '../src/types.ts'

const laptop: Hardware = {
  gpu: 'NVIDIA RTX 2000 Ada Generation Laptop GPU',
  vramGb: 8,
  ramGb: 32,
  cpu: 'Intel Core Ultra 9 185H',
  os: 'Windows 11',
  driver: '621.40',
  pageFile: true,
  hags: true,
}

const radeon: Hardware = { ...laptop, gpu: 'AMD Radeon RX 7900 XTX', vramGb: 24 }
const unknown: Hardware = { ...laptop, gpu: 'Inconnu', vramGb: 0 }
const small: Hardware = { ...laptop, vramGb: 4 }

test('reads the graphics card brand from its name', () => {
  assert.equal(gpuVendor('NVIDIA GeForce RTX 4070'), 'nvidia')
  assert.equal(gpuVendor('AMD Radeon RX 6600'), 'amd')
  assert.equal(gpuVendor('Intel(R) Graphics'), 'any')
})

test('picks the NVIDIA build for an NVIDIA laptop', () => {
  const best = bestBuild(laptop, BUILDS)
  assert.ok(best)
  assert.equal(best.build.id, 'xbox-victory')
  assert.ok(best.score >= 90, `score ${best.score}`)
  assert.ok(best.reasons.some(reason => reason.includes('NVIDIA')))
})

test('picks an AMD build for a Radeon and warns about the NVIDIA one', () => {
  const best = bestBuild(radeon, BUILDS)
  assert.ok(best)
  assert.equal(best.build.vendor, 'amd')

  const nvidia = scoreBuild(BUILDS[0], radeon)
  assert.ok(nvidia.score < 40, `score ${nvidia.score}`)
  assert.ok(nvidia.warnings.some(warning => warning.includes('NVIDIA')))
})

test('ranks every build, best first, with bounded scores', () => {
  const ranked = recommendBuilds(laptop, BUILDS)
  assert.equal(ranked.length, BUILDS.length)
  for (let i = 0; i < ranked.length; i += 1) {
    assert.ok(ranked[i].score >= 0 && ranked[i].score <= 100)
    if (i > 0) assert.ok(ranked[i - 1].score >= ranked[i].score)
  }
})

test('explains a low-VRAM machine and lowers the score', () => {
  const with8 = scoreBuild(BUILDS[0], laptop)
  const with4 = scoreBuild(BUILDS[0], small)
  assert.ok(with4.score < with8.score, `${with4.score} vs ${with8.score}`)
  assert.ok(with4.warnings.some(warning => warning.includes('mémoire graphique')))
})

test('flags an unknown graphics card instead of pretending', () => {
  const best = bestBuild(unknown, BUILDS)
  assert.ok(best)
  const scored = scoreBuild(BUILDS[0], unknown)
  assert.ok(scored.warnings.some(warning => warning.includes('non reconnue')))
  assert.ok(scored.score < scoreBuild(BUILDS[0], laptop).score)
})

test('every build has a reason and a source', () => {
  for (const build of BUILDS) {
    assert.ok(build.note.length > 0, `${build.id} sans note`)
    assert.ok(build.source.length > 0, `${build.id} sans source`)
    assert.ok(build.compatibility > 0 && build.compatibility <= 100, `${build.id} compatibilité`)
  }
})
