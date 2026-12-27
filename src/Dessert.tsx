import {useEffect,useRef,useState} from 'react'
import './dessert.css'

export default function Dessert({book,back,name}:{book?:()=>void,back:()=>void,name:string}){
 const ref=useRef<HTMLElement>(null),host=useRef<HTMLDivElement>(null)
 const [active,activate]=useState(false)
 const [chapter,setChapter]=useState(0)
 useEffect(()=>{
  const el=ref.current!,frame=el.firstElementChild as HTMLElement,view=host.current!
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  let scene:ReturnType<typeof import('./JamunScene').build>|undefined
  let ticket=0,raf=0,lean=0,closed=false
  function paint(){
   raf=0
   if(!scene)return
   const rect=el.getBoundingClientRect()
   if(rect.bottom<0||rect.top>innerHeight)return
   const p=Math.min(1,Math.max(0,-rect.top/Math.max(1,rect.height-frame.clientHeight)))
   const cream=Math.max(0,Math.min(1,(p-.16)*8,(.78-p)*8))
   frame.style.setProperty('--cream',String(cream))
   frame.toggleAttribute('data-light',cream>.43)
   frame.style.setProperty('--s',String(p))
   setChapter(p<.23?0:p<.64?1:2)
   scene.draw(p,lean)
  }
  function update(){if(!raf)raf=requestAnimationFrame(paint)}
  function pointer(e:PointerEvent){if(e.pointerType==='mouse'){lean=e.clientX/innerWidth-.5;update()}}
  function fallback(){scene?.destroy();scene=undefined;activate(false);setChapter(0);frame.style.setProperty('--cream','0');frame.removeAttribute('data-light')}
  async function start(){
   const id=++ticket
   if(reduced.matches){fallback();return}
   try{
    const mod=await import('./JamunScene')
    if(closed||id!==ticket)return
    scene=mod.build(view);activate(true);update()
   }catch{if(!closed)fallback()}
  }
  const observer=new ResizeObserver(update);observer.observe(el)
  start()
  frame.addEventListener('pointermove',pointer)
  view.addEventListener('webglcontextlost',fallback,true)
  window.addEventListener('scroll',update,{passive:true})
  reduced.addEventListener('change',start)
  return ()=>{closed=true;cancelAnimationFrame(raf);scene?.destroy();observer.disconnect();frame.removeEventListener('pointermove',pointer);view.removeEventListener('webglcontextlost',fallback,true);window.removeEventListener('scroll',update);reduced.removeEventListener('change',start)}
 },[])
 function jump(id:string){
  const target=document.getElementById(id)
  target?.focus({preventScroll:true})
  target?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
 }
 const titles=[['Gulab','jamun.'],['Slow','pour.'],['Soft at','heart.']]
 return <section className={'ct-dessert'+(active?' live':'')} ref={ref}>
 <div className="ct-frame">
 <header><button className="ct-brand" onClick={back} aria-label="Back to Rayzr Studio">{name}</button>
 <button onClick={()=>jump('selection')}>Menu</button><button className="ct-story" onClick={()=>jump('story')}>Our story</button><button onClick={()=>jump('hours')}>Hours</button>
 {book&&<button className="ct-book" onClick={book}>Reserve ↗</button>}</header>
 <div className="ct-object" ref={host} role="img" aria-label="Gulab jamun with pistachios and cardamom syrup in a copper bowl">
 {!active&&<img src="/art/jamun.webp" alt=""/>}</div>
 <div className="ct-title">
 <small>Park Street · Kolkata &nbsp; / &nbsp; House dessert</small>
 <h1 key={chapter}>{titles[chapter][0]}<br/><em>{titles[chapter][1]}</em></h1>
 <p>{['A Kolkata favourite, served warm in a copper bowl.','A ribbon of golden syrup, fragrant with cardamom.','A tender centre beneath a caramelised crust, finished with pistachios.'][chapter]}</p>
 <button onClick={()=>jump('selection')}>Explore the menu ↘</button>
 </div>
 <div className="ct-foot"><button onClick={back}>← Rayzr Studio</button><span>{active&&chapter<2?'↓ Scroll to savour':'Gulab jamun · ₹155'}</span><span>0{chapter+1} — 03</span></div>
 </div></section>
}
