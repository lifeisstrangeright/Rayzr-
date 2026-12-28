import {useEffect,useRef,useState} from 'react'
import {Bell,Search,ArrowDown,ArrowLeft,ArrowRight,X} from 'lucide-react'
import {mount} from './spiral'


type Props={line:string,name:string,category:string,logo:string,back:()=>void,open:(s:string)=>void,menu:ReadonlyArray<readonly [string,number,...unknown[]]>,hide:number[],images:Record<string,string>,choose:(i:number)=>void,jump:(id:string)=>void}

export default function CafePour({line,name,category,logo,menu,hide,images,choose,jump,open,back}:Props){
 const scene=useRef<HTMLDivElement>(null),dialog=useRef<HTMLDialogElement>(null)
 const api=useRef<ReturnType<typeof mount>|null>(null)
 const [selected,select]=useState(0),[panel,setPanel]=useState(''),[term,setTerm]=useState('')
 const ids=[1,7,13,3,10,14].filter(i=>!hide.includes(i))
 if(!ids.length)menu.forEach((_,i)=>{if(ids.length<6&&!hide.includes(i))ids.push(i)})
 const n=ids.length,index=selected%n||0,item=menu[ids[index]]
 const keys=ids.join(',')
 const move=(step:number)=>api.current?.move(step)
 const show=(key:string)=>{setPanel(key);setTerm('');dialog.current?.showModal()}
 const close=()=>dialog.current?.close()
 useEffect(()=>{
  select(0)
  const controller=mount(scene.current,ids.map(i=>({title:menu[i][0],price:menu[i][1],img:'/art/'+images[menu[i][0]]+'.webp'})),name,select)
  api.current=controller
  return ()=>{controller.destroy();api.current=null}
 },[keys,name])
 const original=line==='More than coffee. It’s an experience.'
 return <div ref={scene} className="spiral">
  <div className="vc-stage">
   <canvas className="vc-base"/><canvas className="vc-film"/>
   <div className="vc-outline" aria-hidden>CREMA</div>
   <div className="vc-heading">
    <h1>{original?<><b>POUR IN</b><b>SPIRALS.</b></>:<b>{line}</b>}</h1>
    <p>93°C · 9 BAR · 28 SEC</p>
   </div>
   <div className="vc-spokes" aria-hidden/>
  </div>
  <section className="vc-ring" aria-label="Popular menu items">
   <div className="vc-model"/>
   <div className="vc-fallback">{item&&<img src={'/art/'+images[item[0]]+'.webp'} alt={item[0]}/>}</div>
   <i className="bean a"/><i className="bean b"/><i className="bean c"/>
   {item&&<>
    <svg className="vc-arcs" viewBox="0 0 1440 728" aria-hidden="true">
     <defs><path id="arcA" d="M310,340 Q420,264 564,258"/><path id="arcB" d="M875,258 Q1010,268 1130,340"/></defs>
     {n>1&&[-1,1].map(i=><text key={i} textAnchor="middle"><textPath href={i<0?'#arcA':'#arcB'} startOffset="50%">{menu[ids[(index+n+i)%n]][0]}</textPath></text>)}
    </svg>
    <div className="vc-dots">{ids.map((id,i)=><button key={id} aria-label={'Show '+menu[id][0]} aria-pressed={i===index} onClick={()=>move((i-index+n+Math.floor(n/2))%n-Math.floor(n/2))}/>)}</div>
    <div className="vc-caption">
     {n>1&&<button aria-label="Previous pick" onClick={()=>move(-1)}><ArrowLeft/></button>}
     <button className="vc-pick" aria-live="polite" onClick={()=>choose(ids[index])}>{item[0]} · ₹{item[1]}</button>
     {n>1&&<button aria-label="Next pick" onClick={()=>move(1)}><ArrowRight/></button>}
    </div>
    <button className="vc-taste" onClick={()=>choose(ids[index])}>Taste the Spiral ↗</button>
   </>}
   <button className="vc-menu" onClick={()=>jump('selection')}>Full menu <ArrowDown/></button>
  </section>
  <div className="vc-nav">
   <div className="vc-logo"><button onClick={()=>jump('v-top')}>{logo?<img src={logo} alt={name}/>:name}<small>{category}</small></button></div>
   <div className="vc-links">{['Home','Process','Products','Roastery','About'].map((label,i)=><button key={label} onClick={()=>i===1||i===2?api.current?.seek(i===1?2.72:4.06):jump(['v-top','','','journey','story'][i])}>{label}</button>)}</div>
   <div className="vc-tools"><button aria-label="Visit and hours" onClick={()=>show('Visit')}><Bell/></button><button aria-label="Search menu" onClick={()=>show('Search menu')}><Search/></button><button onClick={()=>show('Sign in')}>Sign In</button></div>
  </div>
  <canvas className="vc-stream"/>
  <canvas className="vc-splash"/>
  <dialog className="vc-dialog" ref={dialog} onClick={e=>{if(e.target===dialog.current)close()}}>
   <div><button className="vc-close" aria-label="Close" onClick={close}><X/></button><h2>{panel}</h2>
    {panel==='Search menu'?<>
     <input type="search" placeholder="Find a drink or bite" aria-label="Search menu items" value={term} onChange={e=>setTerm(e.target.value)}/>
     <div className="vc-results">{menu.map(([title,price],i)=>!hide.includes(i)&&title.toLowerCase().includes(term.trim().toLowerCase())?<button key={title} onClick={()=>{close();choose(i)}}>{title}<span>₹{price}</span></button>:null)}</div>
    </>:<>
     <p>{panel==='Sign in'?'This demo uses guest access. You can preview a table booking without an account.':'Velluto Coffee Atelier · Indiranagar, Bengaluru'}</p>
     {item&&<button onClick={()=>{close();choose(ids[index])}}>{panel==='Sign in'?'Continue as guest':'Book a table'} ↗</button>}
     <button onClick={()=>{close();jump('hours')}}>Opening hours ↗</button>
     <button onClick={()=>{close();open('QR menu')}}>QR menu ↗</button>
     <button onClick={back}>← Rayzr Studio</button>
    </>}
   </div>
  </dialog>
 </div>
}