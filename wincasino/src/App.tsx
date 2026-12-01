import { useState } from 'react'
import { Brand, Icon } from './Icons'
import { useDemoCredits } from './credits'
import { GameRoom } from './GameRoom'
import { games, artwork } from './games'
import type { Game } from './games'
import './App.css'

function loadFavorites():string[] {
  try {
    const saved:unknown = JSON.parse(localStorage.getItem('win-casino-favorites') ?? '[]')
    return Array.isArray(saved) ? saved.filter((id) => games.some(game => game.id === id)) : []
  } catch { return [] }
}

function App() {
  const wallet = useDemoCredits()
  const [favorites,setFavorites] = useState(loadFavorites)
  const [active,setActive] = useState('Casino lobby')
  const [filter,setFilter] = useState('All games')
  const [game,setGame] = useState<Game | null>(null)
  function navigate(to:string) {
    setActive(to)
    setFilter('All games')
    if(to==='Casino lobby') window.scrollTo({top:0, behavior:'smooth'})
    else document.getElementById(to==='Jackpots'?'jackpot':'collection')?.scrollIntoView({behavior:'smooth'})
  }
  function toggleFavorite(id:string) {
    const next = favorites.includes(id) ? favorites.filter(x=>x!==id) : [...favorites,id]
    setFavorites(next)
    try { localStorage.setItem('win-casino-favorites', JSON.stringify(next)) } catch { /* Favorites remain available for the session. */ }
  }
  const visible = games.filter(g=>(filter==='All games' || g.category===filter) && (active!=='Favorites' || favorites.includes(g.id)))
  return <>
    <header className="top"><div className="header-inner">
      <a className="brand-link" href="#home" aria-label="Win Casino home" onClick={event=>{event.preventDefault();navigate('Casino lobby')}}><Brand/></a>
      <nav aria-label="Main navigation">
        {(['Casino lobby','Jackpots','Favorites'] as const).map((name,i)=><button key={name} onClick={()=>navigate(name)} aria-current={active===name?'page':undefined} className={active===name?'nav-link selected':'nav-link'}><Icon name={(['lobby','trophy','heart'] as const)[i]}/>{name}</button>)}
      </nav>
      <button className="quick ruby" onClick={()=>setGame(games[Math.floor(Math.random()*games.length)])}><Icon name="dice" size={19}/>Quick play</button>
    </div></header>
    <main id="home">
      <section className="hero frame" aria-label="Vegas Royale featured game">
        <h1 className="sr-only">Vegas Royale at Win Casino</h1>
        <img className="hero-art" src="/art/vegas-royale.webp" width="2172" height="724" alt="Vegas Royale in gold marquee letters beside a glowing 777 jackpot machine" fetchPriority="high"/>
        <div className="hero-shimmer" aria-hidden="true"/>
        <button className="main-cta" onClick={()=>setGame(games[0])}><Icon name="play" size={20}/>PLAY NOW</button>
        <span className="corner tl"/><span className="corner tr"/><span className="corner bl"/><span className="corner br"/>
      </section>
      <section className="collection" id="collection">
        <div className="collection-head"><div className="heading-group"><span className="eyebrow"><span className="mini-rule"/> THE GAMING FLOOR</span><h2>{active==='Favorites'?'Your Favorites':'Game Collection'}</h2></div>
        <div className="filters" aria-label="Game categories">{['All games','Slots','Table games','Specialty'].map(f=><button key={f} onClick={()=>setFilter(f)} aria-pressed={f===filter}>{f}</button>)}</div></div>
        <div className="game-grid">{visible.map(g=><article className="game-card" key={g.id}>
          <div className="poster"><button className="poster-launch" aria-label={'Play '+g.name} onClick={()=>setGame(g)}><img width="768" height="341" src={artwork(g)} alt={g.name+' game artwork'}/></button><button className="favorite" aria-label={(favorites.includes(g.id)?'Remove from':'Add to')+' favorites: '+g.name} aria-pressed={favorites.includes(g.id)} onClick={()=>toggleFavorite(g.id)}><Icon name="heart" size={16}/></button></div>
          <div className="card-foot"><div><h3>{g.name}</h3><span>{g.genre}</span></div><button className="card-play ruby" onClick={()=>setGame(g)} aria-label={'Play '+g.name+' demo'}><Icon name="play" size={13}/>PLAY</button></div>
        </article>)}</div>
        {!visible.length && <div className="empty"><Icon name="heart" size={30}/><h3>{favorites.length?'No favorites in this category':'Your favorites belong here'}</h3><p>Save a game with the heart on its poster.</p><button className="ruby" onClick={()=>{setActive('Casino lobby');setFilter('All games')}}>Browse games</button></div>}
      </section>
      <section className="jackpot frame" id="jackpot" aria-labelledby="jackpot-title"><span className="eyebrow"><i/>FEATURED JACKPOT<i/></span><h2 id="jackpot-title">Grand Jackpot</h2><strong className="jackpot-amount">$1,284,750<span>.00</span></strong><button className="ruby jackpot-play" onClick={()=>setGame(games[5])}><Icon name="play" size={14}/>Play Jackpot Treasure</button><span className="corner tl"/><span className="corner tr"/><span className="corner bl"/><span className="corner br"/></section>
    </main>
    <footer><span>Win Casino <b>♦</b> Las Vegas</span><small>Free-play casino experience</small><span className="suits" aria-hidden="true">♠　♥　♦　♣</span></footer>
    {game && <GameRoom wallet={wallet} game={game} onClose={()=>setGame(null)}/>}
  </>
}
export default App
