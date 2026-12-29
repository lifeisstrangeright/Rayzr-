import {useEffect,useLayoutEffect,useRef,useState,type CSSProperties} from 'react'
import {catalog,brands} from './catalog'
import {createWalk} from './auraWalk'
import './salon.css'

const menu=catalog.aura
const groups=[['Hair',[0,1,2,3]],['Skin & grooming',[4,5]],['Occasion',[6,7]]] as const
const services=[
 {i:0,pic:0,text:'Layers that hold their shape in Mumbai humidity.'},
 {i:2,pic:2,text:'A shade matched to your roots in natural light.'},
 {i:5,pic:5,text:'A clean neckline and a precise taper.'},
 {i:6,pic:8,text:'A low bun, fresh mogra and a secure dupatta.'}
]
const links=[['story','Story'],['selection','Services'],['prices','Prices'],['hours','Visit']]
const money=(n:number)=>'₹'+n.toLocaleString('en-IN')
const clamp=(v:number)=>Math.max(0,Math.min(v,1))
type Props={name:string,line:string,category:string,accent:string,logo:string,hide:number[],choose:(i:number)=>void,open:(s:string)=>void,back:()=>void,quote:()=>void}
function Clips(){return <><video muted playsInline preload="none"/><video muted playsInline preload="none"/></>}

