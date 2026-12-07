import test from 'node:test'
import assert from 'node:assert/strict'
import { assignGift, parseGiftCenter, unassignGift } from './gifts.js'

function makeState() {
  return {
    gifts: [{ id: 'g1', name: 'Chocolate', quantity: 3, weight: '400 g', note: 'Dark' }],
    people: [{ id: 'p1', name: 'Alice', assignments: [] }],
  }
}

test('assigning decrements quantity and adds a gift pill', () => {
  const state = makeState()
  assignGift(state, 'p1', 'g1')
  assert.equal(state.gifts[0].quantity, 2)
  assert.equal(state.people[0].assignments.length, 1)
  assert.equal(state.people[0].assignments[0].name, 'Chocolate')
})

test('assigning the last unit removes the gift card', () => {
  const state = makeState()
  state.gifts[0].quantity = 1
  assignGift(state, 'p1', 'g1')
  assert.equal(state.gifts.length, 0)
  assert.equal(state.people[0].assignments.length, 1)
})

test('unassigning returns a unit to the existing gift card', () => {
  const state = makeState()
  assignGift(state, 'p1', 'g1')
  unassignGift(state, 'p1', state.people[0].assignments[0].id)
  assert.equal(state.gifts[0].quantity, 3)
  assert.equal(state.people[0].assignments.length, 0)
})

test('unassigning recreates a gift card that had disappeared', () => {
  const state = makeState()
  state.gifts[0].quantity = 1
  assignGift(state, 'p1', 'g1')
  unassignGift(state, 'p1', state.people[0].assignments[0].id)
  assert.equal(state.gifts.length, 1)
  assert.deepEqual(
    { name: state.gifts[0].name, quantity: state.gifts[0].quantity, weight: state.gifts[0].weight },
    { name: 'Chocolate', quantity: 1, weight: '400 g' },
  )
})

test('unknown drops are ignored', () => {
  const state = makeState()
  assignGift(state, 'p1', 'missing')
  assignGift(state, 'missing', 'g1')
  unassignGift(state, 'p1', 'missing')
  assert.equal(state.gifts[0].quantity, 3)
  assert.equal(state.people[0].assignments.length, 0)
})

test('imports valid data and fills in optional text fields', () => {
  const result = parseGiftCenter(
    JSON.stringify({
      gifts: [{ id: 'g1', name: 'Mug', quantity: 2 }],
      people: [
        {
          id: 'p1',
          name: 'Alice',
          assignments: [{ id: 'a1', giftId: 'g2', name: 'Tea' }],
        },
      ],
    }),
  )

  assert.equal(result.error, undefined)
  assert.deepEqual(result.data.gifts[0], { id: 'g1', name: 'Mug', quantity: 2, weight: '', note: '' })
  assert.deepEqual(result.data.people[0].assignments[0], {
    id: 'a1',
    giftId: 'g2',
    name: 'Tea',
    weight: '',
    note: '',
  })
})

test('rejects malformed imports', () => {
  assert.equal(parseGiftCenter('{nope').error, 'That is not valid JSON.')
  assert.match(parseGiftCenter('{"gifts": []}').error, /"gifts" and "people"/)
  assert.match(
    parseGiftCenter(JSON.stringify({ gifts: [{ id: 'g1', name: 'Mug', quantity: 0 }], people: [] })).error,
    /whole-number quantity/,
  )
  assert.match(
    parseGiftCenter(
      JSON.stringify({
        gifts: [
          { id: 'g1', name: 'Mug', quantity: 1 },
          { id: 'g1', name: 'Cup', quantity: 1 },
        ],
        people: [],
      }),
    ).error,
    /Gift ids must be unique/,
  )
})
