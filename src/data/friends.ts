export interface Friend {
  name: string
  wish: string
  emoji: string
  theme: 'gold' | 'violet' | 'rose' | 'aqua' | 'emerald'
}

/** Unique, personalized New Year 2027 wishes — one distinct message per friend. */
export const FRIENDS: Friend[] = [
  {
    name: 'Aarav',
    wish:
      'May 2027 open doors you never imagined, and may every step you take be lighter, braver and brighter than the last. Shine on, Aarav!',
    emoji: '🌟',
    theme: 'gold',
  },
  {
    name: 'Priya',
    wish:
      'Here is to a year painted in your favorite colors! May 2027 fill your days with laughter, your heart with peace, and your dreams with wings.',
    emoji: '🦋',
    theme: 'violet',
  },
  {
    name: 'Rohan',
    wish:
      'New year, new adventures! May 2027 bring you victories big and small, friends who stay, and moments worth retelling a hundred times.',
    emoji: '🔥',
    theme: 'rose',
  },
  {
    name: 'Sana',
    wish:
      'May 2027 be gentle with your heart and generous with your joys. Wishing you calm mornings, loud laughter and everything in between.',
    emoji: '🌸',
    theme: 'aqua',
  },
  {
    name: 'Kabir',
    wish:
      'Cheers to 2027! May your coffee be strong, your WiFi stronger, and your happiness the strongest thing of all. Go conquer the year!',
    emoji: '🚀',
    theme: 'emerald',
  },
  {
    name: 'Meera',
    wish:
      'May this year hand you the courage to start, the strength to continue, and the joy of seeing every dream quietly come true. Happy 2027, Meera!',
    emoji: '🌙',
    theme: 'gold',
  },
  {
    name: 'Dev',
    wish:
      'A brand-new chapter begins! May 2027 reward your hard work, multiply your smiles, and surprise you in all the best ways. Let’s go!',
    emoji: '⚡',
    theme: 'violet',
  },
  {
    name: 'Anaya',
    wish:
      'Wishing you 365 days of magic, 52 weeks of laughter and 12 months of beautiful memories. Make 2027 unmistakably yours, Anaya!',
    emoji: '✨',
    theme: 'rose',
  },
]

/** Build the WhatsApp share text + universal wa.me link for a friend. */
export function buildWhatsAppLink(friend: Friend, pageUrl: string): string {
  const text =
    `🎆 Happy New Year 2027, ${friend.name}! 🎉\n\n` +
    `${friend.emoji} ${friend.wish}\n\n` +
    `✨ Open your personal greeting here: ${pageUrl}`
  return `https://wa.me/?text=${encodeURIComponent(text)}`
}

/** Deep-link page URL for a friend (used with query ?to=Name). */
export function friendPageUrl(friendName: string, baseUrl: string): string {
  const url = new URL(baseUrl)
  url.searchParams.set('to', friendName)
  return url.toString()
}

/** Find the friend a shared link points to (case-insensitive). */
export function findFriendByName(names: string[], target: string | null): string | null {
  if (!target) return null
  const needle = target.trim().toLowerCase()
  return names.find((n) => n.toLowerCase() === needle) ?? null
}
