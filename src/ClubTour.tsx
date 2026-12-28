import {useEffect,useRef,useState} from 'react'
import {catalog} from './catalog'
import './clubTour.css'

const film='https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261216_075950_92b83b6a-b2f5-4cc9-8670-b633e9ff612d.mp4'
const keys=[[0,0],[.38,3.45],[.49,3.76],[.7,4.32],[.76,4.45],[.9,5.96],[1,6.1]]
const plans=catalog['iron-district']
function step(p:number,a:number,b:number){
 const t=Math.max(0,Math.min(1,(p-a)/(b-a)))
 return t*t*(3-2*t)
}
export default function ClubTour({line,hide,choose}:{line:string,hide:number[],choose:(i:number)=>void}){
 const ref=useRef<HTMLDivElement>(null)
 const [beat,setBeat]=useState(0)
 useEffect(()=>{
  const el=ref.current!,hero=el.parentElement!,track=hero.parentElement!,video=el.querySelector('video')!
  const reduce=matchMedia('(prefers-reduced-motion: reduce)')
  let target=0,raf=0
  function seek(){
   if(video.readyState<1||video.seeking||!Number.isFinite(video.duration))return
   const time=Math.max(0,Math.min(target,video.duration-.045))
   if(Math.abs(video.currentTime-time)>.018)video.currentTime=time
  }
  function ready(){if(video.readyState>=2)video.style.opacity='1';seek()}
  function fallback(){video.style.opacity='0'}
  function draw(){
   raf=0
   const box=track.getBoundingClientRect()
   const p=reduce.matches?0:Math.max(0,Math.min(1,-box.top/Math.max(1,box.height-hero.clientHeight)))
   const k=Math.max(1,keys.findIndex(pair=>p<=pair[0])),a=keys[k-1],b=keys[k]
   target=a[1]+(b[1]-a[1])*(p-a[0])/(b[0]-a[0])
   seek()
   const set=(name:string,v:number)=>el.style.setProperty('--'+name,String(v))
   set('walk',step(p,0,.42));set('turn',step(p,.25,.405));set('up',step(p,.745,.895));set('ramp',step(p,.38,.78))
   set('exit',step(p,.03,.22));set('distance',p)
   setBeat(p<.22?0:p<.39?1:p<.55?2:p<.76?3:p<.86?4:5)
  }
  function schedule(){if(!raf)raf=requestAnimationFrame(draw)}
  function start(){if(!reduce.matches&&!video.hasAttribute('src'))video.src=film;schedule()}
  video.addEventListener('loadeddata',ready);video.addEventListener('seeked',ready);video.addEventListener('error',fallback)
  const observer=new ResizeObserver(schedule);observer.observe(track)
  window.addEventListener('scroll',schedule,{passive:true});reduce.addEventListener('change',start)
  start()
  return ()=>{observer.disconnect();cancelAnimationFrame(raf);window.removeEventListener('scroll',schedule);reduce.removeEventListener('change',start)
   video.removeEventListener('loadeddata',ready);video.removeEventListener('seeked',ready);video.removeEventListener('error',fallback);video.removeAttribute('src');video.load()}
 },[])
 const trial=plans.findIndex((_,i)=>!hide.includes(i))
 const [first,...end]=line.split('. ')
 return <div ref={ref} className="club-film" id="club-tour">
  <div className="club-view" aria-hidden="true"><i/><i/><i/><video muted playsInline preload="auto"/></div>
  <div className="club-title" inert={beat!==0}>
   <small>Lower Parel &nbsp; / &nbsp; Mumbai</small>
   <h1>{first}.{end.length>0&&<em>{end.join('. ')}</em>}</h1>
   {trial>=0&&<button onClick={()=>choose(trial)}>Book a free trial ↗</button>}
  </div>
  {beat===1&&<div className="club-sign">01 &nbsp; / &nbsp; Training floor</div>}
  {beat===2&&<div className="club-zone"><small>02 / Strength</small><h2>At the rack</h2><p>Free weights, squat racks and a coach to guide your first session.</p>{trial>=0&&<button onClick={()=>choose(trial)}>Try a session ↗</button>}</div>}
  {beat===3&&<div className="club-plans">{plans.map(([name,price,kind,desc],i)=>hide.includes(i)?null:<button key={name} onClick={()=>choose(i)}><small>0{i+1} / {kind}</small><strong>{name} ↗</strong><span>{desc}</span><b>₹{price.toLocaleString('en-IN')} / month</b></button>)}</div>}
  {beat===5&&<div className="club-zone"><small>03 / Iron District</small><h2>One floor.<br/>Your pace.</h2><p>Lower Parel, Mumbai · 5 am – 10 pm</p><button onClick={()=>document.getElementById('selection')?.scrollIntoView()}>Compare memberships ↓</button></div>}
  <div className="club-guide"><button onClick={()=>document.getElementById('selection')?.scrollIntoView()}>Memberships ↓</button><small>{['Scroll to enter','Training floor','Strength','Choose your plan','The club','Overview'][beat]}</small></div>
  <div className="club-meter"/>
 </div>
}
