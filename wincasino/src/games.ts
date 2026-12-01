export const games = [
  { id: 'lucky-777', name: 'Classic Lucky 777', category: 'Slots', genre: 'Classic slots' },
  { id: 'diamond-fortune', name: 'Diamond Fortune', category: 'Slots', genre: 'Gem slots' },
  { id: 'golden-roulette', name: 'Golden Roulette', category: 'Table games', genre: 'European roulette' },
  { id: 'blackjack-royale', name: 'Blackjack Royale', category: 'Table games', genre: 'Classic blackjack' },
  { id: 'lucky-wheel', name: 'Lucky Wheel', category: 'Specialty', genre: 'Prize wheel' },
  { id: 'jackpot-treasure', name: 'Jackpot Treasure', category: 'Slots', genre: 'Jackpot slots' },
]
export type Game = typeof games[number]
export const artwork = (game: Game) => '/art/' + game.id + '.webp'
