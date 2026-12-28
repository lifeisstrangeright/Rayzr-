import {useEffect,useRef,useState} from 'react'
import {catalog} from './catalog'
import './clubTour.css'

const plans=catalog['iron-district']
function step(p:number,a:number,b:number){
 const t=Math.max(0,Math.min(1,(p-a)/(b-a)))
 return t*t*(3-2*t)
}
export default function ClubTour({line,hide,choose}:{line:string,hide:number[],choose:(i:number)=>void}){
 const ref=useRef<HTMLDivElement>(null)
 const [beat,setBeat]=useState(0)
 useEffect(()=>{
  const el=ref.current!,hero=el.parentElement!,track=hero.parentElement!
  const host=el.querySelector<HTMLElement>('.club-view')!
  const reduce=matchMedia('(prefers-reduced-motion: reduce)')
  let floor:ReturnType<typeof import('./Floor').createFloor>|undefined
  let raf=0,current=-1,previous=0,closed=false,loading=false
  function draw(now:number){
   raf=0
   const box=track.getBoundingClientRect()
   const target=reduce.matches?0:Math.max(0,Math.min(1,-box.top/Math.max(1,box.height-hero.clientHeight)))
   const elapsed=Math.max(1,Math.min(40,now-previous));previous=now
   if(current<0||Math.abs(target-current)<.00004||reduce.matches||box.bottom<hero.clientHeight-1||box.top>1)current=target
   else {
    const delta=(target-current)*(1-Math.exp(-elapsed/98))
    const limit=elapsed*(.00055+.004*Math.abs(target-current))
    current+=Math.max(-limit,Math.min(limit,delta))
   }
   const p=current
   if(p!==target)schedule()
   if(box.bottom>0&&box.top<innerHeight)floor?.draw(p)
   const set=(name:string,v:number)=>el.style.setProperty('--'+name,String(v))
   set('walk',step(p,0,.4));set('turn',step(p,.25,.42));set('up',step(p,.71,.95));set('ramp',step(p,.38,.78))
   set('exit',step(p,.005,.065));set('distance',p)
   set('fade',Math.max(step(p,.161,.195)-step(p,.27,.315),step(p,.315,.375)-step(p,.485,.54),step(p,.54,.61)-step(p,.68,.727),step(p,.92,.975)))
   setBeat(p<.065?0:p<.315?1:p<.54?2:p<.727?3:p<.92?4:5)
  }
  function schedule(){if(!raf)raf=requestAnimationFrame(draw)}
  function lost(){floor?.destroy();floor=undefined}
  async function start(){
   schedule()
   if(reduce.matches){lost();return}
   if(loading||floor)return
   loading=true
   try{
    const image=new Image();image.src='/art/parel.webp'
    const [mod]=await Promise.all([import('./Floor'),image.decode()])
    if(closed||reduce.matches)return
    floor=mod.createFloor(host,image);floor.draw(current<0?0:current)
   }catch{lost()}finally{loading=false}
  }
  const observer=new ResizeObserver(schedule);observer.observe(track)
  window.addEventListener('scroll',schedule,{passive:true});reduce.addEventListener('change',start)
  host.addEventListener('webglcontextlost',lost,true)
  start()
  return ()=>{closed=true;observer.disconnect();cancelAnimationFrame(raf);window.removeEventListener('scroll',schedule);reduce.removeEventListener('change',start)
   host.removeEventListener('webglcontextlost',lost,true);lost()}
 },[])
 const trial=plans.findIndex((_,i)=>!hide.includes(i))
 const [first,...end]=line.split('. ')
 return <div ref={ref} className="club-film" id="club-tour">
  <div className="club-view" aria-hidden="true"><i/><i/><i/></div>
  <div className="club-title" inert={beat!==0}>
   <small>Lower Parel &nbsp; / &nbsp; Mumbai</small>
   <h1>{first}.{end.length>0&&<em>{end.join('. ')}</em>}</h1>
   {trial>=0&&<button onClick={()=>choose(trial)}>Book a free trial ↗</button>}
  </div>
  {beat===1&&<div className="club-sign">01 &nbsp; / &nbsp; Training floor</div>}
  {beat===2&&<div className="club-zone"><small>02 / Strength</small><h2>At the rack</h2><p>Free weights, squat racks and a coach to guide your first session.</p>{trial>=0&&<button onClick={()=>choose(trial)}>Try a session ↗</button>}</div>}
  {beat===3&&<div className="club-sign">03 &nbsp; / &nbsp; Free weights</div>}
  {beat===5&&<div className="club-zone"><small>04 / Iron District</small><h2>One floor.<br/>Your pace.</h2><p>Lower Parel, Mumbai · 5 am – 10 pm</p><button onClick={()=>document.getElementById('selection')?.scrollIntoView()}>Compare memberships ↓</button></div>}
  <div className="club-guide"><button onClick={()=>document.getElementById('selection')?.scrollIntoView()}>Memberships ↓</button><small>{['Scroll to enter','Training floor','Strength','Free weights','The club','Overview'][beat]}</small></div>
  <div className="club-meter"/>
 </div>
}
