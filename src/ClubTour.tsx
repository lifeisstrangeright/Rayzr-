import {useState} from 'react'
import './clubTour.css'

const zones = [
  {name:'Strength', photo:0, x:28, y:34, text:'Find the squat racks and free weights. Ask Aditi for a first walk through the barbell setup.'},
  {name:'Cardio', photo:3, x:70, y:34, text:'Choose a treadmill for a warm-up or a longer session at your own pace.'},
  {name:'Group studio', photo:1, x:50, y:52, text:'Meet the group on the central training floor for Monday strength sessions at 7 am.'},
  {name:'Boxing', photo:4, x:21, y:62, text:'Explore the bag area with Rehan and ask about Tuesday conditioning at 6 pm.'},
  {name:'Coaching', photo:2, x:80, y:66, text:'Meet a coach for a floor walk and discuss which sessions fit your week.'}
]

export default function ClubTour({selected,change,book}:{selected:string[],change:(names:string[])=>void,book?:()=>void}){
 const [active,setActive]=useState<number|null>(null)
 const [lit,setLit]=useState(true)
 const [labels,setLabels]=useState(true)
 const zone=active===null?null:zones[active]
 const next=(delta:number)=>setActive(i=>i===null?(delta>0?0:zones.length-1):(i+delta+zones.length)%zones.length)
 return <section id="club-tour" tabIndex={-1} className="club-tour" aria-label="Explore Iron District"
 onKeyDown={e=>{if(e.key==='Escape')setActive(null)
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();next(e.key==='ArrowLeft'?-1:1)}}}>
 <div className="club-heading"><div><small>Lower Parel / Mumbai</small><h2>Tour the <em>floor.</em></h2></div>
 <button onClick={()=>setActive(null)} aria-pressed={!zone}>Floor plan</button></div>
 <div className="club-layout">
 <div className={'club-view'+(lit?'':' dim')}>
 <img loading="lazy" src="/art/district-floor.webp" alt="Cutaway plan of Iron District gym" className="club-map"/>
 {zone&&<img key={zone.name} className="club-photo" src={'/art/iron'+zone.photo+'.webp'} alt={zone.name+' equipment and training'}/>}
 {!zone&&zones.map((z,i)=><button className="club-pin" key={z.name} style={{left:z.x+'%',top:z.y+'%'}} aria-label={'Enter '+z.name} onClick={()=>setActive(i)}><b>{i+1}</b>{labels&&<span>{z.name}</span>}</button>)}
 {zone&&<div className="club-mini" aria-label="Select a zone">{zones.map((z,i)=><button key={z.name} aria-label={z.name} aria-pressed={i===active} onClick={()=>setActive(i)}>{i+1}</button>)}</div>}
 </div>
 <div className="club-info">
 <div className="club-controls"><button role="switch" aria-checked={lit} onClick={()=>setLit(!lit)}>Lights</button>{!zone&&<button role="switch" aria-checked={labels} onClick={()=>setLabels(!labels)}>Labels</button>}</div>
 <div aria-live="polite"><h3>{zone?.name||'Five training zones'}</h3><p>{zone?.text||'Choose a numbered spot to see inside. Add the areas you want to explore on your first visit.'}</p></div>
 {zone&&<button className="club-add" aria-pressed={selected.includes(zone.name)} onClick={()=>change(selected.includes(zone.name)?selected.filter(n=>n!==zone.name):[...selected,zone.name])}>{selected.includes(zone.name)?'✓ Added · Remove':'+ Add to trial'}</button>}
 <div className="club-arrows"><button onClick={()=>next(-1)} aria-label="Previous zone">←</button><span>{active===null?'Overview':'0'+(active+1)+' / 05'}</span><button onClick={()=>next(1)} aria-label="Next zone">→</button></div>
 {selected.length>0&&<p className="club-picked">Your trial · {selected.join(' / ')}</p>}
 {book&&<button className="v-btn" onClick={book}>Free trial ↗</button>}
 </div></div>
 </section>
}
