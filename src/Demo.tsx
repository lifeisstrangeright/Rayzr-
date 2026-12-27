import ClubTour from './ClubTour'
import Velluto from './Velluto'
import {lazy,Suspense,useEffect,useRef,useState,type CSSProperties} from 'react'
import {brands,catalog,times,type Slug} from './catalog'
import {X} from 'lucide-react'
import './demo.css'

const Shop=lazy(()=>import('./Shop'))
export const money=(n:number)=>'₹'+n.toLocaleString('en-IN')
export function go(id:string){const el=document.getElementById(id);el?.focus({preventScroll:true});el?.scrollIntoView({behavior:'instant'})}
export default function Demo({slug,onBackToAgency,onGetSimilar}:{slug:Slug,onBackToAgency:()=>void,onGetSimilar:()=>void}){
 const [title,tag,city,hours,cta,label,type,color,intro]=brands[slug],items=catalog[slug]
 const gym=slug==='iron-district',salon=slug==='aura',cafe=slug==='brew-bloom',shop=slug==='earth-theory',food=slug==='copper-table'
 const [name,N]=useState(title),[line,L]=useState(tag),[accent,A]=useState(color),[category,C]=useState(type),[logo,I]=useState(''),[hide,H]=useState<number[]>([])
 const [panel,P]=useState(''),[tab,T]=useState('All'),[diet,D]=useState('All'),[index,S]=useState(0),[message,M]=useState(''),[count,B]=useState(0)
 const [zones,setZones]=useState<string[]>([])
 const dialog=useRef<HTMLDialogElement>(null)
 const tomorrow=new Date(Date.now()+106200000).toISOString().slice(0,10)
 const staff=gym?['Aditi Sen · Strength and barbell basics','Rehan Ali · Cardio and conditioning','Diya Rao · Yoga and mobility']:['Ira Das · Wavy and curly cuts','Aman Shah · Colour and grooming','Nisha Roy · Bridal and occasion']
 function open(v:string){P(v);M('')}
 useEffect(()=>{if(panel&&(!shop||['Personalise','WhatsApp preview'].includes(panel)||panel.startsWith('Studio view')))dialog.current?.showModal();else dialog.current?.close()},[panel])
 useEffect(()=>{window.scrollTo({top:0,behavior:'instant'})
  const metas=['meta[name=description]','meta[property="og:description"]','meta[property="og:title"]'].map(q=>document.querySelector<HTMLMetaElement>(q)!)
  const old=metas.map(m=>m.content)
  metas.forEach((m,i)=>m.content=title+' · '+type+' concept by Rayzr Studio'+(i===2?'':' — '+intro))
  if(location.hash.endsWith('?menu'))go('selection')
  return ()=>metas.forEach((m,i)=>m.content=old[i])
 },[slug])
 useEffect(()=>()=>{if(logo)URL.revokeObjectURL(logo)},[logo])
 const primary=()=>open(shop?'Bag':'Plan a visit')
 return <main><Velluto tour={gym?<ClubTour name={name} back={onBackToAgency} selected={zones} change={setZones} book={hide.length===items.length?undefined:()=>{S(items.findIndex((_,i)=>!hide.includes(i)));primary()}}/>:null} {...{slug,name,line,category,accent,logo,hide,open,count,tab,diet}} setTab={T} setDiet={D} choose={i=>{S(i);primary()}} back={onBackToAgency} quote={onGetSimilar}>
 {shop&&<Suspense fallback="Opening shop..."><Shop {...{panel,open,index,hide}} select={S} count={B}/></Suspense>}
 </Velluto><div className={'concept '+slug} style={{'--accent':cafe?'#613d23':salon?'#83483d':shop?'#703e2c':accent} as CSSProperties}>
 <dialog ref={dialog} aria-label={panel||'Preview'} onCancel={()=>P('')} onClick={e=>{if(e.target===dialog.current)P('')}}>
 <div className="sheet"><button className="close" aria-label="Close" onClick={()=>P('')}><X/></button><small>Fictional demo</small><h3>{panel}</h3>
 {panel==='Personalise'&&<><label>Business name<input maxLength={38} value={name} onChange={e=>N(e.target.value)}/></label><label>Tagline<input maxLength={80} value={line} onChange={e=>L(e.target.value)}/></label><label>Category<input maxLength={32} value={category} onChange={e=>C(e.target.value)}/></label><label>Accent<input type="color" value={accent} onChange={e=>A(e.target.value)}/></label><label>Logo · PNG, JPEG or WebP up to 2 MB<input type="file" accept="image/png,image/jpeg,image/webp" onChange={e=>{const f=e.target.files?.[0];if(f&&f.size<=2000000&&/^image\/(png|jpeg|webp)$/.test(f.type)){I(URL.createObjectURL(f));M('')}else M('Choose a supported logo under 2 MB.')}}/></label>
 {items.map(([n],i)=><label key={n}><input type="checkbox" checked={!hide.includes(i)} onChange={()=>H(hide.includes(i)?hide.filter(k=>k!==i):[...hide,i])}/>{n}</label>)}
 <button className="solid" onClick={()=>{T('All');P('');go('selection')}}>Preview selection</button><button onClick={onGetSimilar}>Request a personalised demo ↗</button><button onClick={()=>{N(title);L(tag);C(type);A(color);I('');H([])}}>Reset</button></>}
 {panel==='Plan a visit'&&<form onChange={()=>M("")} onSubmit={e=>{e.preventDefault();M('WhatsApp draft · '+name+' — '+Array.from(new FormData(e.currentTarget).values()).join(' · ')+'. Preview only. Nothing sent or reserved.')}}>
 {gym&&zones.length>0&&<p>Trial zones · {zones.join(', ')}<input type="hidden" name="zones" value={'Trial zones: '+zones.join(', ')}/></p>}
 <label>{gym?'Free trial · plan':salon?'Service':'Interested in'}<select name="choice" defaultValue={items[index][0]}>{items.map(([n],i)=>!hide.includes(i)&&<option key={n}>{n}</option>)}</select></label>
 {gym||salon?<label>Preferred team member<select name="staff"><option>Anyone available</option>{staff.map(n=><option key={n}>{n}</option>)}</select></label>:<><label>Guests<input name="guests" type="number" defaultValue={2} min={1} max={20} required/></label><label>Occasion<select name="event"><option>Table booking</option><option>Birthday</option><option>Private dining</option></select></label></>}
 <label>Date<input name="date" type="date" min={tomorrow} required/></label><label>Time · IST<select name="time">{times[slug].map(t=><option key={t}>{t}</option>)}</select></label><button className="solid">Preview WhatsApp request</button></form>}
 {panel==='WhatsApp preview'&&<p>Hello {name}, could you share details about {items[index][0]}? · Draft only, nothing sent.</p>}
 {panel==='QR menu'&&<><img width="240" alt="Velluto demo menu QR" src="/art/menu.png"/><button onClick={()=>{P('');go('selection')}}>Open digital menu</button></>}
 {panel.startsWith('Studio view')&&<img alt={title+' detail'} src={'/art/'+slug+'-'+(Number(panel.at(-1))-1)+'.webp'}/>}
 <p role="status">{message}</p></div></dialog>
 </div></main>
}