export default function Salon({name,line,category,accent,logo,hide,choose,open,back,quote}:Props){
 const root=useRef<HTMLDivElement>(null),cancel=useRef(()=>{})
 const [expanded,toggle]=useState(false)
 const available=menu.findIndex((_,i)=>!hide.includes(i))
 const book=()=>{toggle(false);if(available>=0)choose(available)}
 function go(id:string){
  toggle(false);cancel.current()
  const el=document.getElementById(id)
  if(!el)return
  el.focus({preventScroll:true})
  const from=scrollY,box=el.getBoundingClientRect()
  const target=from+box.top+(id==='prices'?Math.max(0,box.height-innerHeight)*(getComputedStyle(el.firstElementChild!).position==='sticky'?1:0):0)
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){scrollTo({top:target,behavior:'instant'});return}
  let timer=0
  const start=performance.now(),duration=Math.min(2200,460+Math.abs(target-from)*.42)
  const move=(now:number)=>{
   const t=clamp((now-start)/duration)
   scrollTo({top:from+(target-from)*(1-(1-t)**4),behavior:'instant'})
   if(t<1)timer=requestAnimationFrame(move)
  }
  timer=requestAnimationFrame(move)
  cancel.current=()=>cancelAnimationFrame(timer)
 }
 useLayoutEffect(()=>{
  const prev=history.scrollRestoration
  history.scrollRestoration='manual';scrollTo({top:0,behavior:'instant'})
  const stop=()=>cancel.current()
  const events=['wheel','touchstart','keydown','pointerdown']
  events.forEach(key=>addEventListener(key,stop,{passive:true}))
  return ()=>{stop();history.scrollRestoration=prev;events.forEach(key=>removeEventListener(key,stop))}
 },[])
 useLayoutEffect(()=>{
  if(!expanded)return
  const old=document.documentElement.style.overflow
  document.documentElement.style.overflow='hidden'
  const page=root.current!
  const close=()=>{toggle(false);page.querySelector<HTMLButtonElement>('.au-toggle')?.focus()}
  const handle=(e:KeyboardEvent)=>{
   if(e.key==='Escape')close()
   if(e.key==='Tab'){
    const buttons=Array.from(page.querySelectorAll<HTMLButtonElement>('.au-nav button:enabled'))
    if(e.shiftKey&&document.activeElement===buttons[0]){e.preventDefault();buttons.at(-1)?.focus()}
    else if(!e.shiftKey&&document.activeElement===buttons.at(-1)){e.preventDefault();buttons[0].focus()}
   }
  }
  addEventListener('keydown',handle)
  return ()=>{document.documentElement.style.overflow=old;removeEventListener('keydown',handle)}
 },[expanded])
 useEffect(()=>{
  const page=root.current!,stage=page.querySelector<HTMLElement>('.au-stage')!
  const walk=stage.parentElement!,sheet=page.querySelector<HTMLElement>('.au-sheet')!
  const end=page.querySelector<HTMLElement>('.au-welcome')!,prices=page.querySelector<HTMLElement>('.au-prices')!
  const columns=[...page.querySelectorAll<HTMLElement>('.au-column')].map(node=>({
   node,lcd:node.querySelector('output')!,paper:node.querySelector<HTMLElement>('.au-paper')!,rows:[...node.querySelectorAll('button')]
  }))
  const cards=[...page.querySelectorAll<HTMLElement>('.au-card')]
  const still=matchMedia('(prefers-reduced-motion: reduce)')
  let frame=0,last=0,p=0
  const schedule=()=>{if(!frame)frame=requestAnimationFrame(paint)}
  const film=createWalk(page,schedule,still)
  function paint(now:number){
   frame=0
   const h=innerHeight,rect=walk.getBoundingClientRect(),height=stage.offsetHeight
   const target=clamp(-rect.top/(height*1.2))
   const delta=Math.min(55,now-last);last=now
   p=still.matches||Math.abs(p-target)<.0005?target:p+(target-p)*(1-Math.exp(-delta/95))
   if(p!==target)schedule()
   const edge=sheet.getBoundingClientRect().top
   const ready=p>=.995&&edge>0
   page.style.setProperty('--mark',String(clamp((p-.14)/.10)))
   stage.style.setProperty('--cue',String(1-clamp(p/.06)))
   page.classList.toggle('au-light',edge<40)
   stage.classList.toggle('au-ready',ready)
   end.inert=!ready
   film.draw(p,edge>0)
   const box=prices.getBoundingClientRect()
   const pinned=getComputedStyle(prices.firstElementChild!).position==='sticky'
   const progress=clamp(-box.top/Math.max(1,box.height-h))
   columns.forEach(({node,lcd,paper,rows},i)=>{
    const t=still.matches||node.matches(':focus-within')?1:!pinned?clamp((.92*h-node.getBoundingClientRect().top)/(.55*h)):clamp((progress-[0,.04,.12][i])/.88)
    node.style.setProperty('--print',String(t))
    const total=rows.reduce((sum,row)=>sum+(t*paper.offsetHeight>=row.offsetTop+row.offsetHeight*.7?Number(row.dataset.price):0),0)
    if(lcd.textContent!==money(total))lcd.textContent=money(total)
   })
   cards.forEach((node,i)=>{
    const t=still.matches?1:clamp((h-node.getBoundingClientRect().top)/(.6*h)-(innerWidth<1024?i%2:i)*.055)
    node.style.setProperty('--rise',String((1-t)**3))
   })
  }
  const ro=new ResizeObserver(schedule);ro.observe(page);ro.observe(stage)
  const io=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('au-seen');io.unobserve(e.target)}}),{threshold:.2})
  page.querySelectorAll('.au-reveal').forEach(n=>io.observe(n))
  addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule)
  document.addEventListener('visibilitychange',schedule);page.addEventListener('focusin',schedule);page.addEventListener('focusout',schedule)
  still.addEventListener('change',schedule);schedule()
  return ()=>{ro.disconnect();io.disconnect();film.destroy();cancelAnimationFrame(frame);removeEventListener('scroll',schedule);removeEventListener('resize',schedule);document.removeEventListener('visibilitychange',schedule);page.removeEventListener('focusin',schedule);page.removeEventListener('focusout',schedule);still.removeEventListener('change',schedule)}
 },[hide])
 return <div className="aura-page" ref={root} style={{'--metal':accent===brands.aura[7]?'#b8893a':accent} as CSSProperties}>
 <header className={'au-nav'+(expanded?' au-open':'')}>
 <button className="au-toggle" aria-label={expanded?'Close menu':'Open menu'} aria-expanded={expanded} aria-controls="au-links" onClick={()=>toggle(!expanded)}><i/><i/><i/></button>
 <button className="au-quick" onClick={()=>go('prices')}>Book now</button>
 <button className="au-logo" aria-label={name+' home'} onClick={()=>go('v-top')}>{logo?<img alt={name} src={logo}/>:name}</button>
 <nav id="au-links" inert={!expanded} aria-label="Salon">
 {links.map(([id,title])=><button key={id} onClick={()=>go(id)}>{title}</button>)}
 <button className="au-back" onClick={back}>← Rayzr Studio</button></nav>
 </header>
 <div className="au-track" id="v-top" tabIndex={-1}><section className="au-stage">
 <h1 className="sr-only">{name} · {category} in Bandra West, Mumbai</h1>
 <div className="au-scene" aria-hidden="true">{[0,1,2].map(i=><img key={i} src={'/art/auraScene'+i+'.webp'} fetchPriority={i===0?'high':'low'} alt=""/>)}
 <canvas/><div className="au-idle"><Clips/></div></div>
 <div className="au-cue"><small>Bandra West · Mumbai</small><span>Scroll to step inside</span><svg width="28" height="15" viewBox="0 0 28 15" fill="none" aria-hidden><path d="M1 1L14 13L27 1" stroke="currentColor" strokeWidth="2"/></svg></div>
 <div className="au-welcome"><p>Your chair is ready.</p><div>
 <button className="au-book" onClick={()=>go('prices')}>Book now</button><button onClick={()=>go('prices')}>See prices</button><button onClick={()=>go('story')}>Our story</button></div></div>
 </section></div>
 <div className="au-sheet">
 <section id="story" tabIndex={-1} className="au-story"><div className="au-reveal"><em>Our story</em><h2>{line===brands.aura[1]?<>Born in<br/>Bandra.<br/>Made for<br/>you.</>:line}</h2>
 <p>At {name}, a cut starts with a question. How do you wear your hair on the local, at work, or out on a monsoon evening? Ira, Nisha and Aman plan around your routine, from an everyday taper to a bridal bun threaded with fresh mogra.</p>
 <button className="au-book" onClick={()=>go('prices')}>Book now</button></div>
 <div className="au-detail"><img src="/art/aura1.webp" loading="lazy" alt="A stylist and client comparing hair colour swatches in Bandra"/><Clips/></div></section>
 <section id="selection" tabIndex={-1} aria-label="Services"><div className="au-grid">
 {services.filter(({i})=>!hide.includes(i)).map(({i,pic,text})=><button className="au-card" key={i} onClick={()=>choose(i)}><span><img src={'/art/aura'+pic+'.webp'} alt="" loading="lazy"/></span><strong>{i===2?'Root colour':menu[i][0]}</strong><small>{text}</small></button>)}</div></section>
 <section className="au-prices" id="prices" tabIndex={-1}><div><div className="au-row au-reveal"><h2>See our price list.</h2><button className="au-book" onClick={book} disabled={available<0}>Book now</button></div>
 <div className="au-print">{groups.map(([title,ids])=>{
  const rows:number[]=ids.filter(i=>!hide.includes(i))
  if(!rows.length)return null
  return <article className="au-column" key={title}><div className="au-machine" aria-hidden="true">
  <output>₹0</output><div>{'789C456+123='.split('').map(k=><b key={k}>{k}</b>)}<b>Total</b></div></div>
  <div className="au-slot"><div className="au-paper"><h3>{name}<small>{title}</small></h3>
  {rows.map(i=><button key={i} data-price={menu[i][1]} onClick={()=>choose(i)}><span>{menu[i][0]}<small>{menu[i][3].split(' ·')[0]}</small></span><b>{menu[i][3].includes('from')&&'From '}{money(menu[i][1])}</b></button>)}
  <div><b>Total</b><b>{money(rows.reduce((n,i)=>n+menu[i][1],0))}</b></div><small>Tap a service to book</small></div></div></article>})}</div></div></section>
 <footer id="hours" tabIndex={-1}><small>{category} · {brands.aura[2]}</small><h2>{name}</h2><p>Open daily · {brands.aura[3]}</p><button className="au-book" onClick={book} disabled={available<0}>Book a visit</button>
 <div><button onClick={back}>← Rayzr Studio</button><button onClick={()=>open('Personalise')}>Personalise demo</button><button onClick={quote}>Get a similar site ↗</button><button onClick={()=>go('v-top')}>Back to top ↑</button></div></footer>
 </div></div>
}
