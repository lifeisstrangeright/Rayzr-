import {useEffect,useRef,useState} from 'react'
import {ArrowRight,ChevronLeft,ChevronRight,Menu,MessageSquare,Search,X} from 'lucide-react'
import {startStory, dishes} from './dumMotion'
import './dum.css'

type Props={
 name:string
 menu:ReadonlyArray<readonly [string,number,...unknown[]]>
 hide:number[]
 choose:(id:number)=>void
 jump:(id:string)=>void
 back:()=>void
 open:(panel:string)=>void
 browse:(category:string)=>void
}

function Mark({name}:{name:string}){
 return <>{name.split('').map((letter,i)=>i===4||i===11?<span key={i}>{letter}<svg aria-hidden="true" viewBox="0 0 12 16"><path d="M6 0c1 3 5 5 5 9.5A5 5 0 0 1 1 9.5C1 7 3 6 3 3.5 4.5 5 4.8 6 5 7 6 5 6.5 3 6 0z"/></svg></span>:letter)}</>
}
export default function DumStory({name,menu,hide,choose,jump,back,open,browse}:Props){
 const el=useRef<HTMLDivElement>(null),dialog=useRef<HTMLDialogElement>(null)
 const [search,mode]=useState(false),[query,setQuery]=useState('')
 const visible=menu.map((m,i)=>i).filter(i=>!hide.includes(i))
 const matches=visible.filter(i=>menu[i][0].toLowerCase().includes(query.trim().toLowerCase()))
 const book=()=>visible.length?choose(visible.includes(3)?3:visible[0]):browse('All')
 const panel=(find=false)=>{mode(find);setQuery('');dialog.current?.showModal()}
 const close=()=>dialog.current?.close()
 const go=(s:number)=>{
  const track=el.current!.closest<HTMLElement>('.dum-track')!
  window.scrollTo({top:scrollY+track.getBoundingClientRect().top+s*(track.offsetHeight-el.current!.clientHeight),behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'})
 }
 useEffect(()=>startStory(el.current!),[])
 useEffect(()=>{if(search)dialog.current?.querySelector('input')?.focus()},[search])
 return <div className="dum" ref={el}>
  <canvas aria-label="Kolkata dum biryani with tender mutton, potato, basmati rice, fried onions and egg"/>
  <div className="dum-bar">
   <button aria-label="Open navigation" onClick={()=>panel()}><Menu/></button>
   <button className="dum-small" onClick={back} aria-label="Back to Rayzr Studio"><Mark name={name}/></button>
   <button className="dum-logo" onClick={()=>go(0)}><Mark name={name}/></button>
   <div className="dum-links">{['Starters','Mains','Breads'].map(group=><button key={group} onClick={()=>browse(group)}>{group}</button>)}</div>
   <button className="dum-pill" onClick={book}>Reserve</button>
   <button className="dum-search" aria-label="Search menu" onClick={()=>panel(true)}><Search/></button>
  </div>
  <div className="dum-intro">
   <div className="dum-left"><strong>01 — Kolkata dum biryani</strong>
    <h1>Biryani, <br/>one layer<br/>at a time.</h1>
    <button className="dum-pill" onClick={book}>Book a table <ArrowRight/></button>
   </div>
   <div className="dum-right"><h2>Slow on<br/>the dum.</h2><p>Saffron rice, tender mutton and a golden potato, sealed under dough and slow-cooked in the Kolkata tradition.</p>
    <button className="dum-pill" onClick={book}>Book a table <ArrowRight/></button>
   </div>
  </div>
  <div className="dum-title"><strong>02 — The layers</strong><h2>Flavour in every layer.</h2></div>
  {['Egg & mint','Crisp onions','Mutton','Potato'].map(label=><div className="dum-label" key={label}><i/>{label}</div>)}
  <div className="dum-arrows"><button aria-label="Previous scene" onClick={()=>go(.30)}><ChevronLeft/></button><button aria-label="Show the layers" onClick={()=>go(.43)}><ChevronRight/></button></div>
  <div className="dum-end"><h2>A dish for<br/>every craving.</h2><em>The house menu.</em>
   <button className="dum-pill" onClick={()=>browse('All')}>See the menu <ArrowRight/></button>
  </div>
  {dishes.map(([id,label])=><button key={id} className="dum-tag" aria-label={menu[id][0]} onClick={()=>hide.includes(id)?browse('All'):choose(id)}>{label}</button>)}
  <div className="dum-progress">{[0,.46,.97].map((x,i)=><button key={i} aria-label={['Biryani','Ingredients','House dishes'][i]} onClick={()=>go(x)}/>)}</div>
  <button className="dum-chat" aria-label="WhatsApp enquiry" onClick={()=>open('WhatsApp preview')}><MessageSquare/></button>
  <dialog ref={dialog} aria-label={search?'Search our dishes':'Explore the restaurant'} onClick={e=>{if(e.target===dialog.current)close()}}>
   <div><button className="dum-close" aria-label="Close" onClick={close}><X/></button><h2>{search?'Find a dish':name}</h2>
    {search?<><input type="search" placeholder="Search the menu" aria-label="Search dishes" value={query} onChange={e=>setQuery(e.target.value)}/>
     {!matches.length&&<p>No matching dishes.</p>}
     {matches.map(i=><button key={i} onClick={()=>{close();choose(i)}}>{menu[i][0]}<span>₹{menu[i][1]}</span></button>)}</>:<>
     <button onClick={()=>panel(true)}>Search menu <Search/></button>
     <button onClick={()=>{close();go(.46)}}>Inside the biryani</button>
     <button onClick={()=>{close();browse('All')}}>Full menu</button>
     <button onClick={()=>{close();jump('story')}}>Our story</button>
     <button onClick={()=>{close();jump('hours')}}>Visit & hours</button>
     <button onClick={back}>← Rayzr Studio</button>
    </>}
   </div>
  </dialog>
 </div>
}
