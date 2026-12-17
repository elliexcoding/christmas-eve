import assert from 'node:assert/strict'
import test from 'node:test'
import { hidingPlaces } from '../src/hidingPlaces.ts'

test('the first hiding place uses a larger elf', () => {
  for (const roll of [0, 0.25, 0.5, 0.75, 0.999]) {
    const next = hidingPlaces(() => roll)
    assert.ok(next().size >= 0.9)
  }
})

test('all twelve places appear before reuse, without repeats across cycles', () => {
  let turn = 0
  const next = hidingPlaces(() => (turn++ < 12 ? 0.999 : 0))
  let previous
  for (let i = 0; i < 3; i++) {
    const seen = new Set()
    for (let j = 0; j < 12; j++) {
      const place = next()
      const eyes = place.eyes.join(',')
      assert.notEqual(eyes, previous)
      assert.ok(!seen.has(eyes))
      assert.ok(place.hint.trim())
      seen.add(eyes)
      previous = eyes
    }
  }
})
