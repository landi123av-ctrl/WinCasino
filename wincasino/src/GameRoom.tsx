import { useEffect, useRef, useState } from 'react'
import { Icon } from './Icons'
import { Lucky777 } from './Lucky777'
import { artwork } from './games'
import type { Game } from './games'
import { FREE_CREDITS, ROUND_COST } from './credits'
import type { DemoCredits } from './credits'

const pick = <T,>(items: T[]) => items[Math.floor(Math.random() * items.length)]
const wheelSectors = [0, 0, 0, 0, 0, 10, 10, 15, 25, 40, 60, 125]
const reds = new Set([1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36])
const slotSymbols: Record<string, string[]> = {
  'diamond-fortune': ['♦','♢','★','7'],
  'jackpot-treasure': ['♛','♦','★','7'],
}
const deckRanks = ['A','2','3','4','5','6','7','8','9','10','J','Q','K']

function score(cards: string[]) {
  const ranks = cards.map(card => card.slice(0, -1))
  let total = ranks.reduce((sum, rank) => sum + (rank === 'A' ? 11 : Number(rank) || 10), 0)
  for (const rank of ranks) if (rank === 'A' && total > 21) total -= 10
  return total
}

function Balance({ balance }: { balance: number }) {
  return <div className="game-balance"><span>Demo credits <b>{balance}</b></span><span>{ROUND_COST} / round</span></div>
}

function Refill({ wallet }: { wallet: DemoCredits }) {
  return <button className="ruby" onClick={wallet.refill}>Add {FREE_CREDITS} free credits</button>
}

function Blackjack({ wallet }: { wallet: DemoCredits }) {
  const [hand, setHand] = useState<string[]>([])
  const [dealer, setDealer] = useState<string[]>([])
  const [result, setResult] = useState('')
  const deck = useRef<string[]>([])
  const playing = useRef(false)
  function draw() {
    return deck.current.splice(Math.floor(Math.random() * deck.current.length), 1)[0]
  }
  function finish(message: string, payout: number) {
    if (!playing.current) return
    playing.current = false
    wallet.payHand(payout)
    setResult(message + (payout ? ' · ' + payout + ' credits' : ''))
  }
  function deal() {
    if (playing.current || !wallet.playRound(0)) return
    playing.current = true
    deck.current = deckRanks.flatMap(rank => ['♠','♥','♣','♦'].map(suit => rank + suit))
    const player = [draw(), draw()], house = [draw(), draw()]
    setHand(player); setDealer(house); setResult('')
    if (score(player) === 21 && score(house) === 21) finish('Push', ROUND_COST)
    else if (score(player) === 21) finish('Blackjack!', 60)
    else if (score(house) === 21) finish('Dealer blackjack.', 0)
  }
  function hit() {
    if (!playing.current) return
    const next = [...hand, draw()]
    setHand(next)
    if (score(next) > 21) finish('Bust. Dealer wins.', 0)
  }
  function stand() {
    if (!playing.current) return
    const house = [...dealer]
    while (score(house) < 17) house.push(draw())
    setDealer(house)
    if (score(house) > 21 || score(hand) > score(house)) finish('You win!', 50)
    else if (score(hand) === score(house)) finish('Push', ROUND_COST)
    else finish('Dealer wins.', 0)
  }
  const inHand = hand.length > 0 && !result
  return <><Balance balance={wallet.balance}/>
    {hand.length > 0 && <div className="hands">{[{ label: 'Dealer', cards: dealer }, { label: 'Your hand', cards: hand }].map(({label, cards}) =>
      <div key={label}><small>{label}</small><div className="hand">{cards.map((card, i) => {
        const hidden = label === 'Dealer' && i === 1 && inHand
        return <b key={card} className={hidden ? 'concealed' : /[♦♥]/.test(card) ? 'red-card' : ''}>{hidden ? '♦' : card}</b>
      })}</div></div>)}</div>}
    <p aria-live="polite">{result || (inHand ? 'Hit or stand. Leaving folds this hand.' : 'Win 50 credits. Blackjack pays 60. A push returns 25.')}</p>
    <div className="room-actions">{inHand ? <><button className="gold-button" onClick={hit}>Hit</button><button className="ruby" onClick={stand}>Stand</button></> :
      wallet.balance < ROUND_COST ? <Refill wallet={wallet}/> : <button className="gold-button" onClick={deal}>{hand.length ? 'Deal again' : 'Deal cards'}</button>}</div>
  </>
}

