import {useEffect,useRef,useState} from 'react'
import {ArrowDown,ArrowRight,ArrowLeft} from 'lucide-react'
import './cafePour.css'

type Props={line:string,menu:ReadonlyArray<readonly [string,number,...unknown[]]>,hide:number[],images:Record<string,string>,choose:(i:number)=>void,jump:(id:string)=>void}
const ease=(x:number,a:number,b:number)=>{
 const t=Math.max(0,Math.min(1,(x-a)/(b-a)))
 return t*t*(3-2*t)
}

// Render the fine bubbles and folded ribbons once, then rotate the surface on scroll.
function crema(canvas:HTMLCanvasElement){
 const c=canvas.getContext('2d')
 if(!c)return
 let seed=204
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 c.translate(512,512)
 c.fillStyle='#8f3910';c.fillRect(-512,-512,1024,1024)
 for(let i=0;i<620;i++){
  const a=random()*Math.PI*2, start=random()*.38
  c.beginPath()
  for(let j=0;j<=115;j++){
   const t=start+j*.01,r=525*t,angle=a+5.5*Math.log(t+.15)+.09*Math.sin(t*11+a)
   c.lineTo(Math.cos(angle)*r,Math.sin(angle)*r)
  }
  c.strokeStyle=['#f8cf85','#622108','#b75b18','#f5a944','#3f1105','#fdd994'][i%6]
  c.globalAlpha=.04+random()*.24;c.lineWidth=1+random()**3*45;c.stroke()
 }
 for(let i=0;i<13500;i++){
  const a=random()*6.283,r=512*Math.sqrt(random()),x=r*Math.cos(a),y=r*Math.sin(a)
  c.globalAlpha=random()*.55;c.fillStyle=i%3?'#ffdb99':'#4b1902'
  c.beginPath();c.arc(x,y,.4+random()**8*3.6,0,6.284);c.fill()
 }
 c.globalAlpha=1
 const g=c.createRadialGradient(0,0,4,0,0,512)
 g.addColorStop(0,'#180600');g.addColorStop(.23,'#451402ab');g.addColorStop(.62,'#b4590a12');g.addColorStop(1,'#f4c58794')
 c.fillStyle=g;c.fillRect(-512,-512,1024,1024)
}
export default function CafePour({line,menu,hide,images,choose,jump}:Props){
 const scene=useRef<HTMLDivElement>(null),surface=useRef<HTMLCanvasElement>(null)
 const [selected,select]=useState(0),start=useRef(0)
 const ids=[1,7,13,3,10,14].filter(i=>!hide.includes(i))
 if(!ids.length)menu.forEach((_,i)=>{if(ids.length<6&&!hide.includes(i))ids.push(i)})
 const n=ids.length,index=selected%n||0,item=menu[ids[index]]
 const move=(step:number)=>{if(n)select((index+step+n)%n)}
 useEffect(()=>{
  const el=scene.current!,hero=el.parentElement!,track=hero.parentElement!
  const intro=el.querySelector<HTMLElement>('.cp-title')!,ring=el.querySelector<HTMLElement>('.cp-menu')!
  let raf=0,painted=false,last=-1
  function draw(){
   raf=0
   const box=track.getBoundingClientRect(),still=!!el.closest('.v-still')
   const p=still?0:Math.max(0,Math.min(1,-box.top/Math.max(1,box.height-hero.offsetHeight)))
   if(last===p&&!still&&p!==0)return
   last=p
   if(!painted&&p>.03&&surface.current){crema(surface.current);painted=true}
   const set=(key:string,v:number)=>el.style.setProperty('--'+key,String(v))
   set('zoom',ease(p,.09,.49));set('retreat',ease(p,.01,.145))
   set('flow',ease(p,.18,.30));set('foam',ease(p,.18,.32))
   set('rise',ease(p,.24,.43));set('sink',ease(p,.44,.58))
   set('whirl',ease(p,.25,.84));set('dive',ease(p,.63,.83))
   set('notes',ease(p,.4,.58)-ease(p,.61,.74))
   set('iris',ease(p,.73,.91));set('land',still?1:ease(p,.79,.99))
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
   {[[7,19,28],[80,8,58],[94,58,115],[22,86,12],[3,67,170],[75,92,60],[44,4,19]].map(([x,y,a],i)=><i key={i} className="cp-bean" style={{left:x+'%',top:y+'%',rotate:a+'deg',backgroundPosition:(i%2)*100+'% '+(i%4>1?100:0)+'%'}}/>)}
   <div className="cp-cup">
    <img src="/art/cup.webp" alt="" fetchPriority="high"/>
    <div className="cp-pool"><canvas width="1024" height="1024" ref={surface}/></div>
    <div className="cp-pour"/>
    <div className="cp-drop"/>
    {Array.from({length:15},(_,i)=><b key={i} style={{left:(49+Math.sin(i*2.4)*26)+'%',top:(18+Math.cos(i*2.4)*9)+'%',scale:.5+i%4*.27}}/>)}
   </div>
   <div className="cp-notes">{['Cocoa','Jaggery','Red cherry'].map(t=><em key={t}>{t}</em>)}</div>
  </div>
  <div className="cp-hint"><ArrowDown/> Scroll to pour</div>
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
