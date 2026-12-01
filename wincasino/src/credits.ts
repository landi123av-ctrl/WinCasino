import { useRef, useState } from 'react'

export const ROUND_COST = 25
export const FREE_CREDITS = 1000
const storageKey = 'win-casino-demo-credits'

function initialBalance() {
  try {
    const saved = sessionStorage.getItem(storageKey)
    if (saved !== null && /^\d+$/.test(saved) && Number.isSafeInteger(Number(saved))) return Number(saved)
  } catch { /* Session storage is optional. */ }
  return FREE_CREDITS
}

export function useDemoCredits() {
  const [balance, setBalance] = useState(initialBalance)
  const current = useRef(balance)

  function update(value: number) {
    current.current = value
    setBalance(value)
    try { sessionStorage.setItem(storageKey, String(value)) } catch { /* Keep playing in memory. */ }
  }

  // Settle a predetermined draw atomically, even if its animation is dismissed.
  function playRound(payout: number) {
    if (current.current < ROUND_COST) return false
    update(current.current - ROUND_COST + payout)
    return true
  }

  function payHand(payout: number) {
    update(current.current + payout)
  }

  function refill() {
    if (current.current < ROUND_COST) update(current.current + FREE_CREDITS)
  }
  return { balance, playRound, payHand, refill }
}

export type DemoCredits = ReturnType<typeof useDemoCredits>
