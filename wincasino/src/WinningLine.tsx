import { useLayoutEffect, useRef, useState } from 'react'
import type { LineWin } from './luckyRules'

export function WinningLine({ win }: { win: LineWin }) {
  const layer = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({ width: 0, height: 0, symbolWidth: 0 })
  useLayoutEffect(() => {
    const element = layer.current!
    const symbol = element.parentElement!.querySelector<HTMLElement>('.lucky-symbol')!
    function measure() {
      const { width, height } = element.getBoundingClientRect()
      setSize({ width, height, symbolWidth: symbol.getBoundingClientRect().width })
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  const row = win.cells[0].row
  const wholeRow = win.cells.length === 4 && win.cells.every(cell => cell.row === row)
  return <div ref={layer} className="win-layer">
    {wholeRow && <span className="winning-row-frame" style={{ top: row * 100 / 3 + '%' }}/>}
    {size.width > 0 && win.cells.slice(1).map((end, index) => {
      const start = win.cells[index]
      const dx = (end.column - start.column) * size.width / 4
      const dy = (end.row - start.row) * size.height / 3
      // Intersect the ray with both square symbol boxes.
      const inset = size.symbolWidth / (2 * Math.max(Math.abs(dx), Math.abs(dy)))
      return <span key={end.column} className="lucky-win-bolt" style={{
        left: (start.column + .5) * size.width / 4 + dx * inset,
        top: (start.row + .5) * size.height / 3 + dy * inset,
        width: Math.max(0, Math.hypot(dx, dy) * (1 - 2 * inset)),
        transform: 'translateY(-50%) rotate(' + Math.atan2(dy, dx) + 'rad)',
      }}/>
    })}
  </div>
}
