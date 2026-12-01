import { useEffect, useRef } from 'react'
import { PAYLINES, PAYTABLE } from './luckyRules'
import { ROUND_COST } from './credits'
import { Icon } from './Icons'

export function LuckyPaytable({ onClose }: { onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const element = dialog.current!
    element.showModal()
    return () => element.close()
  }, [])
  return <dialog className="lucky-rules" ref={dialog} onKeyDown={event => {
    if (event.key === 'Escape') {
      event.preventDefault()
      event.stopPropagation()
      onClose()
    }
  }} onCancel={event => {
    event.preventDefault()
    event.stopPropagation()
    onClose()
  }} aria-labelledby="rules-title">
    <button className="close" aria-label="Close paytable" onClick={onClose}><Icon name="close"/></button>
    <h2 id="rules-title">Lucky 777 paytable</h2>
    <p>{ROUND_COST} demo credits play all five lines.</p>
    <div className="line-diagrams">{PAYLINES.map(line => <figure key={line.name}>
      <svg viewBox="0 0 64 48" aria-hidden="true">{Array.from({ length: 12 }, (_, i) =>
        <rect key={i} x={i % 4 * 16 + 1} y={Math.floor(i / 4) * 16 + 1} width="14" height="14" rx="2"
          fill={line.rows[i % 4] === Math.floor(i / 4) ? '#f3ca79' : '#522c32'}/>)}</svg>
      <figcaption>{line.name}</figcaption>
    </figure>)}</div>
    <table><thead><tr><th>Symbols</th><th>Pair*</th><th>Three</th><th>Four</th></tr></thead>
      <tbody>{Object.entries(PAYTABLE).map(([key, tier]) => <tr key={key}>
        <th>{tier.label}</th><td>{tier.pair}</td><td>{tier.triple}</td><td>{tier.four.toLocaleString('en-US')}</td>
      </tr>)}</tbody></table>
    <p>*Pairs pay on the center line. Matching symbols may be separated. Each group pays its highest award per line. Wins across lines and distinct pairs add together.</p>
  </dialog>
}
