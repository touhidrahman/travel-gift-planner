import test from 'node:test'
import assert from 'node:assert/strict'
import {
  assignGift,
  assignPersonToLuggage,
  deleteLuggage,
  deletePerson,
  hasDuplicateName,
  luggageWeight,
  luggagesWithGift,
  matchesName,
  parseGiftCenter,
  removeGift,
  sortGifts,
  sortLuggages,
  sortPeople,
  unassignGift,
  unassignPersonFromLuggage,
} from './gifts.js'

function makeState() {
  return {
    gifts: [{ id: 'g1', name: 'Chocolate', quantity: 3, weight: 0.4, note: 'Dark' }],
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

test('assigning the last unit keeps the gift card at zero for the assigned tab', () => {
  const state = makeState()
  state.gifts[0].quantity = 1
  assignGift(state, 'p1', 'g1')
  assert.equal(state.gifts.length, 1)
  assert.equal(state.gifts[0].quantity, 0)
  assert.equal(state.people[0].assignments.length, 1)
})

test('assigning a fully assigned gift does nothing', () => {
  const state = makeState()
  state.gifts[0].quantity = 0
  assignGift(state, 'p1', 'g1')
  assert.equal(state.people[0].assignments.length, 0)
  assert.equal(state.gifts[0].quantity, 0)
})

test('unassigning returns a unit to the existing gift card', () => {
  const state = makeState()
  assignGift(state, 'p1', 'g1')
  unassignGift(state, 'p1', state.people[0].assignments[0].id)
  assert.equal(state.gifts[0].quantity, 3)
  assert.equal(state.people[0].assignments.length, 0)
})

test('unassigning the last unit makes the gift available again', () => {
  const state = makeState()
  state.gifts[0].quantity = 1
  assignGift(state, 'p1', 'g1')
  unassignGift(state, 'p1', state.people[0].assignments[0].id)
  assert.equal(state.gifts.length, 1)
  assert.equal(state.gifts[0].quantity, 1)
  assert.equal(state.people[0].assignments.length, 0)
})

test('unassigning recreates a missing gift card', () => {
  const state = makeState()
  state.gifts[0].quantity = 1
  assignGift(state, 'p1', 'g1')
  state.gifts.length = 0
  unassignGift(state, 'p1', state.people[0].assignments[0].id)
  assert.equal(state.gifts.length, 1)
  assert.deepEqual(
    { name: state.gifts[0].name, quantity: state.gifts[0].quantity, weight: state.gifts[0].weight },
    { name: 'Chocolate', quantity: 1, weight: 0.4 },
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
  assert.deepEqual(result.data.gifts[0], { id: 'g1', name: 'Mug', quantity: 2, weight: 0, note: '' })
  assert.deepEqual(result.data.people[0].assignments[0], {
    id: 'a1',
    giftId: 'g2',
    name: 'Tea',
    weight: 0,
    note: '',
  })
  assert.deepEqual(result.data.luggages, [])
})

test('upgrades old text weights to kilograms on import', () => {
  const result = parseGiftCenter(
    JSON.stringify({
      gifts: [{ id: 'g1', name: 'Mug', quantity: 1, weight: '400 g' }],
      people: [],
    }),
  )
  assert.equal(result.data.gifts[0].weight, 0.4)
})

test('upgrades old saves with fully assigned gifts', () => {
  const result = parseGiftCenter(
    JSON.stringify({
      gifts: [],
      people: [
        {
          id: 'p1',
          name: 'Alice',
          assignments: [
            { id: 'a1', giftId: 'g1', name: 'Mug', weight: 1, note: 'Red' },
            { id: 'a2', giftId: 'g1', name: 'Mug', weight: 1, note: 'Red' },
          ],
        },
      ],
    }),
  )

  assert.deepEqual(result.data.gifts, [{ id: 'g1', name: 'Mug', quantity: 0, weight: 1, note: 'Red' }])
})

test('imports the display unit and defaults to kg', () => {
  const lbs = parseGiftCenter(JSON.stringify({ gifts: [], people: [], unit: 'LBS' }))
  assert.equal(lbs.data.unit, 'lbs')

  const missing = parseGiftCenter(JSON.stringify({ gifts: [], people: [] }))
  assert.equal(missing.data.unit, 'kg')

  const invalid = parseGiftCenter(JSON.stringify({ gifts: [], people: [], unit: 'stone' }))
  assert.match(invalid.error, /Unit must be/)
})

test('rejects malformed imports', () => {
  assert.equal(parseGiftCenter('{nope').error, 'That is not valid JSON.')
  assert.match(parseGiftCenter('{"gifts": []}').error, /"gifts" and "people"/)
  assert.match(
    parseGiftCenter(JSON.stringify({ gifts: [{ id: 'g1', name: 'Mug', quantity: -1 }], people: [] })).error,
    /whole-number quantity/,
  )
  assert.match(
    parseGiftCenter(
      JSON.stringify({ gifts: [{ id: 'g1', name: 'Mug', quantity: 1, weight: 'heavy' }], people: [] }),
    ).error,
    /Weights must be numbers/,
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

test('sorts gifts by name or quantity without mutating the list', () => {
  const gifts = [
    { id: 'g1', name: 'Zebra', quantity: 5 },
    { id: 'g2', name: 'Apple', quantity: 1 },
    { id: 'g3', name: 'Mango', quantity: 3 },
  ]

  assert.deepEqual(sortGifts(gifts, 'name-asc').map((g) => g.id), ['g2', 'g3', 'g1'])
  assert.deepEqual(sortGifts(gifts, 'name-desc').map((g) => g.id), ['g1', 'g3', 'g2'])
  assert.deepEqual(sortGifts(gifts, 'quantity-desc').map((g) => g.id), ['g1', 'g3', 'g2'])
  assert.deepEqual(sortGifts(gifts, 'quantity-asc').map((g) => g.id), ['g2', 'g3', 'g1'])
  assert.deepEqual(gifts.map((g) => g.id), ['g1', 'g2', 'g3'])
})

test('sorts people by name or assigned gift count', () => {
  const people = [
    { id: 'p1', name: 'Zoe', assignments: [{}, {}] },
    { id: 'p2', name: 'Amy', assignments: [] },
    { id: 'p3', name: 'Mia', assignments: [{}] },
  ]

  assert.deepEqual(sortPeople(people, 'name-asc').map((p) => p.id), ['p2', 'p3', 'p1'])
  assert.deepEqual(sortPeople(people, 'count-desc').map((p) => p.id), ['p1', 'p3', 'p2'])
  assert.deepEqual(sortPeople(people, 'count-asc').map((p) => p.id), ['p2', 'p3', 'p1'])
})

test('sorts luggages by name or capacity', () => {
  const luggages = [
    { id: 'l1', name: 'Checked', capacity: 23 },
    { id: 'l2', name: 'Carry-on', capacity: 7 },
    { id: 'l3', name: 'Backpack', capacity: 12 },
  ]

  assert.deepEqual(sortLuggages(luggages, 'name-asc').map((l) => l.id), ['l3', 'l2', 'l1'])
  assert.deepEqual(sortLuggages(luggages, 'capacity-desc').map((l) => l.id), ['l1', 'l3', 'l2'])
  assert.deepEqual(sortLuggages(luggages, 'capacity-asc').map((l) => l.id), ['l2', 'l3', 'l1'])
})

test('imports luggages that reference existing people', () => {
  const result = parseGiftCenter(
    JSON.stringify({
      gifts: [],
      people: [{ id: 'p1', name: 'Alice', assignments: [] }],
      luggages: [{ id: 'l1', name: 'Carry-on', capacity: 7, personIds: ['p1'] }],
    }),
  )
  assert.deepEqual(result.data.luggages, [{ id: 'l1', name: 'Carry-on', capacity: 7, personIds: ['p1'] }])
})

test('rejects invalid luggages on import', () => {
  assert.match(
    parseGiftCenter(
      JSON.stringify({
        gifts: [],
        people: [],
        luggages: [{ id: 'l1', name: 'Bag', capacity: 0, personIds: [] }],
      }),
    ).error,
    /capacity above 0/,
  )
  assert.match(
    parseGiftCenter(
      JSON.stringify({
        gifts: [],
        people: [],
        luggages: [{ id: 'l1', name: 'Bag', capacity: 5, personIds: ['missing'] }],
      }),
    ).error,
    /reference existing people/,
  )
})

test('moves a person between luggages and totals their gift weights', () => {
  const state = {
    people: [
      { id: 'p1', name: 'Alice', assignments: [{ weight: 0.4 }, { weight: 0.25 }] },
      { id: 'p2', name: 'Bob', assignments: [{ weight: 1 }] },
    ],
    luggages: [
      { id: 'l1', name: 'Carry-on', capacity: 5, personIds: [] },
      { id: 'l2', name: 'Checked', capacity: 20, personIds: [] },
    ],
  }

  assignPersonToLuggage(state, 'l1', 'p1')
  assignPersonToLuggage(state, 'l1', 'p2')
  assert.deepEqual(state.luggages[0].personIds, ['p1', 'p2'])
  assert.ok(Math.abs(luggageWeight(state.luggages[0], state.people) - 1.65) < 1e-9)

  assignPersonToLuggage(state, 'l2', 'p1')
  assert.deepEqual(state.luggages[0].personIds, ['p2'])
  assert.deepEqual(state.luggages[1].personIds, ['p1'])

  unassignPersonFromLuggage(state.luggages, 'l2', 'p1')
  assert.deepEqual(state.luggages[1].personIds, [])
})

test('removing a gift also clears its assigned units from people', () => {
  const state = {
    gifts: [
      { id: 'g1', name: 'Mug', quantity: 2, weight: 1, note: '' },
      { id: 'g2', name: 'Tea', quantity: 1, weight: 0.2, note: '' },
    ],
    people: [
      {
        id: 'p1',
        name: 'Alice',
        assignments: [
          { id: 'a1', giftId: 'g1', name: 'Mug', weight: 1, note: '' },
          { id: 'a2', giftId: 'g2', name: 'Tea', weight: 0.2, note: '' },
        ],
      },
      {
        id: 'p2',
        name: 'Bob',
        assignments: [{ id: 'a3', giftId: 'g1', name: 'Mug', weight: 1, note: '' }],
      },
    ],
    luggages: [{ id: 'l1', name: 'Carry-on', capacity: 5, personIds: ['p1', 'p2'] }],
  }

  removeGift(state, 'g1')

  assert.deepEqual(state.gifts.map((g) => g.id), ['g2'])
  assert.deepEqual(state.people[0].assignments.map((a) => a.id), ['a2'])
  assert.equal(state.people[1].assignments.length, 0)
  assert.ok(Math.abs(luggageWeight(state.luggages[0], state.people) - 0.2) < 1e-9)
})

test('deleting a person returns their gifts and removes them from luggages', () => {
  const state = {
    gifts: [{ id: 'g1', name: 'Mug', quantity: 1, weight: 1, note: '' }],
    people: [
      {
        id: 'p1',
        name: 'Alice',
        assignments: [
          { id: 'a1', giftId: 'g1', name: 'Mug', weight: 1, note: '' },
          { id: 'a2', giftId: 'g2', name: 'Tea', weight: 0.2, note: 'Green' },
        ],
      },
      { id: 'p2', name: 'Bob', assignments: [] },
    ],
    luggages: [{ id: 'l1', name: 'Carry-on', capacity: 5, personIds: ['p1', 'p2'] }],
  }

  deletePerson(state, 'p1')

  assert.deepEqual(state.people.map((p) => p.id), ['p2'])
  assert.deepEqual(state.luggages[0].personIds, ['p2'])
  assert.equal(state.gifts.find((g) => g.id === 'g1').quantity, 2)
  assert.deepEqual(
    { quantity: state.gifts.find((g) => g.id === 'g2').quantity, note: state.gifts.find((g) => g.id === 'g2').note },
    { quantity: 1, note: 'Green' },
  )
})

test('deleting a luggage leaves people and gifts untouched', () => {
  const luggages = [
    { id: 'l1', name: 'Carry-on', capacity: 5, personIds: ['p1'] },
    { id: 'l2', name: 'Checked', capacity: 20, personIds: ['p2'] },
  ]

  deleteLuggage(luggages, 'l1')

  assert.deepEqual(luggages.map((l) => l.id), ['l2'])
})

test('detects duplicate names ignoring case and surrounding spaces', () => {
  const items = [
    { id: 'a', name: 'Chocolate Box' },
    { id: 'b', name: 'Rose Bouquet' },
  ]

  assert.equal(hasDuplicateName('  chocolate box ', items), true)
  assert.equal(hasDuplicateName('Wine Bottle', items), false)
  assert.equal(hasDuplicateName('Chocolate Box', items, 'a'), false)
})

test('matches names case-insensitively and ignores surrounding spaces', () => {
  assert.equal(matchesName('Chocolate Box', '  CHOCO '), true)
  assert.equal(matchesName('Chocolate Box', 'rose'), false)
  assert.equal(matchesName('Chocolate Box', '   '), true)
})

test('narrows luggages to those containing a matching gift', () => {
  const people = [
    { id: 'p1', name: 'Alice', assignments: [{ id: 'a1', giftId: 'g1', name: 'Chocolate Box' }] },
    { id: 'p2', name: 'Bob', assignments: [{ id: 'a2', giftId: 'g2', name: 'Rose Bouquet' }] },
  ]
  const luggages = [
    { id: 'l1', name: 'Carry-on', capacity: 10, personIds: ['p1'] },
    { id: 'l2', name: 'Checked', capacity: 23, personIds: ['p2'] },
  ]

  assert.deepEqual(luggagesWithGift(luggages, people, 'choco').map((l) => l.id), ['l1'])
  assert.deepEqual(luggagesWithGift(luggages, people, 'zzz'), [])
  assert.deepEqual(luggagesWithGift(luggages, people, '  ').map((l) => l.id), ['l1', 'l2'])
})
