import {useEffect,useRef} from 'react'
import './dessert.css'

const clamp=(n:number)=>Math.min(1,Math.max(0,n))
export default function Dessert({book}:{book:()=>void}){
 const ref=useRef<HTMLElement>(null)
 useEffect(()=>{
  const section=ref.current!, stage=section.firstElementChild as HTMLElement
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  let frame=0
  function paint(){
   frame=0
   const rect=section.getBoundingClientRect()
   const p=reduced.matches?1:clamp(-rect.top/Math.max(1,rect.height-stage.offsetHeight))
   const set=(key:string,value:number)=>stage.style.setProperty('--'+key,String(value))
   const ease=(a:number,b:number)=>{const t=clamp((p-a)/(b-a));return t*t*(3-2*t)}
   set('pour',ease(.035,.245))
   set('drain',ease(.52,.69))
   set('glaze',ease(.228,.63))
   set('gleam',ease(.21,.33)*(1-ease(.67,.86)))
   set('cream',ease(.06,.32)-ease(.51,.76))
   set('burst',ease(0,.84))
   set('reveal',ease(.67,.82))
   set('progress',p)
   stage.toggleAttribute('data-ready',p>.74)
   stage.toggleAttribute('data-light',p>.19&&p<.64)
   stage.querySelectorAll<HTMLElement>('.sweet-nuts i').forEach((nut,i)=>{
    const t=clamp((p-.49-i*.017)/.19)
    const bounce=Math.sin(Math.PI*clamp((t-.84)/.16))
    nut.style.transform='translate(-50%,-50%) translate('+((1-t)*(i%2?10:-9))+'cqw,'+(-96*(1-Math.min(1,t/.84)**2)-bounce*2)+'cqw) rotate('+(i*53+300*t)+'deg)'
    nut.style.opacity=String(clamp(t*8))
   })
  }
  function schedule(){if(!frame)frame=requestAnimationFrame(paint)}
  paint()
  window.addEventListener('scroll',schedule,{passive:true})
  window.addEventListener('resize',schedule)
  reduced.addEventListener('change',schedule)
  return ()=>{cancelAnimationFrame(frame);window.removeEventListener('scroll',schedule);window.removeEventListener('resize',schedule);reduced.removeEventListener('change',schedule)}
 },[])
 return <section ref={ref} className="sweet"><div className="sweet-stage">
  <div className="sweet-intro" aria-hidden="true"><small>From the sweet kitchen</small>One last<br/><em>pour.</em></div>
  <div className="sweet-copy"><small>House dessert · ₹155</small><h2>Gulab<br/><em>jamun.</em></h2><p>Served warm in cardamom syrup with a scattering of pistachios.</p>
  <button className="v-btn" onClick={book} onFocus={()=>{const node=ref.current!;if(!matchMedia('(prefers-reduced-motion: reduce)').matches) window.scrollTo({top:scrollY+node.getBoundingClientRect().top+node.offsetHeight-node.firstElementChild!.clientHeight,behavior:'instant'})}}>Reserve a table ↗</button></div>
  <div className="sweet-dish">
   <img loading="lazy" width="1080" height="720" src="/art/jamun.webp?v=726ebc45" alt="Gulab jamun with pistachios in a copper bowl" onError={e=>{if(!e.currentTarget.src.endsWith('/gulab-jamun.webp')){e.currentTarget.classList.add('sweet-backup');e.currentTarget.src='/art/gulab-jamun.webp'}}}/>
   <div className="sweet-syrup" aria-hidden="true"/>
   <svg className="sweet-glaze" viewBox="0 0 540 360" aria-hidden="true">
    <defs><linearGradient id="saffron"><stop stopColor="#c45700"/><stop offset=".32" stopColor="#ffeeb1"/><stop offset=".53" stopColor="#ffa022"/><stop offset="1" stopColor="#9a3805"/></linearGradient></defs>
    <ellipse cx="267" cy="8" rx="11" ry="4" fill="url(#saffron)"/>
    <path d="M267 7 C247 10 233 28 237 50 S259 90 248 129 Q247 139 252 143" strokeWidth="7"/>
    <path d="M268 7 Q305 17 305 48 T317 94" strokeWidth="3"/>
    <path d="M263 9 C247 13 232 29 235 50 S257 92 246 127" strokeWidth="1.6" className="shine"/>
   </svg>
   <div className="sweet-nuts" aria-hidden="true">{[[44,16],[67,39],[29,42],[56,12],[36,48],[63,46],[49,22],[72,42],[26,48],[53,14],[39,39],[66,50]].map(([x,y],i)=>
    <i key={i} style={{left:x+'%',top:y+'%'}}/>)}</div>
  </div>
  <div className="sweet-line" aria-hidden="true"/>
 </div></section>
}
