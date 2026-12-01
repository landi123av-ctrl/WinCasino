import { useEffect, useEffectEvent, useReducer, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { Icon } from './Icons'
import './Lucky777.css'

import { SYMBOLS, settleWin } from './luckyRules'
import { FREE_CREDITS, ROUND_COST } from './credits'
import type { DemoCredits } from './credits'
import { WinningLine } from './WinningLine'
import { LuckyPaytable } from './LuckyPaytable'

const initialReels = [[1, 0, 4], [5, 2, 9], [10, 1, 11], [7, 3, 8]]
const reelDurations = initialReels.map((_, column) => 1250 + 350 * column)

function freshState() {
  return {
    winIndex: 0,
    result: null as ReturnType<typeof settleWin>,
    reels: initialReels,
    spinning: false,
    auto: false,
    round: 0,
    reducedMotion: false,
  }
}

type State = ReturnType<typeof freshState>
type Action =
  | { type: 'spin'; strips: number[][]; result: ReturnType<typeof settleWin>; reducedMotion: boolean }
  | { type: 'settle'; round: number; canContinue: boolean }
  | { type: 'toggleAuto' | 'stopAuto' | 'nextWin' }

function makeSpin() {
  // The first three symbols are the final window. The rest scroll past it.
  const strips = reelDurations.map((_, column) =>
    Array.from({ length: 15 + column * 5 }, () => Math.floor(Math.random() * SYMBOLS.length)),
  )
  return { type: 'spin' as const, strips, result: settleWin(strips), reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches }
}

function updateMachine(state: State, action: Action): State {
  switch (action.type) {
    case 'spin':
      if (state.spinning) return state
      return {
        ...state,
        result: action.result,
        winIndex: 0,
        round: state.round + 1,
        spinning: true,
        reducedMotion: action.reducedMotion,
        reels: action.strips.map((strip, i) => [...strip, ...state.reels[i]]),
      }
    case 'settle': {
      if (!state.spinning || action.round !== state.round) return state
      const reels = state.reels.map(strip => strip.slice(0, 3))
      return { ...state, reels, spinning: false, auto: state.auto && action.canContinue }
    }
    case 'toggleAuto':
      return { ...state, auto: !state.auto }
    case 'stopAuto':
      return state.auto ? { ...state, auto: false } : state
    case 'nextWin':
      return state.result ? { ...state, winIndex: (state.winIndex + 1) % state.result.wins.length } : state
  }
}

export function Lucky777({ wallet, onClose }: { wallet: DemoCredits; onClose: () => void }) {
  const [state, dispatch] = useReducer(updateMachine, undefined, freshState)

  const spinLock = useRef(false)
  const [showRules, setShowRules] = useState(false)
  const credits = wallet.balance - (state.spinning ? state.result?.credits ?? 0 : 0)
  const result = state.spinning ? null : state.result
  const win = result?.wins[state.winIndex]
  const winCount = result?.wins.length ?? 0
  const canContinue = wallet.balance >= ROUND_COST

  function startSpin() {
    if (spinLock.current || state.spinning || showRules || !canContinue) return
    const action = makeSpin()
    if (!wallet.playRound(action.result?.credits ?? 0)) return
    spinLock.current = true
    dispatch(action)
  }
  const autoSpin = useEffectEvent(startSpin)
  useEffect(() => {
    if (winCount < 2) return
    const timer = window.setInterval(() => dispatch({ type: 'nextWin' }), 1100)
    return () => window.clearInterval(timer)
  }, [winCount, state.round])

  useEffect(() => {
    if (!state.spinning) return
    const delay = state.reducedMotion ? 150 : Math.max(...reelDurations)
    const timer = window.setTimeout(() => {
      spinLock.current = false
      dispatch({ type: 'settle', round: state.round, canContinue })
    }, delay)
    return () => window.clearTimeout(timer)
  }, [state.spinning, state.round, state.reducedMotion, canContinue])

  useEffect(() => {
    if (!state.auto || state.spinning) return
    const timer = window.setTimeout(() => {
      if (document.hidden) dispatch({ type: 'stopAuto' })
      else autoSpin()
    }, Math.max(1250, winCount * 1100))
    return () => window.clearTimeout(timer)
  }, [state.auto, state.spinning, winCount])

  useEffect(() => {
    function pauseWhenHidden() {
      if (document.hidden) dispatch({ type: 'stopAuto' })
    }
    document.addEventListener('visibilitychange', pauseWhenHidden)
    return () => document.removeEventListener('visibilitychange', pauseWhenHidden)
  }, [])

  function toggleAuto() {
    dispatch({ type: 'toggleAuto' })
    if (!state.auto) startSpin()
  }

  const empty = !state.spinning && !canContinue
  let message = 'Five paylines in play.'
  if (state.spinning) message = 'Reels spinning…'
  else if (win) message = win.name + ' · ' + win.cells.length + ' × ' + SYMBOLS[win.symbol] + ' · ' + win.credits + ' credits'
  else if (empty) message = 'Refill to play another spin.'
  else if (state.round) message = 'No winning line.'

  return (
    <div className="lucky-game">
      <h2 id="room-title" className="sr-only">Classic Lucky 777</h2>
      <button className="lucky-close close" onClick={onClose} aria-label="Close Lucky 777"><Icon name="close"/></button>
      <div className="lucky-cabinet">
        <div className="lucky-window" aria-hidden="true">
          {state.reels.map((strip, column) => (
            <div className="lucky-reel" key={column}>
              <div
                key={state.round}
                className={'lucky-strip' + (state.spinning && !state.reducedMotion ? ' rolling' : '')}
                style={{
                  '--start-position': -(strip.length - 3) * 100 / 3 + '%',
                  '--roll-time': reelDurations[column] + 'ms',
                } as CSSProperties}
              >
                {strip.map((symbol, i) => (
                  <div className="lucky-cell" key={i} data-winning={win?.cells.some(cell => cell.row === i && cell.column === column) || undefined}>
                    <span className="lucky-symbol" style={{
                      backgroundPosition: (symbol % 4) * 100 / 3 + '% ' + Math.floor(symbol / 4) * 50 + '%',
                    }}/>
                  </div>
                ))}
              </div>
            </div>
          ))}
          {!win && <span className="lucky-payline"/>}
          {win && <WinningLine win={win}/>}
        </div>
        <img className="lucky-frame" src="/art/lucky-machine/cabinet.webp" width="1087" height="1447" alt=""/>
        <output className="lucky-meter credits" aria-label="Demo credits" aria-live="off">{credits}</output>
        <output className="lucky-meter win" aria-label="Last win" aria-live="off">{result?.credits ?? 0}</output>
        <button
          className="lucky-spin"
          aria-label="Spin Lucky 777"
          disabled={state.spinning || state.auto || empty}
          onClick={startSpin}
        />
        <button
          className="auto-switch"
          aria-pressed={empty ? undefined : state.auto}
          aria-label={empty ? 'Add ' + FREE_CREDITS + ' free credits' : state.auto ? 'Stop autospin' : 'Start autospin'}
          onClick={empty ? wallet.refill : toggleAuto}
        >
          <span className="auto-face">
            <span className="auto-lamp" aria-hidden="true"/>
            {empty ? 'Free refill' : state.auto ? 'Stop auto' : 'Autospin'}
          </span>
        </button>
      </div>
      <button className="paytable-button ruby" onClick={() => {
        dispatch({ type: 'stopAuto' })
        setShowRules(true)
      }}>Paytable</button>
      {showRules && <LuckyPaytable onClose={() => setShowRules(false)}/>}
      <div className="lucky-readout">
        <span>FREE PLAY <b>♦</b> {ROUND_COST} CREDITS / SPIN</span>
        <p role="status">{message}</p>
      </div>
    </div>
  )
}
