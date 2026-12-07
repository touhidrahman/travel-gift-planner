import test from 'node:test'
import assert from 'node:assert/strict'
import { assignGift, unassignGift } from './gifts.js'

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
