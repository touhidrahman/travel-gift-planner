export function uid() {
  return crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`
}

// Move one unit of a gift to a person. The gift card disappears when its last unit leaves.
export function assignGift({ gifts, people }, personId, giftId) {
  const person = people.find((p) => p.id === personId)
  const giftIndex = gifts.findIndex((g) => g.id === giftId)
  if (!person || giftIndex === -1) return

  const gift = gifts[giftIndex]
  person.assignments.push({
    id: uid(),
    giftId: gift.id,
    name: gift.name,
    weight: gift.weight,
    note: gift.note,
  })
  gift.quantity -= 1
  if (gift.quantity < 1) gifts.splice(giftIndex, 1)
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