function spinOutcome(game: Game, color: string) {
  if (game.id === 'lucky-wheel') {
    const payout = pick(wheelSectors)
    return { symbols: [String(payout)], payout, message: payout ? payout + ' credits!' : 'No prize this spin.' }
  }
  if (game.id === 'golden-roulette') {
    const n = Math.floor(Math.random() * 37)
    const landed = n === 0 ? 'Green' : reds.has(n) ? 'Red' : 'Black'
    const payout = color === landed ? 50 : 0
    return { symbols: [String(n)], payout, message: landed + ' ' + n + (payout ? ' · 50 credits!' : ' · No win.') }
  }
  const choices = slotSymbols[game.id]
  const symbols = Array.from({ length: 3 }, () => pick(choices))
  const distinct = new Set(symbols).size
  const payout = distinct === 1 ? (symbols[0] === choices[0] ? 260 : 120) : distinct === 2 ? 25 : 0
  return { symbols, payout, message: payout ? (distinct === 1 ? 'Three of a kind' : 'Matching pair') + ' · ' + payout + ' credits!' : 'No match this spin.' }
}

function SpinGame({ game, wallet }: { game: Game; wallet: DemoCredits }) {
  const wheel = game.id === 'lucky-wheel', roulette = game.id === 'golden-roulette'
  const [color, setColor] = useState('Red')
  const [result, setResult] = useState('')
  const [pendingPayout, setPendingPayout] = useState<number | null>(null)
  const [symbols, setSymbols] = useState<string[]>(wheel ? ['★'] : roulette ? ['0'] : Array(3).fill(slotSymbols[game.id][0]))
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  useEffect(() => () => { if (timer.current !== null) clearTimeout(timer.current) }, [])
  const busy = pendingPayout !== null
  function spin() {
    if (timer.current !== null || wallet.balance < ROUND_COST) return
    const outcome = spinOutcome(game, color)
    if (!wallet.playRound(outcome.payout)) return
    setPendingPayout(outcome.payout); setResult('Spinning…')
    timer.current = setTimeout(() => {
      timer.current = null
      setSymbols(outcome.symbols); setResult(outcome.message); setPendingPayout(null)
    }, 650)
  }
  const rules = roulette ? 'Choose red or black. A winning color pays 50 credits.' : wheel ? '12 equal sectors · prizes up to 125 credits.' :
    'Pair 25 · triple 120 · triple ' + slotSymbols[game.id][0] + ' pays 260.'
  return <><Balance balance={wallet.balance - (pendingPayout ?? 0)}/>
    {roulette && <div className="color-picks" aria-label="Choose a color">{['Red','Black'].map(c =>
      <button key={c} disabled={busy} onClick={() => setColor(c)} aria-pressed={c === color}>{c}</button>)}</div>}
    <div className={'reels ' + (busy ? 'spinning' : '')}>{symbols.map((s, i) => <b key={i}>{s}</b>)}</div>
    <p aria-live="polite">{result || rules}</p>
    <div className="room-actions">{!busy && wallet.balance < ROUND_COST ? <Refill wallet={wallet}/> :
      <button className="gold-button" onClick={spin} disabled={busy}><Icon name="play" size={16}/>{busy ? 'Spinning…' : wheel || roulette ? 'Spin the wheel' : 'Spin the reels'}</button>}</div>
  </>
}

export function GameRoom({ game, wallet, onClose }: { game: Game; wallet: DemoCredits; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const element = dialog.current!, previous = document.body.style.overflow
    element.showModal(); document.body.style.overflow = 'hidden'
    return () => { element.close(); document.body.style.overflow = previous }
  }, [])
  const isLucky = game.id === 'lucky-777'
  return <dialog className={isLucky ? 'lucky-dialog' : undefined} ref={dialog} onCancel={onClose} onClick={event => {
    if (event.target === event.currentTarget) onClose()
  }} aria-labelledby="room-title">
    {isLucky ? <Lucky777 wallet={wallet} onClose={onClose}/> : <div className="room">
      <img src={artwork(game)} alt="" className="room-art"/><button className="close" onClick={onClose} aria-label="Close game"><Icon name="close"/></button>
      <div className="room-body"><span className="eyebrow">FREE PLAY</span><h2 id="room-title">{game.name}</h2>
      {game.id === 'blackjack-royale' ? <Blackjack wallet={wallet}/> : <SpinGame game={game} wallet={wallet}/>}</div>
    </div>}
  </dialog>
}
