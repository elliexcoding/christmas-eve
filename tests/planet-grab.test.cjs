const test = require('node:test')
const assert = require('node:assert/strict')
const { readFileSync } = require('node:fs')
const { join } = require('node:path')
const { runInThisContext } = require('node:vm')

// Run the same plain script used by the offline HTML game.
const html = readFileSync(join(__dirname, '../public/planet-grab.html'), 'utf8')
const source = html.match(/<script id="game-rules">([\s\S]*?)<\/script>/)[1]
const { createGame, play, trivia, createDeck, createSpaceDeck, drawQuestion, spaceTrivia } = runInThisContext(
  `(() => { ${source}\n return { createGame, play, trivia, createDeck, createSpaceDeck, drawQuestion, spaceTrivia } })()`,
  { filename: 'planet-grab.html' },
)

const names = ['Reindeer', 'Elves', 'Snowfolk', 'Penguins']
const visit = (game, cost, id = 'mars') => play(game, 'visit', { id, cost })

function reject(game, action, value) {
  const before = structuredClone(game)
  assert.equal(play(game, action, value), false)
  assert.deepEqual(game, before)
}

test('setup uses three rounds by default and validates names and limits', () => {
  assert.deepEqual(createGame([' Reindeer ', 'Elves']), {
    teams: names.slice(0, 2).map((name) => ({ name, stars: 0, claims: [] })),
    rounds: 3,
    round: 1,
    current: 0,
    phase: 'roll',
    roll: 0,
    remaining: 0,
    target: null,
  })
  for (const invalid of [null, [], ['A'], [...names, 'B'], [' ', 'B'], ['A', 3], Array(2)])
    assert.throws(() => createGame(invalid))
  for (const rounds of [1, 4, 2.5, '3', null]) assert.throws(() => createGame(names, rounds))
})

test('invalid die rolls, visits and wrong phases leave the game unchanged', () => {
  const game = createGame(names)
  for (const roll of [0, -1, 7, 1.5, '6', NaN, Infinity, null]) reject(game, 'roll', roll)
  reject(game, 'warp')
  reject(game, 'finish')
  reject(game, 'visit', { id: 'mars', cost: 1 })
  reject(game, 'answer', true)
  assert.ok(play(game, 'roll', 5))
  reject(game, 'roll', 1)
  reject(game, 'continue')
  for (const cost of [0, -1, 1.5, 4, 5, 6, 7, '1', NaN]) reject(game, 'visit', { id: 'venus', cost })
  for (const value of [null, {}, { id: ' ', cost: 1 }, { id: 9, cost: 2 }]) reject(game, 'visit', value)
  assert.ok(visit(game, 3))
  reject(game, 'finish')
  reject(game, 'continue')
  reject(game, 'visit', { id: 'mars', cost: 2 })
  for (const answer of [1, 'yes', undefined, null]) reject(game, 'answer', answer)
  assert.ok(play(game, 'answer', true))
  reject(game, 'answer', true)
  reject(game, 'finish')
  assert.ok(play(game, 'continue'))
  reject(game, 'visit', { id: 'saturn', cost: 3 })
  assert.ok(play(game, 'finish'))
  assert.deepEqual([game.current, game.remaining, game.roll, game.phase], [1, 0, 0, 'roll'])
})

test('a six buys one secret attempt and locks its cost at the time of purchase', () => {
  const game = createGame(names)
  assert.ok(play(game, 'roll', 6))
  const target = { id: 'secret', cost: 6 }
  assert.ok(play(game, 'visit', target))
  target.cost = 9
  assert.equal(game.remaining, 0)
  assert.ok(play(game, 'answer', true))
  assert.equal(game.phase, 'result')
  assert.deepEqual(game.target, { id: 'secret', cost: 6 })
  assert.deepEqual(game.teams[0], { name: 'Reindeer', stars: 6, claims: ['secret'] })
  assert.ok(play(game, 'continue'))
  assert.equal(game.current, 1)
  assert.equal(game.target, null)
})

test('a split six supports missed attempts and repeated claims', () => {
  const game = createGame(names)
  play(game, 'roll', 6)
  for (const [cost, success, left] of [
    [2, true, 4],
    [1, false, 3],
    [2, true, 1],
    [1, false, 0],
  ]) {
    assert.ok(visit(game, cost, cost === 1 ? 'saturn' : 'mars'))
    assert.ok(play(game, 'answer', success))
    assert.equal(game.remaining, left)
    assert.equal(game.roll, 6)
    assert.ok(play(game, 'continue'))
    assert.equal(game.target, null)
    assert.equal(game.phase, left ? 'choose' : 'roll')
  }
  assert.deepEqual(game.teams[0], { name: 'Reindeer', stars: 4, claims: ['mars', 'mars'] })
  assert.equal(game.teams[1].stars, 0)
})

