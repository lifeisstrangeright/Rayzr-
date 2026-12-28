import {useEffect,useRef,useState,type CSSProperties} from 'react'
import {catalog,brands} from './catalog'
import './salon.css'

const menu=catalog.aura
const groups=[['Hair',[0,1,2,3]],['Skin & grooming',[4,5]],['Occasion',[6,7]]] as const
const services=[[0,0],[2,1],[5,5],[6,8]]
const clamp=(v:number)=>Math.max(0,Math.min(v,1))
function ramp(p:number,a:number,b:number){const t=clamp((p-a)/(b-a));return t*t*(3-2*t)}
type Props={name:string,line:string,category:string,accent:string,logo:string,hide:number[],choose:(i:number)=>void,open:(s:string)=>void,back:()=>void,quote:()=>void}

export default function Salon({name,line,category,accent,logo,hide,choose,open,back,quote}:Props){
 const root=useRef<HTMLDivElement>(null)
 const [expanded,toggle]=useState(false)
 const available=menu.findIndex((_,i)=>!hide.includes(i))
 const book=()=>{toggle(false);if(available>=0)choose(available)}
 function go(id:string){
  toggle(false)
  const el=document.getElementById(id)
  if(!el)return
  el.focus({preventScroll:true})
  const behavior=matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'
  if(id==='prices' && behavior==='smooth' && innerWidth>=768 && innerHeight>=760){
   window.scrollTo({top:scrollY+el.getBoundingClientRect().top+el.offsetHeight-innerHeight,behavior})
  }else el.scrollIntoView({behavior})
 }
 useEffect(()=>{
  const page=root.current!,walk=page.querySelector<HTMLElement>('.au-track')!,stage=page.querySelector<HTMLElement>('.au-stage')!
  const end=page.querySelector<HTMLElement>('.au-welcome')!,prices=page.querySelector<HTMLElement>('.au-prices')!
  const columns=[...page.querySelectorAll<HTMLElement>('.au-column')]
  const cards=[...page.querySelectorAll<HTMLElement>('.au-card')]
  const still=matchMedia('(prefers-reduced-motion: reduce)')
  let frame=0
  function paint(){
   frame=0
   const h=innerHeight,short=innerWidth<=767||h<760
   const rect=walk.getBoundingClientRect(),height=stage.offsetHeight
   const p=still.matches?1:clamp(-rect.top/Math.max(1,rect.height-2.35*height))
   const set=(k:string,n:number)=>stage.style.setProperty('--'+k,String(n))
   set('push',ramp(p,0,.38));set('pass',ramp(p,.27,.37));set('aisle',ramp(p,.28,.73))
   set('chair',ramp(p,.64,.73));set('settle',ramp(p,.65,.96));set('leave',ramp(p,0,.17))
   set('welcome',ramp(p,.75,.94));set('p',p)
   end.inert=p<.8
   page.classList.toggle('au-dark',rect.bottom-height<76)
   const box=prices.getBoundingClientRect()
   const progress=clamp(-box.top/Math.max(1,box.height-h))
   columns.forEach((node,i)=>{
    const b=node.getBoundingClientRect()
    const print=still.matches?1:short?clamp((.95*h-b.top)/Math.min(.55*h,335)):clamp((progress-.095*i)/.75)
    node.style.setProperty('--print',String(print))
   })
   cards.forEach((node,i)=>{
    const b=node.getBoundingClientRect()
    const t=still.matches?1:clamp((h-b.top)/(.52*h)-(short?i%2:i)*.055)
    node.style.setProperty('--rise',String((1-t)**3))
   })
  }
  const schedule=()=>{if(!frame)frame=requestAnimationFrame(paint)}
  const ro=new ResizeObserver(schedule);ro.observe(page)
  addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule);still.addEventListener('change',schedule)
  paint()
  return ()=>{ro.disconnect();cancelAnimationFrame(frame);removeEventListener('scroll',schedule);removeEventListener('resize',schedule);still.removeEventListener('change',schedule)}
 },[hide])
 return <div className="aura-page" ref={root} style={{'--petal':accent} as CSSProperties} onKeyDown={e=>{if(e.key==='Escape')toggle(false)}}>
 <header className={'au-nav'+(expanded?' au-open':'')}>
 <button aria-expanded={expanded} aria-controls="au-links" onClick={()=>toggle(!expanded)}><span aria-hidden>{expanded?'×':'☰'}</span> {expanded?'Close':'Menu'}</button>
 <button className="au-logo" onClick={()=>go('v-top')}>{logo?<img alt={name} src={logo}/>:name}</button>
 <button className="au-book" disabled={available<0} onClick={book}>Book now ↗</button>
 <nav id="au-links" hidden={!expanded}>{[['story','Our studio'],['selection','Services'],['prices','Prices'],['hours','Visit']].map(([id,title])=><button key={id} onClick={()=>go(id)}>{title}</button>)}<button onClick={back}>← Rayzr Studio</button></nav>
 </header>
 <div className="au-track" id="v-top" tabIndex={-1}><section className="au-stage">
 <div className="au-scene" aria-hidden="true"><img src="/art/auraScene0.webp" fetchPriority="high" alt=""/><img src="/art/auraScene1.webp" fetchPriority="low" alt=""/><img src="/art/auraScene2.webp" fetchPriority="low" alt=""/></div>
 <div className="au-start"><small>Bandra West · Mumbai</small><h1>{line}</h1><span>Scroll to step inside ↓</span></div>
 <div className="au-welcome"><p>Your chair is ready.</p><div>
 <button className="au-book" disabled={available<0} onClick={book}>Book a visit ↗</button><button onClick={()=>go('prices')}>See prices</button><button onClick={()=>go('story')}>Our studio</button></div></div>
 <div className="au-meter"/></section></div>
 <div className="au-sheet">
 <section id="story" tabIndex={-1} className="au-story"><div><em>Our studio</em><h2>It starts with a conversation.</h2>
 <p>Tell us how you wear your hair on a Monday morning. Show us the look you saved for your wedding. At our Bandra studio, Ira, Nisha and Aman shape each visit around you.</p>
 <button className="au-book" disabled={available<0} onClick={book}>Meet your stylist ↗</button></div>
 <img src="/art/aura7.webp" loading="lazy" alt="Blush salon chairs and arched mirrors at AURA"/></section>
 <section id="selection" tabIndex={-1}><div className="au-row"><h2>In the chair</h2><button onClick={()=>go('prices')}>All prices ↓</button></div>
 <div className="au-grid">{services.filter(([i])=>!hide.includes(i)).map(([i,pic])=><button className="au-card" key={i} onClick={()=>choose(i)}><span><img src={'/art/aura'+pic+'.webp'} alt="" loading="lazy"/></span><strong>{menu[i][0]} ↗</strong><small>{menu[i][3].split(' ·')[0]} · ₹{menu[i][1].toLocaleString('en-IN')}</small></button>)}</div></section>
 <section className="au-prices" id="prices" tabIndex={-1}><div><div className="au-row"><h2>Service prices</h2><button className="au-book" onClick={book} disabled={available<0}>Book now ↗</button></div>
 <div className="au-print">{groups.map(([title,ids])=>{
  const rows=ids.filter(i=>!hide.includes(i))
  if(!rows.length)return null
  return <article className="au-column" key={title}><div className="au-machine" aria-hidden="true">
  <div>{title}</div><div>{'789C456+123='.split('').map(k=><b key={k}>{k}</b>)}<b>INR</b></div></div>
  <div className="au-slot"><div className="au-paper"><h3>{name} / {title}</h3>
  {rows.map(i=><button key={i} onClick={()=>choose(i)}><span>{menu[i][0]}<small>{menu[i][3].split(' ·')[0]}</small></span><b>{menu[i][3].includes('from')&&'From '}₹{menu[i][1].toLocaleString('en-IN')}</b></button>)}
  <small>Select a service to book ↗</small></div></div></article>})}</div></div></section>
 <footer id="hours" tabIndex={-1}><small>{category} · {brands.aura[2]}</small><h2>{name}</h2><p>Open daily · {brands.aura[3]}</p><button className="au-book" onClick={book} disabled={available<0}>Book a visit ↗</button>
 <div><button onClick={back}>← Rayzr Studio</button><button onClick={()=>open('Personalise')}>Personalise demo</button><button onClick={quote}>Get a similar site ↗</button><button onClick={()=>go('v-top')}>Back to top ↑</button></div></footer>
 </div></div>
}