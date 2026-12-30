import { describe, expect, it } from 'vitest'
import { FRIENDS, buildWhatsAppLink, findFriendByName, friendPageUrl } from '../src/data/friends'

const FRIEND_NAMES = FRIENDS.map((f) => f.name)

describe('friends data', () => {
  it('has unique names and unique wishes', () => {
    expect(new Set(FRIEND_NAMES).size).toBe(FRIENDS.length)
    expect(new Set(FRIENDS.map((f) => f.wish)).size).toBe(FRIENDS.length)
    expect(FRIENDS.length).toBeGreaterThanOrEqual(8)
  })

  it('every friend has emoji, theme and non-empty wish', () => {
    for (const f of FRIENDS) {
      expect(f.emoji.length).toBeGreaterThan(0)
      expect(f.wish.length).toBeGreaterThan(20)
      expect(['gold', 'violet', 'rose', 'aqua', 'emerald']).toContain(f.theme)
    }
  })
})

describe('WhatsApp sharing', () => {
  const friend = FRIENDS[0]

  it('builds a wa.me link containing encoded name and wish', () => {
    const link = buildWhatsAppLink(friend, 'https://example.com/')
    expect(link).toMatch(/^https:\/\/wa\.me\/\?text=/)
    const text = decodeURIComponent(link.split('text=')[1])
    expect(text).toContain(friend.name)
    expect(text).toContain(friend.wish)
    expect(text).toContain('https://example.com/')
  })

  it('friendPageUrl appends ?to= param', () => {
    const url = friendPageUrl('Priya', 'https://example.net/')
    expect(url).toBe('https://example.net/?to=Priya')
  })
})

describe('findFriendByName', () => {
  it('matches case-insensitively and trims input', () => {
    expect(findFriendByName(FRIEND_NAMES, '  priya ')).toBe('Priya')
    expect(findFriendByName(FRIEND_NAMES, 'PRIYA')).toBe('Priya')
  })

  it('returns null for unknown or missing target', () => {
    expect(findFriendByName(FRIEND_NAMES, 'zorro')).toBeNull()
    expect(findFriendByName(FRIEND_NAMES, null)).toBeNull()
  })
})