for (const count of [2, 3, 4])
  for (const rounds of [2, 3]) {
    test(`${count} teams complete ${rounds} rounds in order without an extra turn`, () => {
      const game = createGame(names.slice(0, count), rounds)
      for (let round = 1; round <= rounds; round++) {
        for (let current = 0; current < count; current++) {
          assert.deepEqual([game.round, game.current, game.phase], [round, current, 'roll'])
          assert.ok(play(game, 'roll', 6))
          for (let n = 0; n < 6; n++) {
            assert.ok(visit(game, 1))
            assert.ok(play(game, 'answer', true))
            assert.ok(play(game, 'continue'))
          }
        }
      }
      assert.deepEqual(
        [game.phase, game.round, game.current, game.remaining, game.roll, game.target],
        ['end', rounds, count - 1, 0, 0, null],
      )
      for (const team of game.teams) {
        assert.equal(team.stars, 6 * rounds)
        assert.equal(team.claims.length, 6 * rounds)
      }
      reject(game, 'roll', 2)
      reject(game, 'finish')
      reject(game, 'continue')
    })
  }

test('a complete game can also end with every team passing', () => {
  const game = createGame(names.slice(0, 2), 2)
  for (const roll of [1, 2, 3, 4]) {
    assert.ok(play(game, 'roll', roll))
    assert.ok(play(game, 'finish'))
  }
  assert.equal(game.phase, 'end')
  assert.ok(game.teams.every((team) => team.stars === 0 && team.claims.length === 0))
})

test('setup offers three distinct levels with no repeated prompts', () => {
  assert.deepEqual(Object.keys(trivia), ['Beginner', 'Medium', 'Hard'])
  const prompts = { en: new Set(), ja: new Set() }
  for (const levels of Object.values(trivia)) {
    for (const question of Object.values(levels).flat()) {
      assert.ok(question.en && question.ja)
      assert.match(question.ja[0], /[ぁ-んァ-ヶ一-龠]/u, question.en[0])
      for (const language of ['en', 'ja']) {
        const [prompt, ...options] = question[language]
        const key = prompt.trim().toLowerCase()
        assert.ok(key && !prompts[language].has(key), prompt)
        prompts[language].add(key)
        assert.equal(options.length, 3, prompt)
        assert.equal(new Set(options).size, 3, prompt)
        assert.ok(options.every((option) => option.trim()), prompt)
      }
    }
  }
  for (const invalid of ['', 'Easy', undefined, 'constructor']) {
    assert.throws(() => createDeck(invalid), RangeError)
  }
})

for (const difficulty of ['Beginner', 'Medium', 'Hard']) {
  test(`${difficulty} only draws from its own questions and replenishes them on replay`, () => {
    const deck = createDeck(difficulty)
    assert.deepEqual(Object.keys(deck), ['1', '2', '3', '6'])
    for (const cost of [1, 2, 3, 6]) {
      const pool = trivia[difficulty][cost]
      // Four teams can each roll a six in all three rounds.
      const attempts = 4 * 3 * Math.floor(6 / cost)
      assert.ok(deck[cost].length >= attempts)
      assert.deepEqual(new Set(deck[cost]), new Set(pool))
      const drawn = new Set()
      for (let i = 0; i < attempts; i++) drawn.add(deck[cost].pop())
      assert.equal(drawn.size, attempts)
      assert.deepEqual(new Set(createDeck(difficulty)[cost]), new Set([...drawn, ...deck[cost]]))
    }
  })
}

for (const difficulty of Object.keys(trivia)) {
  test(`${difficulty} has enough bilingual space cards for every Japanese turn`, () => {
    const deck = createDeck(difficulty)
    const space = createSpaceDeck(difficulty)
    const seen = { en: new Set(), ja: new Set() }
    for (const cost of [1, 2, 3, 6]) {
      const astronomy = [
        ...trivia[difficulty][cost].filter((card) => card.space),
        ...spaceTrivia[difficulty][cost],
      ]
      assert.deepEqual(new Set(space[cost].slice(-astronomy.length)), new Set(astronomy))
      assert.ok(space[cost].length >= 12 * Math.floor(6 / cost))
      while (space[cost].length) {
        const card = drawQuestion(deck, space, cost, 'ja')
        assert.ok(!deck[cost].includes(card))
        for (const language of ['en', 'ja']) {
          const [prompt, ...options] = card[language]
          assert.ok(prompt.trim() && !seen[language].has(prompt), prompt)
          seen[language].add(prompt)
          assert.equal(options.length, 3)
          assert.equal(new Set(options).size, 3, prompt)
          assert.ok(options.every((option) => option.trim()))
        }
      }
    }
  })
}

test('a shared space question drawn in English cannot repeat in Japanese', () => {
  const deck = createDeck('Beginner')
  const space = createSpaceDeck('Beginner')
  const shared = deck[1].find((card) => card.space)
  assert.ok(space[1].includes(shared))
  while (drawQuestion(deck, space, 1, 'en') !== shared) assert.ok(deck[1].length)
  assert.ok(!space[1].includes(shared))
})
