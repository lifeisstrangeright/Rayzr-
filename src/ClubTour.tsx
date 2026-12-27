import {useEffect,useState,useRef} from 'react'
import {Dumbbell, Sun, Moon, ArrowDown, ArrowLeft, ArrowRight} from 'lucide-react'
import './clubTour.css'

const zones=[
  {name:'Boxing', photo:4, x:21, y:62, text:'Explore the bag area with Rehan and ask about Tuesday conditioning at 6 pm.'},
  {name:'Coaching', photo:2, x:80, y:66, text:'Meet a coach for a floor walk and discuss which sessions fit your week.'},
  {name:'Group studio', photo:1, x:50, y:52, text:'Meet the group on the central training floor for Monday strength sessions at 7 am.'},
  {name:'Strength', photo:0, x:28, y:34, text:'Find the squat racks and free weights. Ask Aditi for a first walk through the barbell setup.'},
  {name:'Cardio', photo:3, x:70, y:34, text:'Choose a treadmill for a warm-up or a longer session at your own pace.'},
]
type Props={selected:string[],change:(names:string[])=>void,book?:()=>void,name:string,back:()=>void}
export default function ClubTour({selected,change,book,name,back}:Props){
 const section=useRef<HTMLElement>(null),host=useRef<HTMLDivElement>(null)
 const [stop,setStop]=useState(0),[lit,light]=useState(true),[plan,showPlan]=useState(false)
 const [live,enable]=useState(false)
 const [pins,showPins]=useState(true)
 const control=useRef({lit:true,pan:0,plan:false,draw:()=>{},position:0})
 const zone=zones[stop-2]
 const c=control.current
 function go(n:number){
  const el=section.current!
  if(n>6){document.getElementById('selection')?.scrollIntoView();return}
  n=Math.max(0,n)
  c.pan=0;c.plan=false;showPlan(false)
  if(!live){setStop(n);showPins(!n);return}
  const y=scrollY+el.getBoundingClientRect().top
  window.scrollTo({top:y+(el.offsetHeight-el.firstElementChild!.clientHeight)*n/6,behavior:'smooth'})
  c.draw()
 }
 useEffect(()=>{
  const el=section.current!,track=el.firstElementChild as HTMLElement,view=host.current!
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  let scene:ReturnType<typeof import('./GymScene').build>|undefined
  let frame=0,closed=false,version=0
  function update(){
   frame=0
   if(!scene)return
   const r=el.getBoundingClientRect()
   if(r.bottom<0||r.top>innerHeight)return
   const p=Math.min(6,Math.max(0,-r.top/Math.max(1,r.height-track.clientHeight)*6))
   if(Math.abs(p-c.position)>.001){
    if(c.plan){c.plan=false;showPlan(false)}
    c.pan*=Math.exp(-Math.abs(p-c.position)*5)
   }
   c.position=p
   setStop(Math.round(p));showPins(p<.002||c.plan)
   track.style.setProperty('--tour-progress',String(p/6))
   scene.draw(p,c.pan,c.lit,c.plan)
  }
  function schedule(){if(!frame)frame=requestAnimationFrame(update)}
  c.draw=schedule
  function fallback(){
   scene?.destroy();scene=undefined;enable(false);setStop(0);showPins(true);showPlan(false);c.plan=false
  }
  async function start(){
   const ticket=++version
   if(reduced.matches){fallback();return}
   try{
    const mod=await import('./GymScene')
    if(closed||ticket!==version)return
    scene=mod.build(view);enable(true);schedule()
   }catch{if(!closed)fallback()}
  }
  const observer=new ResizeObserver(schedule)
  observer.observe(el)
  start()
  view.addEventListener('webglcontextlost',fallback,true)
  window.addEventListener('scroll',schedule,{passive:true})
  reduced.addEventListener('change',start)
  return ()=>{closed=true;cancelAnimationFrame(frame);scene?.destroy();observer.disconnect();window.removeEventListener('scroll',schedule);reduced.removeEventListener('change',start);view.removeEventListener('webglcontextlost',fallback,true)}
 },[c])
 const drag=useRef(0)
 function pan(delta:number){const limit=stop?1.05:.32;c.pan=Math.max(-limit,Math.min(limit,c.pan+delta));c.draw()}
 const current=plan?undefined:zone
 return <section className={'id-walk'+(live?' live':'')+(lit?'':' night')} id="club-tour" ref={section} aria-label="Iron District virtual tour" tabIndex={0}
 onKeyDown={e=>{
  if(e.ctrlKey||e.altKey||e.metaKey)return
  const k=e.key.toLowerCase()
  if(k==='w'||k==='arrowdown')go(stop+1)
  else if(k==='s'||k==='arrowup')go(stop-1)
  else if(k==='escape')go(0)
  else if(k==='a'||k==='arrowleft')pan(-.19)
  else if(k==='d'||k==='arrowright')pan(.19)
  else return
  e.preventDefault()
 }}>
 <div className="id-frame">
 <div ref={host} className="id-render" onPointerDown={e=>{drag.current=e.clientX;e.currentTarget.setPointerCapture(e.pointerId)}} onPointerMove={e=>{if(e.currentTarget.hasPointerCapture(e.pointerId)){pan((drag.current-e.clientX)/e.currentTarget.clientWidth*2);drag.current=e.clientX}}}>
 {!live&&<img src={current?'/art/iron'+current.photo+'.webp':'/art/district-floor.webp'} alt={current?.name||'Iron District floor plan'}/>}
 </div>
 <header><button className="id-brand" onClick={()=>go(0)}><Dumbbell/>{name}</button>
 <button className="id-skip" onClick={()=>go(7)}>Memberships ↗</button>
 <button className="id-sun" role="switch" aria-checked={lit} aria-label="Gym lights" onClick={()=>{c.lit=!lit;light(!lit);c.draw()}}>{lit?<Sun/>:<Moon/>}</button>
 {book&&<button className="id-book" onClick={book}>Free trial {selected.length?'('+selected.length+')':'↗'}</button>}</header>
 <nav aria-label="Tour views"><button aria-pressed={!plan&&!stop} onClick={()=>go(0)}>Overview</button>
 <button aria-pressed={!plan&&!!stop} onClick={()=>go(live?1:2)}>Walk in</button>
 <button aria-pressed={plan} onClick={()=>{c.plan=!plan;showPlan(c.plan);showPins(c.plan||!stop);c.pan=0;c.draw()}}>Plan</button></nav>
 {zones.map((z,i)=><button key={z.name} className="id-pin" hidden={!pins} style={{left:z.x+'%',top:z.y+'%'}} onClick={()=>go(i+2)} aria-label={'Visit '+z.name}><b>{i+1}</b><span>{z.name}</span></button>)}
 <div className="id-readout" aria-live="polite">
 <small>Lower Parel · Mumbai</small>
 <h1>{plan?'Floor plan':current?.name||(stop?'Entrance':'Build strength.')}</h1>
 {current&&<><p>{current.text}</p><button className="id-add" aria-pressed={selected.includes(current.name)} onClick={()=>change(selected.includes(current.name)?selected.filter(n=>n!==current.name):[...selected,current.name])}>{selected.includes(current.name)?'✓ Added · Remove':'+ Add to trial'}</button></>}
 {!current&&<button className="id-enter" onClick={()=>go(plan?2:stop+1)}>{plan?'Start tour':stop?'Enter gym':live?'Scroll to enter':'Explore zones'} <ArrowDown size={16}/></button>}
 </div>
 <div className="id-bottom">
 <button onClick={back} className="id-back">← Rayzr</button>
 <button aria-label="Previous stop" onClick={()=>go(stop-1)} disabled={!stop}><ArrowLeft/></button>
 <div className="id-stops">{zones.map((z,i)=><button key={z.name} onClick={()=>go(i+2)} aria-current={i===stop-2?'step':undefined}>{i+1}<span> {z.name}</span></button>)}</div>
 <button aria-label={stop===6?'Memberships':'Next stop'} onClick={()=>go(stop+1)}><ArrowRight/></button>
 </div>
 <div className="id-line"/>
 </div>
 </section>
}