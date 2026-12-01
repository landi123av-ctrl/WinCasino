import { useEffect, useRef, useState } from 'react'
import { Icon } from './Icons'
import { artwork } from './games'
import type { Game } from './games'

const pick = <T,>(items:T[]) => items[Math.floor(Math.random()*items.length)]
const prizes = [10, 25, 50, 75, 100, 250]
const reds = new Set([1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36])
const slotSymbols:Record<string,string[]> = {'lucky-777':['7','♠','BAR','★'], 'diamond-fortune':['♦','♢','★','7'], 'jackpot-treasure':['♛','♦','★','7']}
const deckRanks = ['A','2','3','4','5','6','7','8','9','10','J','Q','K']
function score(cards:string[]) {
  const ranks = cards.map(c=>c.slice(0,-1))
  let total = ranks.reduce((n,r)=>n+(r==='A'?11:Number(r)||10),0)
  for(const rank of ranks) if(rank==='A' && total>21) total-=10
  return total
}
function Blackjack(){
  const [hand,setHand]=useState<string[]>([]), [dealer,setDealer]=useState<string[]>([]), [result,setResult]=useState('')
  const deck=useRef<string[]>([])
  function draw(){ return deck.current.splice(Math.floor(Math.random()*deck.current.length),1)[0] }
  function deal(){
    deck.current=deckRanks.flatMap(r=>['♠','♥','♣','♦'].map(s=>r+s))
    const h=[draw(),draw()],d=[draw(),draw()]
    setHand(h);setDealer(d);setResult(score(h)===21 || score(d)===21 ? (score(h)===score(d)?'Push':score(h)===21?'Blackjack! You win.':'Dealer blackjack.'):'')
  }
  function hit(){ const h=[...hand,draw()];setHand(h);if(score(h)>21)setResult('Bust. Dealer wins.') }
  function stand(){
    const d=[...dealer]
    while(score(d)<17)d.push(draw())
    setDealer(d);setResult(score(d)>21||score(hand)>score(d)?'You win!':score(hand)===score(d)?'Push. A tied hand.':'Dealer wins.')
  }
  return <>{hand.length>0?<div className="hands">{[['Dealer',dealer],['Your hand',hand]].map(([label,cards])=><div key={String(label)}><small>{label}</small><div className="hand">{(cards as string[]).map((card,i)=><b key={card} className={label==='Dealer' && i===1 && !result?'concealed':/[♦♥]/.test(card)?'red-card':''}>{label==='Dealer' && i===1 && !result?'♦':card}</b>)}</div></div>)}</div>:<p>Get closer to 21 than the dealer.</p>}
    <p aria-live="polite">{result}</p><div className="room-actions">{!hand.length||result?<button className="gold-button" onClick={deal}>{hand.length?'Deal again':'Deal cards'}</button>:<><button className="gold-button" onClick={hit}>Hit</button><button className="ruby" onClick={stand}>Stand</button></>}</div></>
}
function SpinGame({game}:{game:Game}){
  const wheel=game.id==='lucky-wheel',roulette=game.id==='golden-roulette'
  const [color,setColor]=useState('Red'), [result,setResult]=useState(''), [busy,setBusy]=useState(false)
  const [symbols,setSymbols]=useState(wheel?['★']:roulette?['0']:Array(3).fill(slotSymbols[game.id]?.[0]??'7') as string[])
  const timer=useRef<ReturnType<typeof setTimeout>|null>(null)
  useEffect(()=>()=>{if(timer.current)clearTimeout(timer.current)},[])
  function spin(){
    setBusy(true);setResult('Spinning…')
    timer.current=setTimeout(()=>{
      if(wheel){const p=pick(prizes);setSymbols([String(p)]);setResult(p+' demo points!')}
      else if(roulette){const n=Math.floor(Math.random()*37),c=n===0?'Green':reds.has(n)?'Red':'Black';setSymbols([String(n)]);setResult(c+' '+n+(c===color?' · You win!':' · Try again.'))}
      else {const s=Array.from({length:3},()=>pick(slotSymbols[game.id]));setSymbols(s);setResult(new Set(s).size===1?'Jackpot! Three of a kind.':new Set(s).size===2?'A matching pair!':'Give the reels another spin.')}
      setBusy(false)
    },650)
  }
  return <>{roulette && <div className="color-picks" aria-label="Choose a color">{['Red','Black'].map(c=><button key={c} disabled={busy} onClick={()=>setColor(c)} aria-pressed={c===color}>{c}</button>)}</div>}
    <div className={'reels '+(busy?'spinning':'')}>{symbols.map((s,i)=><b key={i}>{s}</b>)}</div>
    <p aria-live="polite">{result || (roulette?'Choose a color and spin.':wheel?'Spin for demo points.':'Match three symbols to win.')}</p>
    <button className="gold-button" onClick={spin} disabled={busy}><Icon name="play" size={16}/>{busy?'Spinning…':wheel||roulette?'Spin the wheel':'Spin the reels'}</button></>
}
export function GameRoom({game,onClose}:{game:Game,onClose:()=>void}){
  const dialog=useRef<HTMLDialogElement>(null)
  useEffect(()=>{
    const d=dialog.current!,previous=document.body.style.overflow
    d.showModal();document.body.style.overflow='hidden'
    return ()=>{d.close();document.body.style.overflow=previous}
  },[])
  return <dialog ref={dialog} onCancel={onClose} onClick={e=>{if(e.target===e.currentTarget)onClose()}} aria-labelledby="room-title">
    <div className="room"><img src={artwork(game)} alt="" className="room-art"/><button className="close" onClick={onClose} aria-label="Close game"><Icon name="close"/></button>
    <div className="room-body"><span className="eyebrow">FREE PLAY</span><h2 id="room-title">{game.name}</h2>
    {game.id==='blackjack-royale'?<Blackjack/>:<SpinGame game={game}/>}</div></div></dialog>
}
