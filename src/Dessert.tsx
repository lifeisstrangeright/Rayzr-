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
   set('pour',clamp(p*3.6)-clamp((p-.52)*4))
   set('drain',clamp((p-.52)*4))
   set('cream',clamp((p-.08)*5)-clamp((p-.56)*4))
   set('burst',1-Math.pow(1-clamp((p-.26)*1.8),2))
   set('reveal',clamp((p-.59)*4))
   set('progress',p)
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
  <svg width="0" height="0" aria-hidden="true"><defs><clipPath id="bowl-edge" clipPathUnits="objectBoundingBox"><path d="M.33 .16 Q.39 0 .49 .005 Q.61 0 .66 .16 C.86 .19 .99 .31 .95 .46 Q.87 .76 .70 .85 Q.79 .99 .5 1 Q.21 .99 .30 .85 Q.13 .76 .05 .46 Q-.03 .24 .33 .16Z"/></clipPath></defs></svg>
  <div className="sweet-dish">
   <img loading="lazy" src="/art/jamun.webp" alt="Gulab jamun with pistachios in a copper bowl"/>
   <div className="sweet-syrup" aria-hidden="true"/>
   <div className="sweet-nuts" aria-hidden="true">{Array.from({length:22},(_,i)=>{
    const a=i*2.4,r=28+i%5*7
    return <i key={i} style={{transform:'translate(-50%,-50%) translate(calc(var(--burst) * '+Math.cos(a)*r+'cqw),calc(var(--burst) * '+(Math.sin(a)*r*.7-20)+'cqw + var(--progress) * var(--progress) * 24cqw)) rotate(calc(var(--burst) * '+i*47+'deg))'}}/>
   })}</div>
  </div>
  <div className="sweet-line" aria-hidden="true"/>
 </div></section>
}
