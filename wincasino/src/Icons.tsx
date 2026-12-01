import type { CSSProperties } from 'react'

const shapes = {
  lobby: <><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></>,
  trophy: <><path d="M7 3h10v5c0 4-2 7-5 7s-5-3-5-7V3Zm5 12v5m-4 1h8M7 5H3v2c0 3 2 5 5 5m9-7h4v2c0 3-2 5-5 5"/></>,
  heart: <path d="M20.5 4.9a5.2 5.2 0 0 0-7.4 0L12 6l-1.1-1.1a5.2 5.2 0 0 0-7.4 7.4L12 21l8.5-8.7a5.2 5.2 0 0 0 0-7.4Z"/>,
  dice: <><rect x="4" y="4" width="16" height="16" rx="3" transform="rotate(-12 12 12)"/><g fill="currentColor" stroke="none"><circle cx="7.9" cy="9.4" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="16.1" cy="14.6" r="1.4"/></g></>,
  play: <path d="M7 4.5a.7.7 0 0 1 1-.6l12 7.5a.7.7 0 0 1 0 1.2L8 20.1a.7.7 0 0 1-1-.6Z" fill="currentColor" stroke="none"/>,
  close: <path d="m6 6 12 12M18 6 6 18"/>,
}
export function Icon({name,size=18,style}:{name:keyof typeof shapes,size?:number,style?:CSSProperties}) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={style}>{shapes[name]}</svg>
}
export function Brand(){
  return <span className="brand"><svg className="crest" width="52" height="54" viewBox="0 0 58 60" fill="none" aria-hidden="true"><defs><linearGradient id="gold" x2=".6" y2="1"><stop stopColor="#fff4b7"/><stop offset=".45" stopColor="#e9b75d"/><stop offset=".7" stopColor="#98632c"/><stop offset="1" stopColor="#fbe8a0"/></linearGradient></defs><g stroke="url(#gold)" strokeWidth="1.5"><path d="M29 9 44 24 29 49 14 24Z" fill="#6c0b21"/><path d="m29 15 9 10-9 16-9-16Z" fill="#c7213d"/><path d="m20 25 9 3 9-3m-9-10v26M16 20 7 12l3 15 11 13M11 22 2 16l5 15 15 13M9 33l-6-3 5 8 16 10m18-28 9-8-3 15-11 13m10-18 9-6-5 15-15 13m13-11 6-3-5 8-16 10M23 7l2 5h8l2-5-4 2-2-5-2 5Z" /><path d="m23 49 6 6 6-6"/></g></svg><span className="wordmark">WIN CASINO<span className="brand-sub"><i/>LAS VEGAS<i/></span></span></span>
}
