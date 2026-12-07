export function uid() {
  return crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`
}

function isRecord(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

export function hasDuplicateName(name, items, currentId = null) {
  const key = name.trim().toLowerCase()
  return items.some((item) => item.id !== currentId && item.name.trim().toLowerCase() === key)
}

function asString(value) {
  return typeof value === 'string' ? value : ''
}

// Weights are stored as kg numbers; old text values like "400 g" are upgraded here.
function weightInKg(value) {
  if (value === undefined || value === null || value === '') return 0
  if (typeof value === 'number') return Number.isFinite(value) && value >= 0 ? value : null
  if (typeof value !== 'string') return null
  const match = value.trim().match(/^(\d+(?:\.\d+)?)\s*(kg|g)?$/i)
  if (!match) return null
  const amount = Number(match[1])
  return match[2]?.toLowerCase() === 'g' ? amount / 1000 : amount
}

// Validate pasted JSON before it replaces the saved state, since broken data would break the app.
export function parseGiftCenter(raw) {
  let data
  try {
    data = JSON.parse(raw)
  } catch {
    return { error: 'That is not valid JSON.' }
  }

  if (!isRecord(data) || !Array.isArray(data.gifts) || !Array.isArray(data.people)) {
    return { error: 'Expected a JSON object with "gifts" and "people" arrays.' }
  }

  const rawUnit = data.unit
  const unit =
    rawUnit === undefined || rawUnit === null || rawUnit === ''
      ? 'kg'
      : typeof rawUnit === 'string'
        ? rawUnit.toLowerCase()
        : null
  if (unit !== 'kg' && unit !== 'lbs') {
    return { error: 'Unit must be "kg" or "lbs".' }
  }

  const gifts = []
  const giftIds = new Set()
  for (const gift of data.gifts) {
    if (
      !isRecord(gift) ||
      typeof gift.id !== 'string' ||
      !gift.id ||
      typeof gift.name !== 'string' ||
      !Number.isInteger(gift.quantity) ||
      gift.quantity < 0
    ) {
      return { error: 'Every gift needs a unique id, a name, and a whole-number quantity of at least 0.' }
    }
    if (giftIds.has(gift.id)) return { error: 'Gift ids must be unique.' }
    giftIds.add(gift.id)
    const weight = weightInKg(gift.weight)
    if (weight === null) return { error: 'Weights must be numbers.' }
    gifts.push({
      id: gift.id,
      name: gift.name,
      quantity: gift.quantity,
      weight,
      note: asString(gift.note),
    })
  }

  const people = []
  const personIds = new Set()
  for (const person of data.people) {
    if (
      !isRecord(person) ||
      typeof person.id !== 'string' ||
      !person.id ||
      typeof person.name !== 'string' ||
      !Array.isArray(person.assignments)
    ) {
      return { error: 'Every person needs a unique id, a name, and an assignments array.' }
    }
    if (personIds.has(person.id)) return { error: 'Person ids must be unique.' }
    personIds.add(person.id)

    const assignments = []
    const assignmentIds = new Set()
    for (const assignment of person.assignments) {
      if (
        !isRecord(assignment) ||
        typeof assignment.id !== 'string' ||
        !assignment.id ||
        typeof assignment.giftId !== 'string' ||
        typeof assignment.name !== 'string'
      ) {
        return { error: 'Every assignment needs an id, a giftId, and a name.' }
      }
      if (assignmentIds.has(assignment.id)) return { error: 'Assignment ids must be unique within a person.' }
      assignmentIds.add(assignment.id)
      const weight = weightInKg(assignment.weight)
      if (weight === null) return { error: 'Weights must be numbers.' }
      assignments.push({
        id: assignment.id,
        giftId: assignment.giftId,
        name: assignment.name,
        weight,
        note: asString(assignment.note),
      })
    }

    people.push({ id: person.id, name: person.name, assignments })
  }

  // Older saves dropped fully assigned gifts; recreate their cards at 0 for the Assigned tab.
  for (const person of people) {
    for (const assignment of person.assignments) {
      if (giftIds.has(assignment.giftId)) continue
      giftIds.add(assignment.giftId)
      gifts.push({
        id: assignment.giftId,
        name: assignment.name,
        quantity: 0,
        weight: assignment.weight,
        note: assignment.note,
      })
    }
  }

  if (data.luggages !== undefined && !Array.isArray(data.luggages)) {
    return { error: 'The "luggages" field must be an array.' }
  }

  const luggages = []
  const luggageIds = new Set()
  for (const luggage of data.luggages ?? []) {
    if (
      !isRecord(luggage) ||
      typeof luggage.id !== 'string' ||
      !luggage.id ||
      typeof luggage.name !== 'string' ||
      !Number.isFinite(luggage.capacity) ||
      luggage.capacity <= 0 ||
      !Array.isArray(luggage.personIds)
    ) {
      return { error: 'Every luggage needs a unique id, a name, a capacity above 0, and a personIds array.' }
    }
    if (luggageIds.has(luggage.id)) return { error: 'Luggage ids must be unique.' }
    luggageIds.add(luggage.id)

    const ids = []
    for (const personId of luggage.personIds) {
      if (typeof personId !== 'string' || !personIds.has(personId)) {
        return { error: 'Luggage personIds must reference existing people.' }
      }
      if (!ids.includes(personId)) ids.push(personId)
    }

    luggages.push({ id: luggage.id, name: luggage.name, capacity: luggage.capacity, personIds: ids })
  }

  return { data: { gifts, people, luggages, unit } }
}

// Move one unit of a gift to a person. Fully assigned gifts stay at 0 for the Assigned tab.
export function assignGift({ gifts, people }, personId, giftId) {
  const person = people.find((p) => p.id === personId)
  const gift = gifts.find((g) => g.id === giftId)
  if (!person || !gift || gift.quantity < 1) return

  person.assignments.push({
    id: uid(),
    giftId: gift.id,
    name: gift.name,
    weight: gift.weight,
    note: gift.note,
  })
  gift.quantity -= 1
}

// Take a gift back from a person and return that unit to the gift list.
export function unassignGift({ gifts, people }, personId, assignmentId) {
  const person = people.find((p) => p.id === personId)
  if (!person) return

  const index = person.assignments.findIndex((a) => a.id === assignmentId)
  if (index === -1) return

  const [assignment] = person.assignments.splice(index, 1)
  const gift = gifts.find((g) => g.id === assignment.giftId)
  if (gift) {
    gift.quantity += 1
  } else {
    gifts.push({
      id: assignment.giftId,
      name: assignment.name,
      quantity: 1,
      weight: assignment.weight,
      note: assignment.note,
    })
  }
}

// A person can ride in only one luggage, so dropping them moves them between luggages.
export function assignPersonToLuggage({ luggages, people }, luggageId, personId) {
  const luggage = luggages.find((l) => l.id === luggageId)
  if (!luggage || !people.some((p) => p.id === personId)) return
  if (luggage.personIds.includes(personId)) return

  for (const item of luggages) item.personIds = item.personIds.filter((id) => id !== personId)
  luggage.personIds.push(personId)
}

export function unassignPersonFromLuggage(luggages, luggageId, personId) {
  const luggage = luggages.find((l) => l.id === luggageId)
  if (!luggage) return
  luggage.personIds = luggage.personIds.filter((id) => id !== personId)
}

// Delete a gift and every unit of it already assigned to people.
export function removeGift({ gifts, people }, giftId) {
  const index = gifts.findIndex((g) => g.id === giftId)
  if (index !== -1) gifts.splice(index, 1)

  for (const person of people) {
    person.assignments = person.assignments.filter((assignment) => assignment.giftId !== giftId)
  }
}

// Delete a person, return their gifts to the list, and take them out of any luggage.
export function deletePerson({ gifts, people, luggages }, personId) {
  const person = people.find((p) => p.id === personId)
  if (!person) return

  for (const assignment of [...person.assignments]) {
    unassignGift({ gifts, people }, personId, assignment.id)
  }

  people.splice(people.indexOf(person), 1)
  for (const luggage of luggages) {
    luggage.personIds = luggage.personIds.filter((id) => id !== personId)
  }
}

export function deleteLuggage(luggages, luggageId) {
  const index = luggages.findIndex((l) => l.id === luggageId)
  if (index !== -1) luggages.splice(index, 1)
}

export function personGiftWeight(person) {
  return person.assignments.reduce((sum, assignment) => sum + assignment.weight, 0)
}

export function luggageWeight(luggage, people) {
  return luggage.personIds.reduce((sum, id) => {
    const person = people.find((p) => p.id === id)
    return person ? sum + personGiftWeight(person) : sum
  }, 0)
}

// Basic search: case-insensitive contains, ignoring surrounding spaces.
export function matchesName(text, query) {
  return text.toLowerCase().includes(query.trim().toLowerCase())
}

// Luggages are searchable by the names of gifts assigned to their members.
export function luggagesWithGift(luggages, people, query) {
  if (!query.trim()) return luggages
  return luggages.filter((luggage) =>
    luggage.personIds.some((personId) => {
      const person = people.find((p) => p.id === personId)
      return person?.assignments.some((assignment) => matchesName(assignment.name, query))
    }),
  )
}

export function sortGifts(gifts, sort) {
  const [key, direction] = sort.split('-')
  const factor = direction === 'desc' ? -1 : 1
  return [...gifts].sort((a, b) => {
    const primary = key === 'quantity' ? a.quantity - b.quantity : a.name.localeCompare(b.name)
    return (primary || a.name.localeCompare(b.name)) * factor
  })
}

export function sortPeople(people, sort) {
  const [key, direction] = sort.split('-')
  const factor = direction === 'desc' ? -1 : 1
  return [...people].sort((a, b) => {
    const primary = key === 'count' ? a.assignments.length - b.assignments.length : a.name.localeCompare(b.name)
    return (primary || a.name.localeCompare(b.name)) * factor
  })
}

export function sortLuggages(luggages, sort) {
  const [key, direction] = sort.split('-')
  const factor = direction === 'desc' ? -1 : 1
  return [...luggages].sort((a, b) => {
    const primary = key === 'capacity' ? a.capacity - b.capacity : a.name.localeCompare(b.name)
    return (primary || a.name.localeCompare(b.name)) * factor
  })
}
