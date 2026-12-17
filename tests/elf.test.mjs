import assert from 'node:assert/strict'
import test from 'node:test'
import { hidingPlaces, places } from '../src/hidingPlaces.ts'

test('the first hiding place uses a larger elf', () => {
  for (const roll of [0, 0.25, 0.5, 0.75, 0.999]) {
    const next = hidingPlaces(() => roll)
    assert.ok(next().size >= 0.9)
  }
})

test('all hiding places appear before reuse, without repeats across cycles', () => {
  let turn = 0
  const next = hidingPlaces(() => (turn++ < places.length ? 0.999 : 0))
  let previous
  for (let i = 0; i < 3; i++) {
    const seen = new Set()
    for (let j = 0; j < places.length; j++) {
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

test('the rug has separate hiding places for the book and the horse', () => {
  const rug = places.filter(({ eyes }) => eyes[2] > 2.8)
  assert.ok(rug.some(({ hint }) => hint.includes('pony')))
  assert.ok(rug.some(({ hint }) => hint.includes('Once upon')))
})
