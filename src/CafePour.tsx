import {useEffect,useRef,useState} from 'react'
import {ArrowDown,ArrowRight,ArrowLeft} from 'lucide-react'
import './cafePour.css'

type Props={line:string,menu:ReadonlyArray<readonly [string,number,...unknown[]]>,hide:number[],images:Record<string,string>,choose:(i:number)=>void,jump:(id:string)=>void}
const ease=(x:number,a:number,b:number)=>{
 const t=Math.max(0,Math.min(1,(x-a)/(b-a)))
 return t*t*(3-2*t)
}

export default function CafePour({line,menu,hide,images,choose,jump}:Props){
 const scene=useRef<HTMLDivElement>(null)
 const [selected,select]=useState(0),start=useRef(0)
 const ids=[1,7,13,3,10,14].filter(i=>!hide.includes(i))
 if(!ids.length)menu.forEach((_,i)=>{if(ids.length<6&&!hide.includes(i))ids.push(i)})
 const n=ids.length,index=selected%n||0,item=menu[ids[index]]
 const move=(step:number)=>{if(n)select((index+step+n)%n)}
 useEffect(()=>{
  const el=scene.current!,hero=el.parentElement!,track=hero.parentElement!
  const intro=el.querySelector<HTMLElement>('.cp-title')!,ring=el.querySelector<HTMLElement>('.cp-menu')!
  let raf=0,last=-1
  function draw(){
   raf=0
   const box=track.getBoundingClientRect(),still=!!el.closest('.v-still')
   const p=still?0:Math.max(0,Math.min(1,-box.top/Math.max(1,box.height-hero.offsetHeight)))
   if(last===p&&!still&&p!==0)return
   last=p
   const set=(key:string,v:number)=>el.style.setProperty('--'+key,String(v))
   set('retreat',ease(p,.015,.22))
   set('zoom',ease(p,0,.42));set('night',ease(p,.19,.46))
   set('closeup',ease(p,.14,.67));set('pass',ease(p,.35,.47));set('brew',ease(p,.35,.47))
   set('slide',ease(p,.4,.58));set('close',ease(p,.44,.83));set('notes',ease(p,.44,.57)-ease(p,.69,.81))
   set('iris',ease(p,.74,.93));set('land',still?1:ease(p,.77,.97))
   set('meter',p)
   intro.inert=!still&&p>.14;ring.inert=!still&&p<.91
  }
  const schedule=()=>{if(!raf)raf=requestAnimationFrame(draw)}
  const observer=new ResizeObserver(schedule);observer.observe(track)
  window.addEventListener('scroll',schedule,{passive:true});draw()
  return ()=>{observer.disconnect();cancelAnimationFrame(raf);window.removeEventListener('scroll',schedule)}
 },[])
 const [title,...rest]=line.split('. ')
 return <div ref={scene} className="cp">
  <div className="cp-title">
   <small>Indiranagar · Bengaluru</small>
   <h1>{title}{rest.length>0&&'.'}<em>{rest.join('. ')}</em></h1>
   <button className="v-btn" onClick={()=>jump('selection')}>Explore the menu <ArrowRight/></button>
  </div>
  <div className="cp-film" aria-hidden="true">
   <div className="cp-cup"><img src="/art/cup.webp" alt="" fetchPriority="high"/></div>
   <div className="cp-roast"><img src="/art/pour1.webp" alt="" loading="lazy"/></div>
   {[[9,81,34,0],[86,31,47,1],[70,95,35,2],[30,119,59,3],[94,89,25,0],[13,51,21,2],[54,140,18,1]].map(([x,y,w,i],k)=><i key={k} className="cp-bean" style={{left:x+'%',top:y+'%',width:w*.35+'vmin',rotate:(k*68)+'deg',backgroundPosition:(i%2)*100+'% '+(i>1?100:0)+'%',transform:'translate(-50%,calc(-'+(y+30)+'svh * var(--closeup,0))) rotate(calc(95deg * var(--zoom)))'}}/>)}
   <div className="cp-notes"><small>Chikkamagaluru · Medium roast</small><strong>House<br/><em>cappuccino.</em></strong><span>Double espresso · Silky foam</span></div>
  </div>
  <div className="cp-hint"><ArrowDown/> Scroll to discover</div>
  <div className="cp-menu" role="region" aria-label="Popular menu items" onKeyDown={e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();move(e.key==='ArrowRight'?1:-1)}}}>
   <h2>Popular <em>picks.</em></h2>
   {item&&<><div className="cp-wheel" onTouchStart={e=>start.current=e.touches[0].clientX} onTouchEnd={e=>{const delta=start.current-e.changedTouches[0].clientX;if(Math.abs(delta)>40)move(Math.sign(delta))}}>
    {ids.map((id,i)=>{
     const pos=(i-index+n+Math.floor(n/2))%n-Math.floor(n/2)
     return <button key={id} className="cp-card" tabIndex={pos===0?0:-1} aria-hidden={Math.abs(pos)>1} aria-label={(pos?'Show ':'Select ')+menu[id][0]} data-place={Math.max(-2,Math.min(2,pos))} onClick={()=>pos?select(i):choose(id)}>
      <img src={'/art/'+images[menu[id][0]]+'.webp'} alt="" loading="lazy"/>
     </button>
    })}
   </div>
   <div className="cp-detail">
    {n>1&&<button aria-label="Previous pick" onClick={()=>move(-1)}><ArrowLeft/></button>}
    <button className="cp-order" onClick={()=>choose(ids[index])} aria-live="polite">{item[0]}<small>₹{item[1]} · Select item ↗</small></button>
    {n>1&&<button aria-label="Next pick" onClick={()=>move(1)}><ArrowRight/></button>}
   </div></>}
   <button className="cp-full" onClick={()=>jump('selection')}>Full menu <ArrowDown/></button>
  </div>
  <div className="cp-meter"/>
 </div>
}
